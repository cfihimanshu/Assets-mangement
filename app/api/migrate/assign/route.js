import { NextResponse } from 'next/server';
import connectDB, { getDb } from '@/lib/mongodb';

export async function POST() {
  try {
    const mongoose = await connectDB();
    const mongooseDbName = mongoose?.connection?.db?.databaseName;
    const db = await getDb(mongooseDbName || undefined);
    const res = await db.collection('assets').updateMany(
      { assignedTo: { $exists: true, $nin: ['', '-' ] }, status: { $ne: 'Assigned' } },
      { $set: { status: 'Assigned' } }
    );
    return NextResponse.json({ success: true, matched: res.matchedCount, modified: res.modifiedCount });
  } catch (e) {
    console.error('migrate assign error', e && e.message);
    return NextResponse.json({ success: false, error: e?.message || String(e) }, { status: 500 });
  }
}
