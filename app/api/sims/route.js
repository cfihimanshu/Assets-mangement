import { NextResponse } from 'next/server';
import connectDB, { getDb, getDbName } from '@/lib/mongodb';

const COLLECTION = 'sims';

export async function POST(request) {
  try {
    const body = await request.json();
    await connectDB();
    const db = await getDb(getDbName());
    if (!db || typeof db.collection !== 'function') {
      console.error('POST /api/sims - getDb returned invalid db');
      return NextResponse.json({ success: false, error: 'Database handle invalid (no collection method)' }, { status: 500 });
    }

    // 2. Data extraction
    const simNumber = String(body.simNumber || body.details?.simNumber || '');
    const provider = body.provider || body.details?.provider || '';
    const companyName = body.company || body.details?.company || '';

    if (!simNumber || !provider || !companyName) {
      return NextResponse.json({ success: false, error: 'SIM Number, Provider aur Company zaroori hain' }, { status: 400 });
    }

    // 3. Duplicate check
    const existing = await db.collection(COLLECTION).findOne({ simNumber });
    if (existing) {
      return NextResponse.json({ success: false, error: 'Yeh SIM pehle se exist karta hai' }, { status: 409 });
    }

    // 4. Create record with Dynamic ID
    const company = companyName.trim();
    const prefix = company.split(/\s+/).map(word => word[0].toUpperCase()).join('').slice(0, 4);

    // 2. Database mein check karein ki global aakhri ID kaunsi hai (excluding mock data ^AST-)
    const lastAssetArray = await db.collection('assets')
                                    .find({ id: { $not: /^AST-/i } })
                                    .sort({ createdAt: -1 })
                                    .limit(1)
                                    .toArray();
    const lastAsset = lastAssetArray[0] || null;

    let nextSequence = 1;
    if (lastAsset && lastAsset.id) {
      const lastIdParts = lastAsset.id.split('-');
      const lastNum = parseInt(lastIdParts[lastIdParts.length - 1], 10);
      if (!isNaN(lastNum)) {
        nextSequence = lastNum + 1;
      }
    }

    const simId = `${prefix}-${String(nextSequence).padStart(3, '0')}`;

    // normalize optional fields (keep undefined when empty so they don't appear as empty strings)
    const distributor = body.distributor || body.details?.distributor || undefined;
    const plan = body.plan || body.details?.plan || undefined;
    const monthlyAmount = body.monthlyAmount || body.details?.monthlyAmount || undefined;
    const expiry = body.expiry || body.details?.expiry || undefined;
    const assignedAsset = body.assignedAsset || body.details?.assignedAsset || undefined;
    const rawAssignedEmployee = body.assignedEmployee || body.assignedTo || body.details?.assignedTo || '';
    const assignedEmployee = rawAssignedEmployee.toString().trim();
    const hasAssignedEmployee = assignedEmployee && assignedEmployee !== '-';
    const location = body.location || body.details?.location || undefined;

    const status = hasAssignedEmployee ? 'Assigned' : 'Available';

    // build the SIM document only with non-empty fields
    const newSim = Object.assign(
      {
        id: simId,
        simNumber,
        provider,
        status,
        company,
        createdAt: new Date(),
      },
      distributor ? { distributor } : {},
      plan ? { plan } : {},
      monthlyAmount ? { monthlyAmount } : {},
      expiry ? { expiry } : {},
      assignedAsset ? { assignedAsset } : {},
      assignedEmployee ? { assignedEmployee } : {}
    );

    await db.collection(COLLECTION).insertOne(newSim);

    // Also insert a mirror document into the `assets` collection so
    // the dashboard (which reads from `assets`) shows the new SIM.
    try {
      // build a details object for asset only with available keys
      const details = Object.assign(
        {},
        simNumber ? { simNumber } : {},
        provider ? { provider } : {},
        distributor ? { distributor } : {},
        plan ? { plan } : {},
        monthlyAmount ? { monthlyAmount } : {},
        assignedAsset ? { assignedAsset } : {},
        expiry ? { expiry } : {}
      );

      // Build asset document aligning with Asset schema, omit empty fields
      const assetDoc = Object.assign(
        {
          id: simId,
          name: `${provider} SIM ${simNumber}`,
          category: 'SIM Card',
          company: company,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        status ? { status } : {},
        hasAssignedEmployee ? { assignedTo: assignedEmployee } : {},
        body.assignedBy ? { assignedBy: body.assignedBy } : {},
        provider ? { brand: provider } : {},
        plan ? { model: plan } : {},
        location ? { location } : {},
        Object.keys(details).length ? { details } : {}
      );

      await db.collection('assets').insertOne(assetDoc);
    } catch (e) {
      console.error('POST /api/sims - failed to insert mirror asset:', e && e.message);
    }

    // Fetch latest SIM counts to return to client for immediate update
    try {
      const totalSims = await db.collection(COLLECTION).countDocuments();
      const assignedSims = await db.collection(COLLECTION).countDocuments({ status: 'Assigned' });
      const stats = {
        total: totalSims,
        assigned: assignedSims,
        available: totalSims - assignedSims,
      };
      return NextResponse.json({ success: true, data: newSim, stats }, { status: 201 });
    } catch (e) {
      console.error('POST /api/sims - failed to compute stats', e && e.message);
      return NextResponse.json({ success: true, data: newSim }, { status: 201 });
    }

  } catch (error) {
    console.error('POST /api/sims error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}