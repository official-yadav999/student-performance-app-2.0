const subjects = [
  "Operating System Fundamental",
  "Web Development",
  "Verbal Ability",
  "Minor Project",
  "Data Structure"
];

const subjectGuides = {
  "Operating System Fundamental":"Revise CPU scheduling, deadlocks, and numericals.",
  "Web Development":"Build mini projects using HTML, CSS, JS.",
  "Verbal Ability":"Read daily and practice vocabulary.",
  "Minor Project":"Improve documentation and add features.",
  "Data Structure":"Practice arrays, stack, queue, sorting daily."
};

let students = JSON.parse(localStorage.getItem("students")) || [
  {name:"Rishi Raj",roll:"DS101",batch:"2025",
   marks:[80,70,85,60,75],
   attendance:[75,80,70,85,78]}
];

let currentStudent = students[0];
let marksChart, attendanceChart;

/* AUTO RANDOM */
function autoRandomizeStudentData(s){
  s.marks = subjects.map(()=>Math.floor(Math.random()*61)+40);
  s.attendance = subjects.map(()=>Math.floor(Math.random()*41)+60);
  localStorage.setItem("students", JSON.stringify(students));
}

/* LOGIN */
function login(){
  document.body.classList.remove("login-bg");
  loginPage.classList.add("hidden");

  if(role.value==="Student"){
    studentDashboard.classList.remove("hidden");
    autoRandomizeStudentData(currentStudent);
    loadStudent(currentStudent);
  } else {
    teacherDashboard.classList.remove("hidden");
    loadTeacher();
  }
}

function logout(){ location.reload(); }

/* IMPROVEMENT */
function calculateImprovement(m){
  let f=(m[0]+m[1])/2, l=(m[2]+m[3]+m[4])/3;
  if(l>f+5) return "Improving 📈";
  if(l<f-5) return "Declining 📉";
  return "Stable";
}

/* GUIDE */
function generateGuide(s){
  let html="<h3>Subject Improvement Guide</h3><div class='grid-box'>";
  subjects.forEach((sub,i)=>{
    if(s.marks[i]<50 || s.attendance[i]<75){
      html+=`<div class="subject-box"><b>${sub}</b><br>${subjectGuides[sub]}</div>`;
    } else {
      html+=`<div class="subject-box" style="color:#55efc4">${sub}<br>Doing Well ✅</div>`;
    }
  });
  html+="</div>";
  return html;
}

/* TABS */
function showSection(sec,btn){
  document.querySelectorAll(".tabBtn").forEach(b=>b.classList.remove("active"));
  btn.classList.add("active");
  marksArea.classList.add("hidden");
  attendanceArea.classList.add("hidden");
  assignmentsArea.classList.add("hidden");
  if(sec==="marks") marksArea.classList.remove("hidden");
  if(sec==="attendance") attendanceArea.classList.remove("hidden");
  if(sec==="assignments") assignmentsArea.classList.remove("hidden");
}

/* LOAD STUDENT */
function loadStudent(s){
  marksSection.innerHTML = subjects.map((sub,i)=>
    `<div class="subject-box">${sub}<br><span style="font-size:22px;color:#6c5ce7">${s.marks[i]}</span></div>`
  ).join("");

  attendanceSection.innerHTML = subjects.map((sub,i)=>
    `<div class="subject-box">${sub}<br><span style="font-size:22px;color:#00cec9">${s.attendance[i]}%</span></div>`
  ).join("");

  riskCard.innerHTML = `<b>Risk:</b> ${(s.marks.some(m=>m<40)||s.attendance.some(a=>a<75))?"High":"Low"}<br>
  <b>${calculateImprovement(s.marks)}</b>`;

  guideBox.innerHTML = generateGuide(s);

  if(marksChart) marksChart.destroy();
  marksChart = new Chart(marksChart=document.getElementById("marksChart"),{
    type:"bar",
    data:{labels:subjects,datasets:[{label:"Marks",data:s.marks,backgroundColor:"#6c5ce7"}]}
  });

  if(attendanceChart) attendanceChart.destroy();
  attendanceChart = new Chart(attendanceChart=document.getElementById("attendanceChart"),{
    type:"bar",
    data:{labels:subjects,datasets:[{label:"Attendance",data:s.attendance,backgroundColor:"#00cec9"}]}
  });

  showSection('marks',document.querySelector('.tabBtn'));
}

/* REPORT */
function sendReport(){
  let img=marksChart.toBase64Image();
  let a=document.createElement("a");
  a.href=img;a.download="report.png";a.click();
  window.location.href="mailto:?subject=Report&body=Attach graph image.";
}

/* TEACHER */
function loadTeacher(){
  let tb=studentsTable.querySelector("tbody");
  tb.innerHTML="";
  students.forEach((s,i)=>{
    tb.innerHTML+=`<tr>
      <td>${s.name}</td><td>${s.roll}</td><td>${s.batch}</td>
      <td><button onclick="editStudent(${i})">Edit</button></td>
    </tr>`;
  });
}

