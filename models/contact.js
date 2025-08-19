import mongoose from "mongoose";

const contactSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: false },
  company: { type: String, required: false },
  companySize: { type: String, required: false },
  designation: { type: String, required: false },
  industry: { type: String, required: false },
  appInterest: { type: String, required: false },
  details: { type: String, required: true },
  country: { type: String, required: false },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Contact", contactSchema);
