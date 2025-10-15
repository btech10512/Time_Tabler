import express from "express";
import { PythonShell } from "python-shell";
import Timetable from "../models/timetable.js";
import Course from "../models/course.js";
import Faculty from "../models/faculty.js";
import Room from "../models/room.js";

const router = express.Router();

// POST /api/v1/timetable/generate
router.post("/generate", async (req, res) => {
  try {
    const { semester, sections } = req.body;

    if (!semester || !sections) {
      return res.status(400).json({ error: "semester and sections are required" });
    }

    // Fetch data from DB
    const courses = await Course.find({ semester }).lean();
    const faculties = await Faculty.find().lean();
    const rooms = await Room.find().lean();

    const data = { courses, faculties, rooms, sections };

    // Run Python script
    PythonShell.run(
      "server/src/utils/generateTimetable.py",
      { args: [JSON.stringify(data)] },
      async (err, results) => {
        if (err) {
          console.error("PythonShell error:", err);
          return res.status(500).json({ error: "Python script failed" });
        }

        if (!results || results.length === 0) {
          return res.status(500).json({ error: "Python script returned no results" });
        }

        try {
          const assignments = JSON.parse(results[0]);

          const timetable = await Timetable.create({
            department: "CSE",
            semester,
            generatedForSections: sections,
            assignments,
            meta: { algorithm: "OR-Tools CP-SAT" },
          });

          res.status(201).json(timetable);
        } catch (parseErr) {
          console.error("Error parsing Python result:", parseErr);
          res.status(500).json({ error: "Failed to parse Python output" });
        }
      }
    );
  } catch (err) {
    console.error("Server error:", err);
    res.status(500).json({ error: err.message });
  }
});
// GET /api/v1/timetable
router.get("/", async (req, res) => {
  try {
    const timetables = await Timetable.find().lean();
    res.json(timetables);
  } catch (err) {
    console.error("Error fetching timetables:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
