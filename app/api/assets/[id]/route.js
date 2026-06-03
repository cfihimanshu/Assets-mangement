import { NextResponse } from 'next/server';
import connectDB, { getDb, getDbName } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';
 
const COLLECTION = 'assets';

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
 
// GET — ek asset by custom id (AST-1001)
export async function GET(request, { params }) {
  try {
    // Ensure Mongoose is connected
    await connectDB();
    const db = await getDb(getDbName());
    const resolved = await params;
    const id = resolved.id;

    // Search across assets, under_maintenance, and expired collections
    let asset = await db.collection('assets').findOne({ id: id });
    if (!asset) {
      asset = await db.collection('under_maintenance').findOne({ id: id });
    }
    if (!asset) {
      asset = await db.collection('expired').findOne({ id: id });
    }
 
    if (!asset) {
      return NextResponse.json(
        { success: false, error: 'Asset nahi mila' },
        { status: 404 }
      );
    }
 
    return NextResponse.json({ success: true, data: asset });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Error aaya' },
      { status: 500 }
    );
  }
}
 
// PUT — asset update karo
export async function PUT(request, { params }) {
  try {
    const body = await request.json();
    // Ensure Mongoose is connected
    await connectDB();
    const db = await getDb(getDbName());
    const resolved = await params;
    const id = resolved.id;
 
    // Find current collection and existing asset document
    let currentCollection = 'assets';
    let existing = await db.collection('assets').findOne({ id: id });
    if (!existing) {
      existing = await db.collection('under_maintenance').findOne({ id: id });
      if (existing) currentCollection = 'under_maintenance';
    }
    if (!existing) {
      existing = await db.collection('expired').findOne({ id: id });
      if (existing) currentCollection = 'expired';
    }

    if (!existing) {
      return NextResponse.json({ success: false, error: `Asset ${id} nahi mila` }, { status: 404 });
    }

    // Merge and update data fields, preserving existing if not passed
    const updateData = {
      ...existing,
      ...body,
      updatedAt: new Date(),
    };

    const hasAssignedTo = body.assignedTo && String(body.assignedTo).trim() !== '' && String(body.assignedTo).trim().toLowerCase() !== '-';
    const hasDetailsAssigned = body.details && (body.details.assignedTo || body.details.assignedEmployee);
    const isSubmitted = body.details && (body.details.submittedTo || body.details.submittedBy);
    const explicitStatus = body.status && String(body.status).trim();
    const isSpecialStatus = explicitStatus && ['under maintenance', 'maintenance', 'expired', 'lost'].includes(explicitStatus.toLowerCase());

    if (isSpecialStatus) {
      updateData.status = explicitStatus;
      if (!body.assignedTo) {
        updateData.assignedTo = '-';
      }
    } else if (isSubmitted) {
      updateData.status = 'Available';
      updateData.assignedTo = '-';
      updateData.details = {
        ...body.details,
        assignedTo: '',
        assignedBy: '',
        assignedAt: '',
      };
    } else if (!hasAssignedTo && !hasDetailsAssigned) {
      updateData.status = 'Available';
      updateData.assignedTo = '-';
      updateData.details = {
        ...body.details,
        assignedTo: '',
        assignedBy: '',
        assignedAt: '',
      };
    } else if (hasAssignedTo) {
      updateData.status = 'Assigned';
    }

    // Do not modify MongoDB system _id or unique id
    delete updateData._id;
    delete updateData.id;

    const targetCollection = getCollectionNameForStatus(updateData.status);
    let updatedDoc;

    if (currentCollection !== targetCollection) {
      // Move between collections
      await db.collection(currentCollection).deleteOne({ id: id });
      const insertResult = await db.collection(targetCollection).insertOne({
        ...updateData,
        id: id // restore custom id
      });
      updatedDoc = await db.collection(targetCollection).findOne({ id: id });
    } else {
      // In-place update
      const result = await db.collection(currentCollection).findOneAndUpdate(
        { id: id },
        { $set: updateData },
        { returnDocument: 'after' }
      );
      updatedDoc = result.value || result;
    }

    // Also update in Mongoose model if it exists
    try {
      const { default: Asset } = await import('@/models/Asset');
      await Asset.updateOne({ id: id }, updateData);
    } catch (e) {
      console.error('Mongoose update warning:', e?.message);
    }

    return NextResponse.json({ success: true, data: updatedDoc });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Update karne mein error aaya' },
      { status: 500 }
    );
  }
}
 
// DELETE — asset delete karo
export async function DELETE(request, { params }) {
  try {
    // Ensure Mongoose is connected
    await connectDB();
    const db = await getDb(getDbName());
    const resolved = await params;
    const id = resolved.id;

    let result = await db.collection('assets').deleteOne({ id: id });
    if (result.deletedCount === 0) {
      result = await db.collection('under_maintenance').deleteOne({ id: id });
    }
    if (result.deletedCount === 0) {
      result = await db.collection('expired').deleteOne({ id: id });
    }

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Asset nahi mila' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `${id} delete ho gaya`,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Delete karne mein error aaya' },
      { status: 500 }
    );
  }
}