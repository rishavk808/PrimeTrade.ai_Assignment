import React, { useState, useEffect } from 'react';
// Import a simple minimal CSS framework directly into React
import 'water.css/out/water.css'; 

export default function App() {
  const API_URL = 'http://localhost:5000/api/v1';

  // --- STATE MANAGEMENT ---
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [role, setRole] = useState(localStorage.getItem('role') || '');
  const [userName, setUserName] = useState(localStorage.getItem('name') || '');
  
  // Auth Form State
  const [isLoginView, setIsLoginView] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formRole, setFormRole] = useState('user'); // default role selector

  // Core Entity State (Tasks)
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  // Notification System State
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  // --- AUTO FETCH ON DASHBOARD LOAD ---
  useEffect(() => {
    if (token) {
      fetchTasks();
    }
  }, [token]);

  // Helper to show API response banners
  const triggerNotification = (msg, errorStatus = false) => {
    setMessage(msg);
    setIsError(errorStatus);
  };

  // --- AUTHENTICATION ACTIONS ---
  const handleAuth = async (e) => {
    e.preventDefault();
    const endpoint = isLoginView ? 'login' : 'register';
    const payload = isLoginView ? { email, password } : { name, email, password, role: formRole };

    try {
      const res = await fetch(`${API_URL}/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        triggerNotification(data.message || 'Success!', false);
        if (isLoginView) {
          // Store Auth Context locally
          localStorage.setItem('token', data.token);
          localStorage.setItem('role', data.role);
          localStorage.setItem('name', data.name);
          setToken(data.token);
          setRole(data.role);
          setUserName(data.name);
        } else {
          // Switch to login view after successful registration
          setIsLoginView(true);
        }
      } else {
        triggerNotification(data.message || 'An error occurred during authentication', true);
      }
    } catch (err) {
      triggerNotification('Cannot reach the backend server', true);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setToken('');
    setRole('');
    setUserName('');
    setTasks([]);
    triggerNotification('Logged out successfully');
  };

  // --- CRUD OPERATIONS ---
  const fetchTasks = async () => {
    try {
      const res = await fetch(`${API_URL}/tasks`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setTasks(data.tasks);
      } else {
        triggerNotification(data.message, true);
      }
    } catch (err) {
      triggerNotification('Failed to load tasks from server', true);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    try {
      const res = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ title: newTaskTitle }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setNewTaskTitle('');
        fetchTasks(); // Refresh list cleanly
        triggerNotification('Task added successfully!');
      } else {
        triggerNotification(data.message, true);
      }
    } catch (err) {
      triggerNotification('Error sending task to backend', true);
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      const res = await fetch(`${API_URL}/tasks/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await res.json();

      if (res.ok && data.success) {
        triggerNotification(data.message || 'Deleted successfully');
        fetchTasks(); // Refresh view state
      } else {
        // This catches the 403 Forbidden responses dynamically for basic users!
        triggerNotification(data.message || 'Action rejected by server', true);
      }
    } catch (err) {
      triggerNotification('Error communicating with database API', true);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '40px auto', padding: '0 20px' }}>
      <header style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1>📈 Primetrade.ai Assignment</h1>
        <p>Task Manager</p>
      </header>

      
      {message && (
        <div style={{
          padding: '12px',
          borderRadius: '6px',
          marginBottom: '20px',
          fontWeight: 'bold',
          backgroundColor: isError ? '#ffdddd' : '#ddffdd',
          color: isError ? '#b10000' : '#006600',
          border: `1px solid ${isError ? '#ffb1b1' : '#b1ffb1'}`
        }}>
          {isError ? '⚠️ Error: ' : '✅ Success: '} {message}
        </div>
      )}

      
      {!token ? (
        <section style={{ background: '#f9f9f9', padding: '25px', borderRadius: '8px' }}>
          <h2>{isLoginView ? '🔑 Member Sign-In' : '📝 Create an Account'}</h2>
          
          <form onSubmit={handleAuth}>
            {!isLoginView && (
              <label>
                Full Name:
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
              </label>
            )}

            <label>
              Email Address:
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>

            <label>
              Password:
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </label>

            {!isLoginView && (
              <label>
                Assign Access Role:
                <select value={formRole} onChange={(e) => setFormRole(e.target.value)}>
                  <option value="user">Standard User Permissions</option>
                  <option value="admin">Admin Root Control</option>
                </select>
              </label>
            )}

            <button type="submit" style={{ width: '100%', marginTop: '15px' }}>
              {isLoginView ? 'Login to Dashboard' : 'Register Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '15px' }}>
            {isLoginView ? "Don't have an account?" : "Already registered?"}{' '}
            <button 
              type="button" 
              className="button-inline" 
              onClick={() => setIsLoginView(!isLoginView)}
              style={{ background: 'none', border: 'none', color: '#0066cc', textDecoration: 'underline', cursor: 'pointer', padding: 0 }}
            >
              {isLoginView ? 'Sign up here' : 'Log in here'}
            </button>
          </p>
        </section>
      ) : (
        /* --- SECURELY WRAPPED PROTECTED DASHBOARD --- */
        <main>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f0f4f8', padding: '15px 20px', borderRadius: '8px', marginBottom: '25px' }}>
            <div>
              <h3 style={{ margin: 0 }}>Welcome back, {userName}!</h3>
              <small style={{ textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold', color: role === 'admin' ? '#d9534f' : '#5bc0de' }}>
                Role Level: {role}
              </small>
            </div>
            <button onClick={handleLogout} style={{ backgroundColor: '#d9534f', color: '#fff' }}>Secure Logout</button>
          </div>

          
          <section style={{ marginBottom: '35px' }}>
            <h3>➕ Create New Document Entity</h3>
            <form onSubmit={handleCreateTask} style={{ display: 'flex', gap: '10px' }}>
              <input 
                type="text" 
                placeholder="Enter task item details..." 
                value={newTaskTitle} 
                onChange={(e) => setNewTaskTitle(e.target.value)} 
                style={{ flex: 1 }}
              />
              <button type="submit">Deploy Task</button>
            </form>
          </section>

          
          <section>
            <h3>📋 Active Data Streams {role === 'admin' && <span style={{fontSize: '12px', color: '#888'}}>(Showing master records across all system users)</span>}</h3>
            {tasks.length === 0 ? (
              <p style={{ fontStyle: 'italic', color: '#777' }}>No current instances recorded in database.</p>
            ) : (
              <ul style={{ paddingLeft: 0, listStyle: 'none' }}>
                {tasks.map((task) => (
                  <li 
                    key={task._id} 
                    style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center', 
                      padding: '12px 15px', 
                      borderBottom: '1px solid #eee',
                      background: '#fff',
                      marginBottom: '8px',
                      borderRadius: '4px',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                    }}
                  >
                    <span>
                      <strong>{task.title}</strong> 
                      <br />
                      <small style={{ color: '#888' }}>Assigned Owner ID: {task.user?.name || task.user || 'Unknown'}</small>
                    </span>
                    <button 
                      onClick={() => handleDeleteTask(task._id)}
                      style={{ padding: '4px 10px', backgroundColor: '#f44336', fontSize: '12px' }}
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </main>
      )}
    </div>
  );
}