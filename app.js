/* ═══════════════════════════════════════════════
   EduTrack — Student Management System
   app.js
═══════════════════════════════════════════════ */

// ─── Data & Constants ────────────────────────────────────────────────────────
const COURSES = [
  "Computer Science","Mathematics","Physics","Chemistry",
  "Engineering","Biology","Economics","Literature"
];
const COLORS = [
  "#0f4c81","#e8a020","#1aab6d","#e8334a",
  "#7c3aed","#0891b2","#dc2626","#059669"
];

let USERS = [
  { id:1, username:"admin",   password:"admin123", role:"Admin",   name:"Dr. Sarah Mitchell" },
  { id:2, username:"teacher", password:"teach123", role:"Teacher", name:"Prof. James Carter"  },
];

let students = [
  { id:1, name:"Alice Johnson", email:"alice@uni.edu",  age:20, grade:"A",  course:"Computer Science", gpa:3.9, status:"Active",   enrolled:"2023-09-01", phone:"+1 555-0101" },
  { id:2, name:"Bob Martinez",  email:"bob@uni.edu",    age:22, grade:"B+", course:"Mathematics",      gpa:3.4, status:"Active",   enrolled:"2022-09-01", phone:"+1 555-0102" },
  { id:3, name:"Carol White",   email:"carol@uni.edu",  age:21, grade:"A-", course:"Physics",          gpa:3.7, status:"Active",   enrolled:"2023-01-15", phone:"+1 555-0103" },
  { id:4, name:"David Brown",   email:"david@uni.edu",  age:23, grade:"C+", course:"Chemistry",        gpa:2.8, status:"Inactive", enrolled:"2021-09-01", phone:"+1 555-0104" },
  { id:5, name:"Eva Chen",      email:"eva@uni.edu",    age:19, grade:"A+", course:"Computer Science",  gpa:4.0, status:"Active",   enrolled:"2024-01-10", phone:"+1 555-0105" },
  { id:6, name:"Frank Wilson",  email:"frank@uni.edu",  age:24, grade:"B",  course:"Engineering",      gpa:3.1, status:"Active",   enrolled:"2022-01-15", phone:"+1 555-0106" },
  { id:7, name:"Grace Lee",     email:"grace@uni.edu",  age:20, grade:"A-", course:"Biology",          gpa:3.8, status:"Active",   enrolled:"2023-09-01", phone:"+1 555-0107" },
  { id:8, name:"Henry Park",    email:"henry@uni.edu",  age:22, grade:"B-", course:"Economics",        gpa:2.9, status:"Inactive", enrolled:"2021-01-20", phone:"+1 555-0108" },
];

let nextId = 9;
let currentUser = null;
let deleteTargetId = null;
let currentPage = 1;
const perPage = 5;
let filteredStudents = [...students];

const pageTitles = {
  dashboard: ['Dashboard',       "Welcome back! Here's what's happening."],
  students:  ['Student Records', 'Manage all student information'],
  users:     ['User Management', 'Add, edit or remove system users'],
  profile:   ['My Profile',      'Manage your account information'],
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
function getInitials(name) {
  return name.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();
}
function getColor(name) {
  let h = 0;
  for (let c of name) h = (h + c.charCodeAt(0)) % COLORS.length;
  return COLORS[h];
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
function doLogin() {
  const u = document.getElementById('inp-username').value.trim();
  const p = document.getElementById('inp-password').value.trim();
  const user = USERS.find(x => x.username === u && x.password === p);
  const errEl = document.getElementById('login-error');
  if (!user) {
    errEl.textContent = 'Invalid username or password.';
    errEl.classList.remove('d-none');
    return;
  }
  errEl.classList.add('d-none');
  currentUser = user;
  document.getElementById('login-page').style.display = 'none';
  document.getElementById('app').style.display = 'flex';
  updateSidebarUser();
  refreshData();
  showPage('dashboard');
}

function doLogout() {
  currentUser = null;
  document.getElementById('app').style.display = 'none';
  document.getElementById('login-page').style.display = 'flex';
  document.getElementById('inp-username').value = '';
  document.getElementById('inp-password').value = '';
  document.getElementById('login-error').classList.add('d-none');
  showLogin();
}

function togglePw() {
  const inp  = document.getElementById('inp-password');
  const icon = document.querySelector('#toggle-pw i');
  if (inp.type === 'password') { inp.type = 'text';     icon.className = 'bi bi-eye-slash'; }
  else                          { inp.type = 'password'; icon.className = 'bi bi-eye'; }
}

// Enter key support on login
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('inp-password').addEventListener('keydown', e => { if(e.key==='Enter') doLogin(); });
  document.getElementById('inp-username').addEventListener('keydown', e => { if(e.key==='Enter') doLogin(); });
  populateCourseDropdowns();
});

