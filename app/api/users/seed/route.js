import { getDb } from '../../../../lib/mongodb';

export async function GET() {
  try {
    const db = await getDb('rs9_assets');
    const usersCollection = db.collection('users');

    const users = [
      {
        email: 'admin@company.com',
        password: 'Admin@123',
        name: 'Admin User',
        role: 'admin',
        company: 'Jaipur Office',
      },
      {
        email: 'owner@company.com',
        password: 'Owner@123',
        name: 'Owner User',
        role: 'owner',
        company: 'Jaipur Office',
      },
    ];

    const operations = users.map((user) => ({
      updateOne: {
        filter: { email: user.email.toLowerCase().trim() },
        update: { $set: user },
        upsert: true,
      },
    }));

    await usersCollection.bulkWrite(operations);

    return Response.json({ success: true, message: 'Admin and owner users created/updated in users collection.' });
  } catch (error) {
    console.error('User seed error:', error);
    return Response.json({ success: false, error: 'Seed failed' }, { status: 500 });
  }
}
