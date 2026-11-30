const USERS = [
  { name: 'Cristian García', email: 'cristian@ergowork.com', pass: '12345', role: 'Colaborador', area: 'Operaciones', status: 'Activo' },
  { name: 'David Vargas', email: 'deividvar@ergowork.com', pass: '12345', role: 'Administrador', area: 'Administración', status: 'Activo' },
  { name: 'Jesús Ruiz', email: 'jesus@ergowork.com', pass: '12345', role: 'Administrador', area: 'Administración', status: 'Activo' },
  { name: 'Tania López', email: 'tania@ergowork.com', pass: '12345', role: 'Colaborador', area: 'Soporte', status: 'Activo' },
  { name: 'Samuel Marroquín', email: 'samuel@ergowork.com', pass: '12345', role: 'Colaborador', area: 'Operaciones', status: 'Activo' },
  { name: 'Karol Méndez', email: 'karol@ergowork.com', pass: '12345', role: 'Colaborador', area: 'Soporte', status: 'Activo' }
];

const pages = {
  dashboard: 'Dashboard',
  jornada: 'Mi jornada',
  tareas: 'Mis tareas',
  equipo: 'Equipo de operaciones',
  reportes: 'Reportes',
  usuarios: 'Administración · Usuarios'
};

let seconds = 2700;
let running = false;
let interval = null;

function getAllUsers() {
  const registered = JSON.parse(localStorage.getItem('ergowork_registered_users') || '[]');
  return [...USERS, ...registered];
}

function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isPass = input.type === 'password';
  input.type = isPass ? 'text' : 'password';
  btn.textContent = isPass ? '🙈' : '👁';
}

function applyUserProfile(user) {
  if (!user) return;
  const parts = user.name.trim().split(' ');
  const initials = (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();

  const sideName = document.getElementById('sideUserName');
  const sideRole = document.getElementById('sideUserRole');
  const sideAvatar = document.getElementById('sideAvatar');
  const topAvatar = document.getElementById('topAvatar');

  if (sideName) sideName.textContent = user.name;
  if (sideRole) sideRole.textContent = user.role || user.area;
  if (sideAvatar) sideAvatar.textContent = initials;
  if (topAvatar) topAvatar.textContent = initials;
}

function showDashboardView() {
  document.body.classList.remove('login-mode');
  document.querySelectorAll('.page').forEach((p) => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));

  const dash = document.getElementById('dashboard');
  const dashBtn = document.querySelector('[data-page="dashboard"]');
  const crumb = document.getElementById('crumb');

  if (dash) dash.classList.add('active');
  if (dashBtn) dashBtn.classList.add('active');
  if (crumb) crumb.textContent = 'Dashboard';

  window.scrollTo({ top: 0, behavior: 'instant' });
}

function enterWorkspace(event) {
  if (event) event.preventDefault();
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const pass = document.getElementById('loginPass').value;

  const user = getAllUsers().find((u) => u.email.toLowerCase() === email && u.pass === pass);

  if (!user) {
    alert('Correo o contraseña incorrectos. Verifica tus datos.');
    return;
  }

  sessionStorage.setItem('ergowork_current_user', JSON.stringify(user));
  applyUserProfile(user);
  showDashboardView();
}

function registerUser(event) {
  event.preventDefault();
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim().toLowerCase();
  const area = document.getElementById('regArea').value;
  const pass = document.getElementById('regPass').value;
  const confirm = document.getElementById('regPassConfirm').value;

  if (pass !== confirm) {
    alert('Las contraseñas no coinciden.');
    return;
  }

  if (getAllUsers().some((u) => u.email.toLowerCase() === email)) {
    alert('Este correo ya está registrado.');
    return;
  }

  const newUser = { name, email, pass, role: 'Colaborador', area, status: 'Activo' };
  const registered = JSON.parse(localStorage.getItem('ergowork_registered_users') || '[]');
  registered.push(newUser);
  localStorage.setItem('ergowork_registered_users', JSON.stringify(registered));

  sessionStorage.setItem('ergowork_current_user', JSON.stringify(newUser));
  window.location.href = 'index.html';
}

function backToLogin() {
  sessionStorage.removeItem('ergowork_current_user');
  document.body.classList.add('login-mode');
  window.scrollTo({ top: 0, behavior: 'instant' });
}

window.addEventListener('DOMContentLoaded', () => {
  const currentUser = JSON.parse(sessionStorage.getItem('ergowork_current_user') || 'null');
  if (document.getElementById('dashboard') && currentUser) {
    applyUserProfile(currentUser);
    showDashboardView();
  }
});

