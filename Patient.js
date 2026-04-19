const mongoose = require("mongoose");

const PatientSchema = new mongoose.Schema({
  name: String,
  age: Number,
  gender: String,
  phone: String,
  symptoms: String,

  status: { type: String, default: "registered" },

  tokenNumber: Number,
  selectedDepartment: String,

  registeredAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Patient", PatientSchema);