import { getDb } from '../../../../lib/mongodb';

export async function POST(req) {
  try {
    const { name, email, password, role, company } = await req.json();

    if (!name || !email || !password || !role) {
      return Response.json({ success: false, error: 'Name, email, role and password are required' }, { status: 400 });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const normalizedRole = role.toLowerCase().trim();
    const normalizedCompany = company?.trim() || 'Jaipur Office';

    const db = await getDb('rs9_assets');
    const usersCollection = db.collection('users');

    const existing = await usersCollection.findOne({ email: normalizedEmail });
    if (existing) {
      return Response.json({ success: false, error: 'User already exists with this email' }, { status: 409 });
    }

    const newUser = {
      name: name.trim(),
      email: normalizedEmail,
      password: password.trim(),
      role: normalizedRole,
      company: normalizedCompany,
    };

    const result = await usersCollection.insertOne(newUser);
    return Response.json({
      success: true,
      user: {
        id: result.insertedId.toString(),
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        company: newUser.company,
      },
    });
  } catch (error) {
    console.error('Register API error:', error);
    return Response.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}
