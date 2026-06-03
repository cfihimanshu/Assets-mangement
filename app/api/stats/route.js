import { NextResponse } from 'next/server';
import connectDB, { getDb, getDbName } from '@/lib/mongodb';
import Asset from '@/models/Asset';

export async function GET() {
  try {
    // Ensure mongoose is connected for model queries
    await connectDB();
    const db = await getDb(getDbName());

    // fetch partitioned collections in parallel
    const [activeAssets, maintenanceDocs, expiredDocs, totalSims, assignedSims] = await Promise.all([
      db.collection('assets').find().toArray(),
      db.collection('under_maintenance').find().toArray(),
      db.collection('expired').find().toArray(),
      db.collection('sims').countDocuments(),
      db.collection('sims').countDocuments({ status: 'Assigned' }),
    ]);

    const merged = [...activeAssets, ...maintenanceDocs, ...expiredDocs];
    const totalAssets = merged.length;

    // Normalize status strings and infer assignment from assignedTo/details
    const norm = (v) => (v || '').toString().trim().toLowerCase();
    const isSubmittedAsset = (asset) => {
      const submittedTo = asset?.details?.submittedTo || asset?.details?.submittedBy;
      return Boolean(submittedTo && String(submittedTo).trim() !== '');
    };

    let assignedAssets = 0;
    let availableAssets = 0;
    let maintenanceCount = 0;
    let expiredCount = 0;
    for (const a of merged) {
      if (!a) continue; // Skip null/undefined
      const s = norm(a.status);
      const hasAssignedTo = a.assignedTo && String(a.assignedTo).trim() !== '' && String(a.assignedTo).trim().toLowerCase() !== '-';
      const hasDetailsAssigned = a.details && (a.details.assignedTo || a.details.assignedEmployee);
      const isSubmitted = isSubmittedAsset(a);
      
      // Check if status field explicitly says "assigned" OR if assignedTo is filled, but submitted assets are available
      const isAssigned = !isSubmitted && ((s === 'assigned') || hasAssignedTo || Boolean(hasDetailsAssigned));
      
      if (s === 'under maintenance' || s === 'maintenance') {
        maintenanceCount += 1;
      } else if (s === 'expired' || s === 'lost') {
        expiredCount += 1;
      } else if (isAssigned) {
        assignedAssets += 1;
      } else {
        availableAssets += 1;
      }
    }

    // category breakdown from merged data
    const counts = {};
    for (const a of merged) {
      const raw = String(a.category || '').trim();
      const key = raw.toLowerCase();
      let bucket = 'Others';
      if (key.includes('mobile')) bucket = 'Mobile Phones';
      else if (key.includes('laptop')) bucket = 'Laptops';
      else if (key.includes('printer')) bucket = 'Printers';
      else if (key.includes('furnitur')) bucket = 'Furniture';
      else if (key.includes('sim')) bucket = 'SIM Card';
      else if (key.includes('vehicle')) bucket = 'Others';
      counts[bucket] = (counts[bucket] || 0) + 1;
    }
    const finalCategory = Object.keys(counts).map(name => ({ name, value: counts[name] }));

    return NextResponse.json({
      success: true,
      data: {
        assets: {
          total: totalAssets,
          assigned: assignedAssets,
          available: availableAssets,
          maintenance: maintenanceCount,
          expired: expiredCount,
        },
        sims: {
          total: totalSims,
          assigned: assignedSims,
          available: totalSims - assignedSims,
        },
        categoryBreakdown: finalCategory,
      },
    });
  } catch (error) {
    console.error('GET /api/stats error:', error);
    return NextResponse.json(
      { success: false, error: 'Stats fetch karne mein error' },
      { status: 500 }
    );
  }
}
 