import mongoose from 'mongoose';
import { MongoClient } from 'mongodb';

if (!process.env.MONGODB_URI) {
  throw new Error('Please add your Mongo URI to .env.local');
}

const MONGODB_URI = process.env.MONGODB_URI;

// Always resolve the correct DB name: env var first, then parse from URI
export function getDbName() {
  if (process.env.MONGODB_DB) return process.env.MONGODB_DB;
  try {
    const url = new URL(MONGODB_URI);
    const dbFromPath = url.pathname.replace(/^\//, '').split('?')[0];
    if (dbFromPath) return dbFromPath;
  } catch (_) {}
  return 'rs9_assets'; // hard fallback
}

// --- Mongoose connect (used by models)
let mongoosePromise = null;
export default async function connectDB() {
  if (mongoose.connection && mongoose.connection.readyState === 1) return mongoose;
  if (!mongoosePromise) {
    mongoosePromise = mongoose.connect(MONGODB_URI);
  }
  await mongoosePromise;
  return mongoose;
}

// --- Native MongoClient promise (named export)
const options = {};
let client;
let clientPromise;
if (process.env.NODE_ENV === 'development') {
  if (!global._mongoClientPromise) {
    client = new MongoClient(MONGODB_URI, options);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  client = new MongoClient(MONGODB_URI, options);
  clientPromise = client.connect();
}

export { clientPromise };

// Helper: return a native `Db` instance — always uses the correct rs9_assets DB
export async function getDb(dbName) {
  const resolvedName = dbName || getDbName();
  const c = await clientPromise;
  if (c && typeof c.db === 'function') return c.db(resolvedName);
  if (c && typeof c.collection === 'function') return c;
  throw new Error('Unable to resolve MongoDB client/db');
}

export async function connectToDatabase() {
  const client = await clientPromise;
  if (client && typeof client.db === 'function') return client.db(getDbName());
  throw new Error('Unable to resolve MongoDB database');
}