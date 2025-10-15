import mongoose from "mongoose";

const timetableAssignmentSchema = new mongoose.Schema({
  section: { type: String, required: true },
  slot: {
    day: { type: String, required: true },
    period: { type: Number, required: true },
  },
  courseCode: { type: String, required: true },
  facultyId: { type: mongoose.Schema.Types.ObjectId, ref: "Faculty" },
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: "Room" },
});

const timetableSchema = new mongoose.Schema({
  department: { type: String, required: true },
  semester: { type: Number, required: true },
  generatedForSections: [{ type: String }],
  assignments: [timetableAssignmentSchema],
  meta: {
    generatedAt: { type: Date, default: Date.now },
    algorithm: { type: String, default: "backtrack_v1" },
  },
});

export default mongoose.model("Timetable", timetableSchema);
