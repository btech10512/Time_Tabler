import mongoose from "mongoose";

const roomSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ["lecture", "lab"], required: true },
  capacity: { type: Number, default: 30 },
  unavailable: [
    {
      day: { type: String },
      period: { type: Number },
    },
  ],
});

export default mongoose.model("Room", roomSchema);
