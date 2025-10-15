import express from "express";
import cors from "cors";

import courseRoutes from "./routes/courseRoutes.js";
import facultyRoutes from "./routes/facultyRoutes.js";
import roomRoutes from "./routes/roomRoutes.js";
import timetableRoutes from "./routes/timetableRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/v1/course", courseRoutes);
app.use("/api/v1/faculty", facultyRoutes);
app.use("/api/v1/room", roomRoutes);
app.use("/api/v1/timetable", timetableRoutes);

export default app; // just export the app, don’t start server here
