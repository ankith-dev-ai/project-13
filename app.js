const API = "http://localhost:3001";

// 🔹 BOOK TOKEN
async function bookToken() {
  const data = {
    name: document.getElementById("name").value,
    age: document.getElementById("age").value,
    gender: document.getElementById("gender").value,
    phone: document.getElementById("phone").value,
    symptoms: document.getElementById("symptoms").value
  };

  const res = await fetch(API + "/api/patients", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(data)
  });

  const patient = await res.json();

  const tokenRes = await fetch(API + "/api/queue/book", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      patientId: patient._id,
      department: "General"
    })
  });

  const tokenData = await tokenRes.json();

  alert("Token booked: " + tokenData.token);
}

// 🔹 LOAD PATIENTS
async function loadPatients() {
  const res = await fetch(API + "/api/patients");
  const patients = await res.json();

  const table = document.getElementById("patientsTable");
  if (!table) return;

  table.innerHTML = patients.map(p => `
    <tr>
      <td>${p.name}</td>
      <td>${p.tokenNumber || "-"}</td>
      <td>${p.status}</td>
    </tr>
  `).join("");
}

// 🔹 SOCKET
const socket = io(API);

socket.on("queueUpdate", () => {
  loadPatients();
});

// 🔹 CALL NEXT
async function callNext() {
  await fetch(API + "/api/queue/next", { method: "POST" });
}