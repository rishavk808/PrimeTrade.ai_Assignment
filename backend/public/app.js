const API_URL = 'http://localhost:5000/api/v1';
let token = localStorage.getItem('token') || '';
let userRole = localStorage.getItem('role') || '';

if (token) showDashboard();

function showMessage(msg) { document.getElementById('msg-box').innerText = msg; }

async function handleAuth(action) {
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const role = document.getElementById('role').value;

  const res = await fetch(`${API_URL}/auth/${action}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password, role })
  });
  const data = await res.json();
  
  if (data.success && action === 'login') {
    localStorage.setItem('token', data.token);
    localStorage.setItem('role', data.role);
    localStorage.setItem('name', data.name);
    token = data.token; userRole = data.role;
    showDashboard();
  }
  showMessage(data.message || 'Action executed');
}

function showDashboard() {
  document.getElementById('auth-section').style.display = 'none';
  document.getElementById('dashboard').style.display = 'block';
  document.getElementById('user-display').innerText = `${localStorage.getItem('name')} - Role: ${userRole}`;
  fetchTasks();
}

async function fetchTasks() {
  const res = await fetch(`${API_URL}/tasks`, { headers: { 'Authorization': `Bearer ${token}` } });
  const data = await res.json();
  const list = document.getElementById('task-list');
  list.innerHTML = '';
  if(data.tasks) {
    data.tasks.forEach(t => {
      list.innerHTML += `<li>[By: ${t.user.name}] ${t.title} 
        <button onclick="deleteTask('${t._id}')" style="color:red; padding:2px 5px; margin-left:10px;">Delete (Admin Only)</button>
      </li>`;
    });
  }
}

async function createTask() {
  const title = document.getElementById('task-title').value;
  await fetch(`${API_URL}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ title })
  });
  fetchTasks();
}

async function deleteTask(id) {
  const res = await fetch(`${API_URL}/tasks/${id}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await res.json();
  showMessage(data.message || 'Status received');
  fetchTasks();
}

function logout() {
  localStorage.clear();
  window.location.reload();
}