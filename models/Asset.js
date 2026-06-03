import mongoose from "mongoose";

const AssetSchema = new mongoose.Schema({
  id: { type: String, required: true }, // Jaise: JO-001
  company: { type: String, required: true }, // <--- YE ADD KARNA ZAROORI HAI
  name: { type: String, required: true },
  category: { type: String, required: true },
  status: { type: String, default: "Available" }, 
  assignedTo: { type: String, default: "-" },
  brand: String,
  model: String,
  location: String,
  assignedBy: String,
  details: { type: mongoose.Schema.Types.Mixed, default: {} },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, { 
  // Agar aap chahte hain ki strict mode off rahe (extra fields allow ho), 
  // toh niche wali line use karein, warna rehne dein.
  strict: true 
});

// Yahan model name "Asset" hai, Mongoose automatically isey "assets" collection bana dega.
export default mongoose.models.Asset || mongoose.model("Asset", AssetSchema);