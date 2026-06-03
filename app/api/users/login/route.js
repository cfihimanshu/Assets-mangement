import { getDb } from '../../../../lib/mongodb';

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return Response.json({ success: false, error: 'Email and password are required' }, { status: 400 });
    }

    const db = await getDb('rs9_assets');
    const usersCollection = db.collection('users');
    const user = await usersCollection.findOne({ email: email.toLowerCase().trim() });

    if (!user || user.password !== password) {
      return Response.json({ success: false, error: 'Invalid email or password' }, { status: 401 });
    }

    return Response.json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role || 'owner',
        company: user.company || 'Jaipur Office',
      }
    });
  } catch (error) {
    console.error('Login API error:', error);
    return Response.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}
