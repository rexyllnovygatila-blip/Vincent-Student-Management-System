const now = new Date();
const today = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0,10);
let students = JSON.parse(localStorage.getItem('smsStudents') || '[]');
let grades = JSON.parse(localStorage.getItem('smsGrades') || '[]');
let fees = JSON.parse(localStorage.getItem('smsFees') || '[]');
let attendance = JSON.parse(localStorage.getItem('smsAttendance') || '{}');
let classes = JSON.parse(localStorage.getItem('smsClasses') || '[]');
let announcements = JSON.parse(localStorage.getItem('smsAnnouncements') || '[]');
let editingStudentId = null;

if (localStorage.getItem('smsStudents') === null) {
  students = [
    {id:'2026-0001',name:'Naig Vincent',course:'BSCS',section:'3C',email:'',phone:'',status:'Present'},
    {id:'2026-0002',name:'Sample Student',course:'BSCS',section:'3C',email:'',phone:'',status:'Absent'}
  ];
}
document.getElementById('attendanceDate').value = today;

function persist() {
  localStorage.setItem('smsStudents', JSON.stringify(students));
  localStorage.setItem('smsGrades', JSON.stringify(grades));
  localStorage.setItem('smsFees', JSON.stringify(fees));
  localStorage.setItem('smsAttendance', JSON.stringify(attendance));
  localStorage.setItem('smsClasses', JSON.stringify(classes));
  localStorage.setItem('smsAnnouncements', JSON.stringify(announcements));
  render();
}
function login() {
  const u = document.getElementById('username').value.trim();
  const p = document.getElementById('password').value;
  if (u === 'admin' && p === '1234') {
    document.getElementById('loginError').classList.remove('show');
    document.getElementById('loginPage').classList.remove('active');
    document.getElementById('dashboardPage').classList.add('active');
    render();
  } else showLoginError('Invalid username or password. Please try again.');
}
function showLoginError(msg) {
  const box = document.getElementById('loginError');
  box.textContent = msg;
  box.classList.remove('show');
  void box.offsetWidth;
  box.classList.add('show');
}
function togglePassword() {
  const p = document.getElementById('password');
  p.type = p.type === 'password' ? 'text' : 'password';
}
function logout() {
  document.getElementById('dashboardPage').classList.remove('active');
  document.getElementById('loginPage').classList.add('active');
  document.getElementById('password').value = '';
}
function showPanel(id) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  document.querySelectorAll('.menu button').forEach(b => b.classList.toggle('active', b.getAttribute('onclick').includes("'" + id + "'")));
  render();
}
function clearStudentForm() {
  ['studentId','studentName','studentCourse','studentSection','studentEmail','studentPhone'].forEach(id => document.getElementById(id).value = '');
  editingStudentId = null;
  document.getElementById('studentSaveButton').textContent = 'Add Student';
}
function addStudent() {
  const id = document.getElementById('studentId').value.trim();
  const name = document.getElementById('studentName').value.trim();
  const course = document.getElementById('studentCourse').value.trim();
  const section = document.getElementById('studentSection').value.trim();
  const email = document.getElementById('studentEmail').value.trim();
  const phone = document.getElementById('studentPhone').value.trim();
  if (!id || !name) return alert('Please enter both Student ID and Student Name.');
  if (students.some(s => s.id.toLowerCase() === id.toLowerCase() && s.id !== editingStudentId)) return alert('That Student ID already exists.');
  const record = {id,name,course,section,email,phone};
  if (editingStudentId) {
    const index = students.findIndex(s => s.id === editingStudentId);
    if (index >= 0) students[index] = {...students[index], ...record};
    if (id !== editingStudentId) {
      grades.forEach(g => { if (g.studentId === editingStudentId) g.studentId = id; });
      fees.forEach(f => { if (f.studentId === editingStudentId) f.studentId = id; });
      Object.values(attendance).forEach(day => {
        if (editingStudentId in day) { day[id] = day[editingStudentId]; delete day[editingStudentId]; }
      });
    }
  } else {
    students.push({...record,status:'Present'});
  }
  clearStudentForm();
  persist();
}
function editStudent(id) { id = decodeURIComponent(id);
  const s = students.find(x => x.id === id);
  if (!s) return;
  document.getElementById('studentId').value = s.id;
  document.getElementById('studentName').value = s.name;
  document.getElementById('studentCourse').value = s.course || '';
  document.getElementById('studentSection').value = s.section || '';
  document.getElementById('studentEmail').value = s.email || '';
  document.getElementById('studentPhone').value = s.phone || '';
  editingStudentId = id;
  document.getElementById('studentSaveButton').textContent = 'Update Student';
  showPanel('students');
  window.scrollTo({top:0,behavior:'smooth'});
}
function removeStudent(id) { id = decodeURIComponent(id);
  if (!confirm('Delete this student and related grade and fee records?')) return;
  students = students.filter(s => s.id !== id);
  grades = grades.filter(g => g.studentId !== id);
  fees = fees.filter(f => f.studentId !== id);
  Object.values(attendance).forEach(day => delete day[id]);
  persist();
}
function selectedDate() { return document.getElementById('attendanceDate').value || today; }
function statusFor(student) {
  const day = attendance[selectedDate()] || {};
  return day[student.id] || student.status || 'Present';
}
function changeStatus(id, value) { id = decodeURIComponent(id);
  const date = selectedDate();
  attendance[date] = attendance[date] || {};
  attendance[date][id] = value;
  persist();
}
function markAllPresent() {
  const date = selectedDate();
  attendance[date] = attendance[date] || {};
  students.forEach(s => attendance[date][s.id] = 'Present');
  persist();
}
function addGrade() {
  const studentId = document.getElementById('gradeStudent').value;
  const subject = document.getElementById('gradeSubject').value.trim();
  const value = Number(document.getElementById('gradeValue').value);
  if (!studentId || !subject || document.getElementById('gradeValue').value === '') return alert('Select a student and enter a subject and grade.');
  if (!Number.isFinite(value) || value < 0 || value > 100) return alert('Grade must be from 0 to 100.');
  grades.push({studentId,subject,value});
  document.getElementById('gradeSubject').value = '';
  document.getElementById('gradeValue').value = '';
  persist();
}
function addFee() {
  const studentId = document.getElementById('feeStudent').value;
  const description = document.getElementById('feeDescription').value.trim();
  const amount = Number(document.getElementById('feeAmount').value);
  const status = document.getElementById('feeStatus').value;
  if (!studentId || !description || document.getElementById('feeAmount').value === '' || !Number.isFinite(amount) || amount < 0) return alert('Enter a student, fee description, and valid amount.');
  fees.push({studentId,description,amount,status});
  document.getElementById('feeDescription').value = '';
  document.getElementById('feeAmount').value = '';
  persist();
}
function money(n) { return '₱' + Number(n || 0).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2}); }
function escapeHTML(v) {
  return String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function render() {
  const search = (document.getElementById('studentSearch')?.value || '').toLowerCase();
  const list = students.filter(s => [s.id,s.name,s.course,s.section,s.email].join(' ').toLowerCase().includes(search));
  const studentRows = list.map(s => `<tr><td>${escapeHTML(s.id)}</td><td>${escapeHTML(s.name)}</td><td>${escapeHTML(s.course || '-')}</td><td>${escapeHTML(s.section || '-')}</td><td>${escapeHTML(s.phone || s.email || '-')}</td><td><button onclick="viewProfile('${encodeURIComponent(s.id)}')">View</button><button onclick="editStudent('${encodeURIComponent(s.id)}')">Edit</button><button onclick="removeStudent('${encodeURIComponent(s.id)}')">Delete</button></td></tr>`).join('');
  document.getElementById('studentTable').innerHTML = studentRows || '<tr><td colspan="6">No student records found.</td></tr>';
  const dateAttendance = attendance[selectedDate()] || {};
  document.getElementById('attendanceTable').innerHTML = students.map(s => {
    const status = dateAttendance[s.id] || s.status || 'Present';
    return `<tr><td>${escapeHTML(s.id)}</td><td>${escapeHTML(s.name)}</td><td><select onchange="changeStatus('${encodeURIComponent(s.id)}',this.value)"><option ${status==='Present'?'selected':''}>Present</option><option ${status==='Absent'?'selected':''}>Absent</option><option ${status==='Late'?'selected':''}>Late</option><option ${status==='Excused'?'selected':''}>Excused</option></select></td></tr>`;
  }).join('') || '<tr><td colspan="3">Add students to take attendance.</td></tr>';
  const options = '<option value="">Select student</option>' + students.map(s => `<option value="${escapeHTML(s.id)}">${escapeHTML(s.id)} - ${escapeHTML(s.name)}</option>`).join('');
  document.getElementById('gradeStudent').innerHTML = options;
  document.getElementById('feeStudent').innerHTML = options;
  document.getElementById('gradeTable').innerHTML = grades.map((g,i) => {
    const s = students.find(x => x.id === g.studentId);
    return `<tr><td>${escapeHTML(s?.name || g.studentId)}</td><td>${escapeHTML(g.subject)}</td><td>${g.value}</td><td>${g.value>=75?'Passed':'Needs improvement'}</td><td><button onclick="deleteGrade(${i})">Delete</button></td></tr>`;
  }).join('') || '<tr><td colspan="5">No grades recorded.</td></tr>';
  document.getElementById('feeTable').innerHTML = fees.map((f,i) => {
    const s = students.find(x => x.id === f.studentId);
    return `<tr><td>${escapeHTML(s?.name || f.studentId)}</td><td>${escapeHTML(f.description)}</td><td>${money(f.amount)}</td><td><select onchange="changeFeeStatus(${i},this.value)"><option ${f.status==='Unpaid'?'selected':''}>Unpaid</option><option ${f.status==='Partial'?'selected':''}>Partial</option><option ${f.status==='Paid'?'selected':''}>Paid</option></select></td><td><button onclick="deleteFee(${i})">Delete</button></td></tr>`;
  }).join('') || '<tr><td colspan="5">No fee records found.</td></tr>';
  const statuses = students.map(statusFor);
  const present = statuses.filter(x => x === 'Present').length;
  const absent = statuses.filter(x => x === 'Absent').length;
  const late = statuses.filter(x => x === 'Late').length;
  const paid = fees.filter(f => f.status === 'Paid').reduce((a,f)=>a+f.amount,0);
  const unpaid = fees.filter(f => f.status !== 'Paid').reduce((a,f)=>a+f.amount,0);
  document.getElementById('totalStudents').textContent = students.length;
  document.getElementById('presentCount').textContent = present;
  document.getElementById('absentCount').textContent = absent;
  document.getElementById('lateCount').textContent = late;
  document.getElementById('paidFees').textContent = money(paid);
  document.getElementById('unpaidFees').textContent = money(unpaid);
  const classBody = document.getElementById('classTable');
  if (classBody) classBody.innerHTML = classes.map((c,i) => `<tr><td>${escapeHTML(c.name)}</td><td>${escapeHTML(c.section)}</td><td>${escapeHTML(c.instructor)}</td><td>${escapeHTML(c.room)}</td><td>${escapeHTML(c.schedule)}</td><td><button onclick="deleteClass(${i})">Delete</button></td></tr>`).join('') || '<tr><td colspan="6">No classes added yet.</td></tr>';
  const announcementBody = document.getElementById('announcementList');
  if (announcementBody) announcementBody.innerHTML = announcements.slice().reverse().map((a,i) => `<div class="feature-card" style="margin:12px 0"><strong>${escapeHTML(a.title)}</strong><small>${escapeHTML(a.message)}</small><small>${escapeHTML(a.date)}</small><button class="danger" onclick="deleteAnnouncement(${announcements.length-1-i})">Delete</button></div>`).join('') || '<div class="empty">No announcements published yet.</div>';
}
function deleteGrade(i) { grades.splice(i,1); persist(); }
function changeFeeStatus(i,status) { fees[i].status = status; persist(); }
function deleteFee(i) { fees.splice(i,1); persist(); }
function downloadFile(name, content, type) {
  const blob = new Blob([content],{type});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}
function csv(rows) {
  return rows.map(row => row.map(v => '"' + String(v ?? '').replace(/"/g,'""') + '"').join(',')).join('\n');
}
function exportStudents() {
  const rows = [['Student ID','Name','Course','Year/Section','Email','Phone'],...students.map(s=>[s.id,s.name,s.course,s.section,s.email,s.phone])];
  downloadFile('student-list.csv',csv(rows),'text/csv;charset=utf-8;');
}
function exportAttendance() {
  const rows = [['Date','Student ID','Name','Status']];
  Object.keys(attendance).sort().forEach(date => students.forEach(s => rows.push([date,s.id,s.name,attendance[date][s.id] || ''])));
  downloadFile('attendance-report.csv',csv(rows),'text/csv;charset=utf-8;');
}
function backupData() {
  downloadFile('student-management-backup.json',JSON.stringify({students,grades,fees,attendance,classes,announcements},null,2),'application/json');
}
function restoreData() {
  const file = document.getElementById('restoreFile').files[0];
  if (!file) return alert('Please choose a JSON backup file.');
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!Array.isArray(data.students) || !Array.isArray(data.grades) || !Array.isArray(data.fees) || typeof data.attendance !== 'object') throw new Error('Invalid backup structure');
      if (!confirm('Restore this backup? Current saved records will be replaced.')) return;
      students = data.students; grades = data.grades; fees = data.fees; attendance = data.attendance;
      classes = Array.isArray(data.classes) ? data.classes : [];
      announcements = Array.isArray(data.announcements) ? data.announcements : [];
      persist(); alert('Backup restored successfully.');
    } catch(e) { alert('Could not restore backup. Please select a valid system backup JSON file.'); }
  };
  reader.readAsText(file);
}

function addClass() {
  const name = document.getElementById('className').value.trim();
  const section = document.getElementById('classSection').value.trim();
  const instructor = document.getElementById('classInstructor').value.trim();
  const room = document.getElementById('classRoom').value.trim();
  const schedule = document.getElementById('classSchedule').value.trim();
  if (!name || !section) return alert('Enter a class name and course/section.');
  classes.push({name,section,instructor,room,schedule});
  ['className','classSection','classInstructor','classRoom','classSchedule'].forEach(id => document.getElementById(id).value = '');
  persist();
}
function deleteClass(i) { if (confirm('Delete this class record?')) { classes.splice(i,1); persist(); } }
function addAnnouncement() {
  const title = document.getElementById('announcementTitle').value.trim();
  const message = document.getElementById('announcementMessage').value.trim();
  if (!title || !message) return alert('Enter both an announcement title and message.');
  announcements.push({title,message,date:new Date().toLocaleString()});
  document.getElementById('announcementTitle').value = '';
  document.getElementById('announcementMessage').value = '';
  persist();
}
function deleteAnnouncement(i) { if (confirm('Delete this announcement?')) { announcements.splice(i,1); persist(); } }
function viewProfile(encodedId) {
  const id = decodeURIComponent(encodedId);
  const s = students.find(x => x.id === id);
  if (!s) return;
  const studentGrades = grades.filter(g => g.studentId === id);
  const studentFees = fees.filter(f => f.studentId === id);
  document.getElementById('profileContent').innerHTML = `
    <div class="feature-card" style="margin:18px 0">
      <div class="feature-icon">👤</div><strong style="font-size:18px">${escapeHTML(s.name)}</strong>
      <small>Student ID: ${escapeHTML(s.id)}</small>
      <small>Course: ${escapeHTML(s.course || '-')} · ${escapeHTML(s.section || '-')}</small>
      <small>Email: ${escapeHTML(s.email || '-')}</small><small>Contact: ${escapeHTML(s.phone || '-')}</small>
    </div>
    <h3>Academic Records (${studentGrades.length})</h3>
    ${studentGrades.map(g => `<p>${escapeHTML(g.subject)} — <b>${g.value}</b></p>`).join('') || '<p>No grades recorded.</p>'}
    <h3>Fee Records (${studentFees.length})</h3>
    ${studentFees.map(f => `<p>${escapeHTML(f.description)} — ${money(f.amount)} (${escapeHTML(f.status)})</p>`).join('') || '<p>No fee records.</p>'}`;
  document.getElementById('profileModal').classList.add('open');
}
function closeProfile() { document.getElementById('profileModal').classList.remove('open'); }

render();
