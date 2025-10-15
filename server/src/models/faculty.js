import mongoose from "mongoose";

const facultySchema = new mongoose.Schema({
  name: { 
    type: String,
    required: true },
  canTeach: 
  [
    { 
      type: String
    }
  ], // course codes
  unavailable: [
    {
      day: { type: String },   // e.g., "Mon"
      period: { type: Number }, // 1..6
    },
  ],
  maxHoursPerDay: { type: Number, default: 6 },
});

export default mongoose.model("Faculty", facultySchema);