function editStudent(i){
  let s=students[i];
  s.marks=subjects.map((sub,idx)=>parseInt(prompt(sub,s.marks[idx])));
  s.attendance=subjects.map((sub,idx)=>parseInt(prompt(sub,s.attendance[idx])));
  localStorage.setItem("students", JSON.stringify(students));
}

function addStudent(){
  let name=prompt("Name"), roll=prompt("Roll"), batch=prompt("Batch");
  if(name&&roll&&batch){
    students.push({name,roll,batch,marks:[60,60,60,60,60],attendance:[80,80,80,80,80]});
    localStorage.setItem("students", JSON.stringify(students));
    loadTeacher();
  }
}
/* ===== TEACHER DASHBOARD UPGRADE ===== */

function calculateStatus(s){
  let avgM = s.marks.reduce((a,b)=>a+b)/s.marks.length;
  let avgA = s.attendance.reduce((a,b)=>a+b)/s.attendance.length;

  if(avgM<40 || avgA<70) return ["danger","Danger"];
  if(avgM<60) return ["warning","Warning"];
  return ["safe","Safe"];
}

function loadTeacher(){
  let tb = studentsTable.querySelector("tbody");
  tb.innerHTML="";

  let totalM=0,totalA=0,risk=0;

  students.forEach((s,i)=>{
    let avgM = Math.round(s.marks.reduce((a,b)=>a+b)/s.marks.length);
    let avgA = Math.round(s.attendance.reduce((a,b)=>a+b)/s.attendance.length);

    totalM+=avgM;
    totalA+=avgA;

    let [cls,txt]=calculateStatus(s);
    if(cls!=="safe") risk++;

    tb.innerHTML+=`
    <tr>
      <td>${s.name}</td>
      <td>${s.roll}</td>
      <td>${s.batch}</td>
      <td>${avgM}%</td>
      <td>${avgA}%</td>
      <td><span class="status ${cls}">${txt}</span></td>
      <td>
        <button class="action-btn viewBtn" onclick="viewStudent(${i})">View</button>
        <button class="action-btn editBtn" onclick="editStudent(${i})">Edit</button>
        <button class="action-btn deleteBtn" onclick="deleteStudent(${i})">Delete</button>
      </td>
    </tr>`;
  });

  totalStudents.innerText = students.length;
  avgMarks.innerText = Math.round(totalM/students.length) + "%";
  avgAttendance.innerText = Math.round(totalA/students.length) + "%";
  riskCount.innerText = risk;
}

function deleteStudent(i){
  if(confirm("Delete this student?")){
    students.splice(i,1);
    localStorage.setItem("students", JSON.stringify(students));
    loadTeacher();
  }
}

function viewStudent(i){
  alert("Use student login to view full dashboard for this student.");
}

function searchStudents(){
  let val = searchInput.value.toLowerCase();
  let rows = studentsTable.querySelectorAll("tbody tr");
  rows.forEach(r=>{
    r.style.display = r.innerText.toLowerCase().includes(val)?"":"none";
  });
}

function exportData(){
  let dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(students));
  let a = document.createElement('a');
  a.href = dataStr;
  a.download = "students_data.json";
  a.click();
}

function openAddModal(){
  let name = prompt("Student Name");
  let roll = prompt("Roll No");
  let batch = prompt("Batch");

  if(name && roll && batch){
    students.push({name,roll,batch,marks:[60,60,60,60,60],attendance:[80,80,80,80,80]});
    localStorage.setItem("students", JSON.stringify(students));
    loadTeacher();
  }
}
/* ===== ASSIGNMENT UPLOAD (STUDENT ONLY) ===== */

const uploadBox = document.getElementById("uploadBox");
const fileInput = document.getElementById("assignmentFile");
const uploadedDiv = document.getElementById("uploadedAssignment");

/* Load existing assignment */
if(localStorage.getItem("assignmentFileName")){
  uploadedDiv.innerHTML = "Uploaded: " + localStorage.getItem("assignmentFileName");
}

/* File select */
fileInput?.addEventListener("change", ()=>{
  saveAssignment(fileInput.files[0]);
});

/* Drag & Drop */
uploadBox?.addEventListener("dragover", e=>{
  e.preventDefault();
  uploadBox.style.borderColor="#00cec9";
});

uploadBox?.addEventListener("dragleave", ()=>{
  uploadBox.style.borderColor="#6c5ce7";
});

uploadBox?.addEventListener("drop", e=>{
  e.preventDefault();
  uploadBox.style.borderColor="#6c5ce7";
  saveAssignment(e.dataTransfer.files[0]);
});

function saveAssignment(file){
  if(!file) return;
  localStorage.setItem("assignmentFileName", file.name);
  uploadedDiv.innerHTML = "Uploaded: " + file.name + " ✅";
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js")
    .then(() => console.log("Service Worker Registered"));
}
