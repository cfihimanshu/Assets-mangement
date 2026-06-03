import connectDB, { getDb, getDbName } from '@/lib/mongodb';
import Asset from '@/models/Asset';
import { NextResponse } from 'next/server';

// Helper functions for status logic
const isSubmittedAsset = (asset) => {
  const submittedTo = asset?.details?.submittedTo || asset?.details?.submittedBy;
  return Boolean(submittedTo && String(submittedTo).trim() !== '');
};

const isAssignedAsset = (asset) => {
  if (!asset) return false;
  if (isSubmittedAsset(asset)) return false;
  const status = (asset.status || '').toString().trim().toLowerCase();
  const hasAssignedTo = asset.assignedTo && asset.assignedTo !== '-';
  return status === 'assigned' || (hasAssignedTo && asset.assignedTo !== '');
};

function getCollectionNameForStatus(status) {
  const s = String(status || '').toLowerCase().trim();
  if (s === 'under maintenance' || s === 'maintenance') {
    return 'under_maintenance';
  }
  if (s === 'expired' || s === 'lost') {
    return 'expired';
  }
  return 'assets';
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const statusParam = searchParams.get('status') || '';

    const query = {};
    if (search) {
      const re = new RegExp(search, 'i');
      query.$or = [{ name: re }, { id: re }, { assignedTo: re }];
    }
    if (category) query.category = category;

    const db = await getDb(getDbName());

    // Build query for sims collection
    let simsQuery = {};
    if (search) {
      const re = new RegExp(search, 'i');
      simsQuery.$or = [{ provider: re }, { id: re }, { assignedEmployee: re }, { simNumber: re }];
    }

    let shouldFetchSims = true;
    if (category && category.toLowerCase() !== 'sim card') {
      shouldFetchSims = false;
    }

    // Fetch from assets, under_maintenance, expired, and sims collections in parallel
    const [activeAssets, maintenanceAssets, expiredAssets, simsList] = await Promise.all([
      db.collection('assets').find(query).toArray(),
      db.collection('under_maintenance').find(query).toArray(),
      db.collection('expired').find(query).toArray(),
      shouldFetchSims ? db.collection('sims').find(simsQuery).toArray() : Promise.resolve([])
    ]);

    // Map sims to asset format
    const mappedSims = simsList.map(s => {
      const details = {
        simNumber: s.simNumber,
        provider: s.provider,
        distributor: s.distributor,
        plan: s.plan,
        monthlyAmount: s.monthlyAmount,
        assignedAsset: s.assignedAsset,
        expiry: s.expiry
      };
      return {
        _id: s._id,
        id: s.id,
        name: `${s.provider} SIM ${s.simNumber}`,
        category: 'SIM Card',
        company: s.company,
        status: s.status || 'Available',
        assignedTo: s.assignedEmployee || '-',
        brand: s.provider,
        model: s.plan || '',
        location: s.location || '',
        createdAt: s.createdAt || new Date(),
        updatedAt: s.updatedAt || new Date(),
        details
      };
    });

    // Merge without duplicates (using activeAssets IDs as source of truth for already mirrored SIMs)
    const existingIds = new Set(activeAssets.map(a => a.id));
    const nonDuplicatedSims = mappedSims.filter(s => !existingIds.has(s.id));

    let assets = [...activeAssets, ...maintenanceAssets, ...expiredAssets, ...nonDuplicatedSims];

    // Sort by createdAt descending
    assets.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    // Mapping and normalization logic
    assets = assets.map(a => {
      const statusLower = String(a.status || '').toLowerCase().trim();
      if (['under maintenance', 'maintenance', 'expired', 'lost'].includes(statusLower)) {
        return a;
      }
      if (isSubmittedAsset(a)) {
        return { ...a, status: 'Available', assignedTo: '-' };
      }
      return a;
    });

    if (statusParam) {
      const s = statusParam.toLowerCase();
      if (s === 'assigned') assets = assets.filter(isAssignedAsset);
      else if (s === 'available') assets = assets.filter(a => a.status === 'Available');
      else if (s === 'maintenance') assets = assets.filter(a => a.status === 'Under Maintenance');
      else if (s === 'expired') assets = assets.filter(a => ['Expired', 'Lost'].includes(a.status));
    }

    return NextResponse.json({ success: true, data: assets });
  } catch (error) {
    console.error('GET Error:', error);
    return NextResponse.json({ success: false, error: 'Assets fetch error' }, { status: 500 });
  }
}

// POST — Create new asset
// POST — Create new asset with Dynamic ID Generation
export async function POST(request) {
  try {
    const body = await request.json();
    
    if (!body.category || !body.company) {
      return NextResponse.json({ success: false, error: 'Category aur Company zaroori hain' }, { status: 400 });
    }

    await connectDB();
    const db = await getDb(getDbName());

    // 1. Company Prefix Nikalein (Jaipur Office -> JO)
    const companyName = body.company.trim();
    const prefix = companyName.split(/\s+/).map(word => word[0].toUpperCase()).join('').slice(0, 4);

    // 2. Database mein check karein ki global aakhri ID kaunsi hai (excluding mock data ^AST-)
    const lastAssetArray = await db.collection('assets')
                                    .find({ id: { $not: /^AST-/i } })
                                    .sort({ createdAt: -1 })
                                    .limit(1)
                                    .toArray();
    const lastAsset = lastAssetArray[0] || null;

    let nextSequence = 1;
    if (lastAsset && lastAsset.id) {
      // ID format "PREFIX-005" se number nikalna (005 -> 5)
      const lastIdParts = lastAsset.id.split('-');
      const lastNum = parseInt(lastIdParts[lastIdParts.length - 1], 10);
      if (!isNaN(lastNum)) {
        nextSequence = lastNum + 1;
      }
    }

    // 3. Nayi ID generate karein (e.g., JO-001, JO-002)
    const finalId = `${prefix}-${String(nextSequence).padStart(3, '0')}`;

    const isSubmitted = Boolean(body.details?.submittedTo || body.details?.submittedBy);

    // Build a friendly display name based on available fields to prevent "undefined undefined"
    let calculatedName = body.name?.trim();
    if (!calculatedName) {
      const brand = body.brand?.trim() || '';
      const model = body.model?.trim() || '';
      const itemType = body.details?.itemType?.trim() || '';
      const vehicleNumber = body.details?.vehicleNumber?.trim() || '';

      if (brand || model) {
        calculatedName = `${brand} ${model}`.trim();
      } else if (itemType) {
        calculatedName = itemType;
      } else if (vehicleNumber) {
        calculatedName = `${body.category} (${vehicleNumber})`;
      } else {
        calculatedName = body.category;
      }
    }

    const assetData = {
      id: finalId,               // <--- Dynamic ID: JO-001, JO-002 etc.
      company: companyName,
      name: calculatedName,
      category: body.category,
      status: isSubmitted ? 'Available' : (body.status || 'Available'),
      assignedTo: isSubmitted ? '-' : (body.assignedTo || '-'),
      brand: body.brand || '',
      model: body.model || '',
      location: body.location || body.details?.location || 'Jaipur Office',
      details: body.details || {},
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const targetCollection = getCollectionNameForStatus(assetData.status);
    await db.collection(targetCollection).insertOne(assetData);
    
    // Also save in Mongoose for schema representation (optional metadata sync)
    try {
      await Asset.create(assetData);
    } catch (_) {}

    return NextResponse.json({ success: true, data: assetData }, { status: 201 });

  } catch (error) {
    console.error('POST Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}