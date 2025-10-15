import mongoose from "mongoose";

const courseSchema = new mongoose.Schema({
  code: String,
  title: String,
  semester: Number,
  sections: [String],
  lectureHoursPerWeek: Number,
  practicalHoursPerWeek: Number,
});

export default mongoose.model("Course", courseSchema);
