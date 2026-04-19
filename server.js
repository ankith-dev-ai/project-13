const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const Patient = require("./models/Patient");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json());

// ✅ CONNECT MONGODB
mongoose.connect("YOUR_MONGODB_URI")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// SOCKET
io.on("connection", () => {
  console.log("Dashboard connected");
});

// CREATE PATIENT
app.post("/api/patients", async (req, res) => {
  const patient = new Patient(req.body);
  await patient.save();
  res.json(patient);
});

// GET PATIENTS
app.get("/api/patients", async (req, res) => {
  const patients = await Patient.find().sort({ registeredAt: -1 });
  res.json(patients);
});

// BOOK TOKEN
app.post("/api/queue/book", async (req, res) => {
  const { patientId, department } = req.body;

  const token = Math.floor(Math.random() * 1000);

  const patient = await Patient.findById(patientId);

  patient.tokenNumber = token;
  patient.selectedDepartment = department;
  patient.status = "queued";

  await patient.save();

  io.emit("queueUpdate", {
    action: "BOOKED",
    patientName: patient.name,
    token
  });

  res.json({ token });
});

// CALL NEXT
app.post("/api/queue/next", async (req, res) => {
  const patient = await Patient.findOne({ status: "queued" });

  if (!patient) return res.json({ message: "No patients" });

  patient.status = "called";
  await patient.save();

  io.emit("queueUpdate", {
    action: "CALLED",
    patientName: patient.name,
    token: patient.tokenNumber
  });

  res.json(patient);
});

// START SERVER
server.listen(3001, () => console.log("Server running on 3001"));