document.querySelectorAll('.nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.page').forEach((p) => p.classList.remove('active'));
    document.getElementById(btn.dataset.page).classList.add('active');
    document.getElementById('crumb').textContent = pages[btn.dataset.page];
    document.getElementById('sidebar').classList.remove('open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

const mobileMenu = document.getElementById('mobileMenu');
if (mobileMenu) {
  mobileMenu.addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });
}

function paintTimer() {
  const h = String(Math.floor(seconds / 3600)).padStart(2, '0');
  const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');
  const v = `${h}:${m}:${s}`;
  document.querySelectorAll('#dashTimer, #workTimer').forEach((e) => {
    e.textContent = v;
  });

  const pct = Math.min((seconds / 28800) * 100, 100).toFixed(1);
  const mins = Math.floor(seconds / 60);
  const fill = document.getElementById('dailyFill');
  const txt = document.getElementById('dailyProgressText');
  if (fill) fill.style.width = `${pct}%`;
  if (txt) txt.textContent = `${mins} minutos registrados de 8 horas (${pct}%).`;
}

function toggleTimer() {
  running = !running;
  document.querySelectorAll('#timerBtn, #timerBtn2').forEach((b) => {
    b.textContent = running ? 'Ⅱ Pausar jornada' : '▶ Reanudar jornada';
  });
  if (running) {
    interval = setInterval(() => {
      seconds++;
      paintTimer();
    }, 1000);
  } else {
    clearInterval(interval);
  }
}

function finishTimer() {
  running = false;
  clearInterval(interval);
  document.querySelectorAll('#timerBtn, #timerBtn2').forEach((b) => {
    b.textContent = '▶ Reanudar jornada';
  });
  alert('Jornada finalizada. Tiempo registrado: ' + document.getElementById('dashTimer').textContent);
}

function filterTable(id, q) {
  document.querySelectorAll('#' + id + ' tbody tr').forEach((r) => {
    r.style.display = r.innerText.toLowerCase().includes(q.toLowerCase()) ? '' : 'none';
  });
}

function addTask() {
  const name = prompt('Nombre de la nueva tarea:');
  if (!name) return;
  const tbody = document.querySelector('#taskTable tbody');
  const tr = document.createElement('tr');
  tr.innerHTML = `<td>${name.replace(/[<>&"]/g, '')}</td><td>General</td><td>Por definir</td><td>Media</td><td><span class="status pending">Pendiente</span></td>`;
  tbody.prepend(tr);
  document.getElementById('taskCount').textContent = Number(document.getElementById('taskCount').textContent) + 1;
}

function filterTasks() {
  const q = document.getElementById('taskSearch').value.toLowerCase();
  const status = document.getElementById('taskStatusFilter').value.toLowerCase();
  document.querySelectorAll('#taskTable tbody tr').forEach((r) => {
    const textMatch = r.innerText.toLowerCase().includes(q);
    const statusMatch = !status || r.cells[4].innerText.toLowerCase().includes(status);
    r.style.display = textMatch && statusMatch ? '' : 'none';
  });
}

function filterUsers() {
  const q = document.getElementById('userSearch').value.toLowerCase();
  const role = document.getElementById('userRoleFilter').value.toLowerCase();
  const status = document.getElementById('userStatusFilter').value.toLowerCase();
  document.querySelectorAll('#userTable tbody tr').forEach((r) => {
    const textMatch = r.innerText.toLowerCase().includes(q);
    const roleMatch = !role || r.cells[2].innerText.toLowerCase() === role;
    const statusMatch = !status || r.cells[4].innerText.toLowerCase() === status;
    r.style.display = textMatch && roleMatch && statusMatch ? '' : 'none';
  });
}

function createAdminUser() {
  const name = document.getElementById('newUserName').value.trim();
  const email = document.getElementById('newUserEmail').value.trim().toLowerCase();
  const role = document.getElementById('newUserRole').value;
  const area = document.getElementById('newUserArea').value;

  if (!name || !email) {
    alert('Completa nombre y correo electrónico.');
    return;
  }

  const tbody = document.querySelector('#userTable tbody');
  const tr = document.createElement('tr');
  tr.innerHTML = `<td>${name.replace(/[<>&"]/g, '')}</td><td>${email.replace(/[<>&"]/g, '')}</td><td>${role}</td><td>${area}</td><td><span class="status">Activo</span></td><td><button class="btn" onclick="toggleUserStatus(this)">Editar</button></td>`;
  tbody.appendChild(tr);

  document.getElementById('newUserName').value = '';
  document.getElementById('newUserEmail').value = '';
}

function toggleUserStatus(btn) {
  const badge = btn.closest('tr').querySelector('.status');
  const isActive = badge.textContent === 'Activo';
  badge.textContent = isActive ? 'Inactivo' : 'Activo';
  badge.classList.toggle('off', isActive);
}