function updateSidebarUser() {
  if (!currentUser) return;
  document.getElementById('sidebar-avatar').textContent = currentUser.name[0];
  document.getElementById('sidebar-name').textContent   = currentUser.name;
  document.getElementById('sidebar-role').textContent   = currentUser.role;
  document.getElementById('profile-avatar').textContent = currentUser.name[0];
  document.getElementById('profile-name').textContent   = currentUser.name;
  document.getElementById('profile-role').textContent   = currentUser.role;
  document.getElementById('profile-role2').textContent  = currentUser.role;
  document.getElementById('profile-role3').textContent  = currentUser.role;
  document.getElementById('profile-username').textContent = currentUser.username;
  document.getElementById('profile-session').textContent  = new Date().toLocaleString();

  // Role badge
  const badge = document.getElementById('role-badge');
  badge.textContent       = currentUser.role === 'Admin' ? '🛡️ Admin' : '👩‍🏫 Teacher';
  badge.style.background  = currentUser.role === 'Admin' ? '#eef4ff' : '#e9fdf4';
  badge.style.color       = currentUser.role === 'Admin' ? 'var(--primary)' : 'var(--success)';

  // Show Add Student button for Admin and Teacher
  const addBtn = document.getElementById('add-student-btn');
  addBtn.style.display      = 'inline-flex';
  addBtn.style.alignItems   = 'center';

  // Show User Management nav only for Admin
  const usersNav = document.getElementById('nav-users-item');
  if (usersNav) usersNav.style.display = currentUser.role === 'Admin' ? 'block' : 'none';
}

// ─── Register ─────────────────────────────────────────────────────────────────
function showRegister() {
  document.querySelector('.login-card').style.display = 'none';
  document.getElementById('register-card').style.display = 'block';
}
function showLogin() {
  document.getElementById('register-card').style.display = 'none';
  document.querySelector('.login-card').style.display = 'block';
}
function doRegister() {
  const name  = document.getElementById('reg-name').value.trim();
  const uname = document.getElementById('reg-username').value.trim();
  const pw    = document.getElementById('reg-password').value.trim();
  const role  = document.getElementById('reg-role').value;
  const errEl = document.getElementById('reg-error');
  const okEl  = document.getElementById('reg-success');
  errEl.classList.add('d-none'); okEl.classList.add('d-none');

  if (!name || !uname || !pw) {
    errEl.textContent = 'All fields are required.';
    errEl.classList.remove('d-none'); return;
  }
  if (pw.length < 6) {
    errEl.textContent = 'Password must be at least 6 characters.';
    errEl.classList.remove('d-none'); return;
  }
  if (USERS.find(u => u.username === uname)) {
    errEl.textContent = 'Username already exists. Choose another.';
    errEl.classList.remove('d-none'); return;
  }

  USERS.push({ id: USERS.length + 1, username: uname, password: pw, role, name });
  okEl.textContent = `Account "${uname}" created successfully! You can now log in.`;
  okEl.classList.remove('d-none');
  document.getElementById('reg-name').value = '';
  document.getElementById('reg-username').value = '';
  document.getElementById('reg-password').value = '';
  setTimeout(showLogin, 2000);
}

