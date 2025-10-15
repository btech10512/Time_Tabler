import express from "express";
import Faculty from "../models/faculty.js";
const router = express.Router();

// GET all faculty
router.get("/", async (req, res) => {
  try {
    const faculties = await Faculty.find();
    res.json(faculties);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST add new faculty
router.post("/", async (req, res) => {
  try {
    const faculty = await Faculty.create(req.body);
    res.status(201).json(faculty);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
