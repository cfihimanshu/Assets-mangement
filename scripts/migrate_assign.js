import { getDb } from '../lib/mongodb.js';

(async () => {
  try {
    const db = await getDb('rs9_assets');
    const res = await db.collection('assets').updateMany(
      { assignedTo: { $exists: true, $nin: ['', '-'] }, status: { $ne: 'Assigned' } },
      { $set: { status: 'Assigned' } }
    );
    console.log('matched', res.matchedCount, 'modified', res.modifiedCount);
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
})();