// ─── Navigation ──────────────────────────────────────────────────────────────
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
  document.querySelectorAll('.nav-link').forEach(l => {
    l.classList.remove('active');
    if (l.getAttribute('onclick') && l.getAttribute('onclick').includes("'" + name + "'"))
      l.classList.add('active');
  });
  const [title, sub] = pageTitles[name] || [name, ''];
  document.getElementById('topbar-title').textContent = title;
  document.getElementById('topbar-sub').textContent   = sub;
  if (name === 'students')  renderTable();
  if (name === 'dashboard') renderDashboard();
  if (name === 'users')     renderUsersTable();
}

// ─── Course Dropdowns ─────────────────────────────────────────────────────────
function populateCourseDropdowns() {
  ['m-course','filter-course'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const curr = sel.value;
    while (sel.options.length > 1) sel.remove(1);
    COURSES.forEach(c => {
      const o = document.createElement('option');
      o.value = c; o.textContent = c;
      sel.appendChild(o);
    });
    sel.value = curr;
  });
}

// ─── Student CRUD ─────────────────────────────────────────────────────────────
function openAddModal() {
  document.getElementById('modal-title').textContent = 'Add New Student';
  document.getElementById('modal-id').value = '';
  ['m-name','m-email','m-phone'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('m-age').value = '';
  document.getElementById('m-gpa').value = '';
  document.getElementById('m-course').value = '';
  document.getElementById('m-grade').value = 'A';
  document.getElementById('m-status').value = 'Active';
  document.getElementById('m-enrolled').value = new Date().toISOString().split('T')[0];
  document.getElementById('modal-error').classList.add('d-none');
  new bootstrap.Modal(document.getElementById('studentModal')).show();
}

function openEditModal(id) {
  const s = students.find(x => x.id === id);
  if (!s) return;
  document.getElementById('modal-title').textContent = 'Edit Student';
  document.getElementById('modal-id').value    = s.id;
  document.getElementById('m-name').value      = s.name;
  document.getElementById('m-email').value     = s.email;
  document.getElementById('m-age').value       = s.age;
  document.getElementById('m-phone').value     = s.phone || '';
  document.getElementById('m-enrolled').value  = s.enrolled || '';
  document.getElementById('m-course').value    = s.course;
  document.getElementById('m-gpa').value       = s.gpa;
  document.getElementById('m-grade').value     = s.grade;
  document.getElementById('m-status').value    = s.status;
  document.getElementById('modal-error').classList.add('d-none');
  new bootstrap.Modal(document.getElementById('studentModal')).show();
}

function saveStudent() {
  const errEl  = document.getElementById('modal-error');
  const name   = document.getElementById('m-name').value.trim();
  const email  = document.getElementById('m-email').value.trim();
  const age    = parseInt(document.getElementById('m-age').value);
  const course = document.getElementById('m-course').value;
  const gpa    = parseFloat(document.getElementById('m-gpa').value);
  const grade  = document.getElementById('m-grade').value;
  const status = document.getElementById('m-status').value;
  const phone  = document.getElementById('m-phone').value.trim();
  const enr    = document.getElementById('m-enrolled').value;
  const id     = document.getElementById('modal-id').value;

  if (!name || !email || !age || !course) {
    errEl.textContent = 'Please fill in all required fields.';
    errEl.classList.remove('d-none'); return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errEl.textContent = 'Please enter a valid email address.';
    errEl.classList.remove('d-none'); return;
  }
  errEl.classList.add('d-none');

  if (id) {
    const idx = students.findIndex(x => x.id === parseInt(id));
    students[idx] = { ...students[idx], name, email, age, course, gpa: gpa||0, grade, status, phone, enrolled: enr };
    showToast('Student updated successfully!', 'success');
  } else {
    students.push({ id: nextId++, name, email, age, course, gpa: gpa||0, grade, status, phone, enrolled: enr });
    showToast('Student added successfully!', 'success');
  }

  bootstrap.Modal.getInstance(document.getElementById('studentModal')).hide();
  filteredStudents = [...students];
  filterTable();
  renderDashboard();
  updateNavCount();
}

function openDeleteModal(id) {
  deleteTargetId = id;
  const s = students.find(x => x.id === id);
  document.getElementById('del-name-text').textContent =
    s ? `"${s.name}" will be permanently removed.` : 'This action cannot be undone.';
  new bootstrap.Modal(document.getElementById('deleteModal')).show();
}

function confirmDelete() {
  students = students.filter(x => x.id !== deleteTargetId);
  filteredStudents = filteredStudents.filter(x => x.id !== deleteTargetId);
  bootstrap.Modal.getInstance(document.getElementById('deleteModal')).hide();
  showToast('Student deleted.', 'error');
  filterTable();
  renderDashboard();
  updateNavCount();
}

function openViewModal(id) {
  const s = students.find(x => x.id === id);
  if (!s) return;
  const isAdmin = currentUser && currentUser.role === 'Admin';
  const body = document.getElementById('view-modal-body');
  body.innerHTML = `
    <div class="profile-banner">
      <div class="profile-big-avatar" style="background:${getColor(s.name)}">${getInitials(s.name)}</div>
      <div>
        <div style="font-family:'Syne',sans-serif;font-size:18px;font-weight:700;">${s.name}</div>
        <div style="opacity:.7;font-size:13px;">${s.course}</div>
        <span style="background:rgba(255,255,255,.2);border-radius:20px;padding:3px 10px;font-size:12px;margin-top:6px;display:inline-block;">${s.status}</span>
      </div>
    </div>
    <div class="info-row"><span class="info-label">Email</span><span class="info-value">${s.email}</span></div>
    <div class="info-row"><span class="info-label">Phone</span><span class="info-value">${s.phone||'—'}</span></div>
    <div class="info-row"><span class="info-label">Age</span><span class="info-value">${s.age} years</span></div>
    <div class="info-row"><span class="info-label">GPA</span><span class="info-value">${s.gpa.toFixed(1)} / 4.0</span></div>
    <div class="info-row"><span class="info-label">Grade</span><span class="info-value"><span class="badge-grade">${s.grade}</span></span></div>
    <div class="info-row"><span class="info-label">Enrolled</span><span class="info-value">${s.enrolled||'—'}</span></div>
    <div class="mt-3">
      ${isAdmin
        ? `<button class="btn-primary-custom" style="font-size:13px;padding:8px 16px;"
             onclick="bootstrap.Modal.getInstance(document.getElementById('viewModal')).hide();openEditModal(${s.id})">
             <i class="bi bi-pencil me-1"></i>Edit Student
           </button>`
        : `<span style="font-size:13px;color:var(--muted);"><i class="bi bi-eye me-1"></i>View-only mode</span>`
      }
    </div>
  `;
  new bootstrap.Modal(document.getElementById('viewModal')).show();
}

// ─── Table Render ─────────────────────────────────────────────────────────────
function filterTable() {
  const search = (document.getElementById('search-input').value || '').toLowerCase();
  const status = document.getElementById('filter-status').value;
  const course = document.getElementById('filter-course').value;
  filteredStudents = students.filter(s => {
    const matchSearch = !search ||
      s.name.toLowerCase().includes(search) ||
      s.email.toLowerCase().includes(search) ||
      s.course.toLowerCase().includes(search);
    return matchSearch && (!status || s.status === status) && (!course || s.course === course);
  });
  currentPage = 1;
  renderTable();
}

function renderTable() {
  const start = (currentPage - 1) * perPage;
  const page  = filteredStudents.slice(start, start + perPage);
  const tbody = document.getElementById('students-tbody');
  const isAdmin = currentUser && currentUser.role === 'Admin';
  tbody.innerHTML = '';

  if (page.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" class="text-center py-5" style="color:var(--muted);font-size:14px;">
      <i class="bi bi-inbox" style="font-size:28px;display:block;margin-bottom:8px;"></i>No students found
    </td></tr>`;
  } else {
    page.forEach(s => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="color:var(--muted);font-size:12px;">#${s.id}</td>
        <td>
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="student-avatar" style="background:${getColor(s.name)}">${getInitials(s.name)}</div>
            <div>
              <div style="font-weight:600;font-size:14px;">${s.name}</div>
              <div style="font-size:12px;color:var(--muted);">${s.phone||''}</div>
            </div>
          </div>
        </td>
        <td style="font-size:13px;color:var(--muted);">${s.email}</td>
        <td style="font-size:13px;">${s.course}</td>
        <td style="font-size:13px;">${s.age}</td>
        <td>
          <span style="font-weight:700;font-size:13px;">${s.gpa.toFixed(1)}</span>
          <span class="gpa-bar"><span class="gpa-fill" style="width:${(s.gpa/4)*100}%"></span></span>
        </td>
        <td><span class="badge-grade">${s.grade}</span></td>
        <td><span class="badge-status ${s.status==='Active'?'badge-active':'badge-inactive'}">${s.status}</span></td>
        <td>
          <div style="display:flex;gap:4px;">
            <button class="action-btn view" onclick="openViewModal(${s.id})" title="View"><i class="bi bi-eye"></i></button>
            ${isAdmin ? `
            <button class="action-btn edit" onclick="openEditModal(${s.id})" title="Edit"><i class="bi bi-pencil"></i></button>
            <button class="action-btn del"  onclick="openDeleteModal(${s.id})" title="Delete"><i class="bi bi-trash3"></i></button>
            ` : ''}
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }
  renderPagination();
  document.getElementById('table-info').textContent =
    `Showing ${Math.min(start+1, filteredStudents.length)}–${Math.min(start+perPage, filteredStudents.length)} of ${filteredStudents.length} students`;
}

function renderPagination() {
  const total = Math.ceil(filteredStudents.length / perPage);
  const pag   = document.getElementById('pagination');
  pag.innerHTML = '';
  for (let i = 1; i <= total; i++) {
    const btn = document.createElement('button');
    btn.textContent = i;
    btn.style.cssText = `border:1px solid var(--border);background:${i===currentPage?'var(--primary)':'white'};color:${i===currentPage?'white':'var(--text)'};border-radius:8px;width:32px;height:32px;font-size:13px;cursor:pointer;font-weight:600;transition:all .2s;`;
    btn.onclick = () => { currentPage = i; renderTable(); };
    pag.appendChild(btn);
  }
}

function updateNavCount() {
  document.getElementById('nav-count').textContent = students.length;
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function renderDashboard() {
  const active   = students.filter(s => s.status === 'Active').length;
  const inactive = students.filter(s => s.status === 'Inactive').length;
  const avgGpa   = students.length
    ? (students.reduce((a,s) => a + s.gpa, 0) / students.length).toFixed(2)
    : '0.00';

  document.getElementById('stat-total').textContent    = students.length;
  document.getElementById('stat-active').textContent   = active;
  document.getElementById('stat-inactive').textContent = inactive;
  document.getElementById('stat-gpa').textContent      = avgGpa;

  // Recent students
  const recent = [...students].slice(-5).reverse();
  document.getElementById('recent-tbody').innerHTML = recent.map(s => `
    <tr>
      <td>
        <div style="display:flex;align-items:center;gap:9px;">
          <div class="student-avatar" style="background:${getColor(s.name)};width:32px;height:32px;font-size:12px;">${getInitials(s.name)}</div>
          <span style="font-size:14px;font-weight:600;">${s.name}</span>
        </div>
      </td>
      <td style="font-size:13px;color:var(--muted);">${s.course}</td>
      <td><span style="font-weight:700;font-size:13px;">${s.gpa.toFixed(1)}</span></td>
      <td><span class="badge-status ${s.status==='Active'?'badge-active':'badge-inactive'}">${s.status}</span></td>
    </tr>
  `).join('');

  // Course chart
  const counts  = {};
  students.forEach(s => counts[s.course] = (counts[s.course] || 0) + 1);
  const entries = Object.entries(counts).sort((a,b) => b[1]-a[1]).slice(0,6);
  const maxVal  = Math.max(...entries.map(e => e[1]));
  document.getElementById('course-chart').innerHTML = entries.map(([name,count],i) => `
    <div class="chart-col">
      <div class="bar" style="height:${Math.round((count/maxVal)*80)+8}px;background:${COLORS[i%COLORS.length]};"></div>
      <div class="lbl">${name.split(' ')[0]}</div>
    </div>
  `).join('');
}

// ─── User Management ─────────────────────────────────────────────────────────
function renderUsersTable() {
  const tbody = document.getElementById('users-tbody');
  tbody.innerHTML = '';
  USERS.forEach(u => {
    const isSelf = currentUser && u.id === currentUser.id;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="color:var(--muted);font-size:12px;">#${u.id}</td>
      <td>
        <div style="display:flex;align-items:center;gap:9px;">
          <div class="student-avatar" style="background:${u.role==='Admin'?'var(--primary)':'var(--success)'};width:34px;height:34px;font-size:12px;">${u.name[0]}</div>
          <div style="font-weight:600;font-size:14px;">
            ${u.name}
            ${isSelf ? '<span style="font-size:11px;background:#eef4ff;color:var(--primary);padding:2px 7px;border-radius:10px;margin-left:6px;">You</span>' : ''}
          </div>
        </div>
      </td>
      <td style="font-size:13px;">@${u.username}</td>
      <td>
        <span style="padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;
          background:${u.role==='Admin'?'#eef4ff':'#e9fdf4'};
          color:${u.role==='Admin'?'var(--primary)':'var(--success)'};">
          ${u.role}
        </span>
      </td>
      <td>
        <div style="display:flex;gap:4px;">
          <button class="action-btn edit" onclick="openEditUserModal(${u.id})" title="Edit"><i class="bi bi-pencil"></i></button>
          ${!isSelf ? `<button class="action-btn del" onclick="deleteUser(${u.id})" title="Delete"><i class="bi bi-trash3"></i></button>` : ''}
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
  document.getElementById('nav-users-count').textContent = USERS.length;
}

function openAddUserModal() {
  document.getElementById('user-modal-title').textContent = 'Add New User';
  document.getElementById('um-id').value       = '';
  document.getElementById('um-name').value     = '';
  document.getElementById('um-username').value = '';
  document.getElementById('um-password').value = '';
  document.getElementById('um-password').placeholder = 'Min 6 characters';
  document.getElementById('um-role').value     = 'Teacher';
  document.getElementById('um-error').classList.add('d-none');
  new bootstrap.Modal(document.getElementById('userModal')).show();
}

function openEditUserModal(id) {
  const u = USERS.find(x => x.id === id);
  if (!u) return;
  document.getElementById('user-modal-title').textContent = 'Edit User';
  document.getElementById('um-id').value       = u.id;
  document.getElementById('um-name').value     = u.name;
  document.getElementById('um-username').value = u.username;
  document.getElementById('um-password').value = '';
  document.getElementById('um-password').placeholder = 'Leave blank to keep current';
  document.getElementById('um-role').value     = u.role;
  document.getElementById('um-error').classList.add('d-none');
  new bootstrap.Modal(document.getElementById('userModal')).show();
}

function saveUser() {
  const id    = document.getElementById('um-id').value;
  const name  = document.getElementById('um-name').value.trim();
  const uname = document.getElementById('um-username').value.trim();
  const pw    = document.getElementById('um-password').value.trim();
  const role  = document.getElementById('um-role').value;
  const errEl = document.getElementById('um-error');
  errEl.classList.add('d-none');

  if (!name || !uname) {
    errEl.textContent = 'Name and username are required.'; errEl.classList.remove('d-none'); return;
  }
  if (!id && !pw) {
    errEl.textContent = 'Password is required for new users.'; errEl.classList.remove('d-none'); return;
  }
  if (pw && pw.length < 6) {
    errEl.textContent = 'Password must be at least 6 characters.'; errEl.classList.remove('d-none'); return;
  }
  if (USERS.find(u => u.username === uname && u.id !== parseInt(id))) {
    errEl.textContent = 'Username already taken.'; errEl.classList.remove('d-none'); return;
  }

  if (id) {
    const idx = USERS.findIndex(u => u.id === parseInt(id));
    USERS[idx] = { ...USERS[idx], name, username: uname, role, ...(pw ? {password: pw} : {}) };
    if (currentUser && USERS[idx].id === currentUser.id) { currentUser = USERS[idx]; updateSidebarUser(); }
    showToast('User updated successfully!', 'success');
  } else {
    USERS.push({ id: USERS.length + 1, username: uname, password: pw, role, name });
    showToast('User added successfully!', 'success');
  }
  bootstrap.Modal.getInstance(document.getElementById('userModal')).hide();
  renderUsersTable();
}

function deleteUser(id) {
  if (!confirm('Delete this user? They will no longer be able to log in.')) return;
  USERS.splice(USERS.findIndex(u => u.id === id), 1);
  showToast('User deleted.', 'error');
  renderUsersTable();
}

// ─── Change Password ──────────────────────────────────────────────────────────
function changePassword() {
  const curr  = document.getElementById('pw-current').value;
  const nw    = document.getElementById('pw-new').value;
  const conf  = document.getElementById('pw-confirm').value;
  const errEl = document.getElementById('pw-error');
  const okEl  = document.getElementById('pw-success');
  errEl.classList.add('d-none'); okEl.classList.add('d-none');

  if (!curr || !nw || !conf) {
    errEl.textContent = 'All fields are required.'; errEl.classList.remove('d-none'); return;
  }
  if (curr !== currentUser.password) {
    errEl.textContent = 'Current password is incorrect.'; errEl.classList.remove('d-none'); return;
  }
  if (nw.length < 6) {
    errEl.textContent = 'New password must be at least 6 characters.'; errEl.classList.remove('d-none'); return;
  }
  if (nw !== conf) {
    errEl.textContent = 'New passwords do not match.'; errEl.classList.remove('d-none'); return;
  }

  const idx = USERS.findIndex(u => u.id === currentUser.id);
  USERS[idx].password = nw;
  currentUser.password = nw;
  okEl.textContent = 'Password changed successfully!';
  okEl.classList.remove('d-none');
  document.getElementById('pw-current').value = '';
  document.getElementById('pw-new').value     = '';
  document.getElementById('pw-confirm').value = '';
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function showToast(msg, type = 'success') {
  const icons = { success:'✅', error:'🗑️', warning:'⚠️' };
  const div = document.createElement('div');
  div.className = `toast-custom ${type}`;
  div.innerHTML = `<span class="toast-icon">${icons[type]||'ℹ️'}</span><span class="toast-msg">${msg}</span>`;
  document.getElementById('toast-container').appendChild(div);
  setTimeout(() => div.remove(), 3500);
}

// ─── Refresh ──────────────────────────────────────────────────────────────────
function refreshData() {
  filteredStudents = [...students];
  renderDashboard();
  renderTable();
  updateNavCount();
  populateCourseDropdowns();
}
