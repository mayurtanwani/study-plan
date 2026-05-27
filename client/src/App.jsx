import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Attendance from './pages/Attendance';
import Progress from './pages/Progress';
import Profile from './pages/Profile';
import { AlertCircle, CheckCircle } from 'lucide-react';

const API_URL = 'http://localhost:5000';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [toast, setToast] = useState(null);

  // Manage Dark Mode HTML class toggles
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Sync user profile from database on load if logged in
  useEffect(() => {
    if (token) {
      fetchUserProfile();
    }
  }, [token]);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch(`${API_URL}/api/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok) {
        setUser(data);
        localStorage.setItem('user', JSON.stringify(data));
      } else if (response.status === 401) {
        // Token expired/invalid
        handleLogout();
        showToast('Session expired. Please log in again.', 'error');
      }
    } catch (err) {
      console.error('Error syncing profile:', err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setCurrentPage('dashboard');
    showToast('Logged out successfully', 'success');
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  // Render correct page view
  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return (
          <Dashboard 
            token={token} 
            user={user} 
            showToast={showToast} 
            apiUrl={API_URL} 
            setCurrentPage={setCurrentPage}
          />
        );
      case 'tasks':
        return (
          <Tasks 
            token={token} 
            showToast={showToast} 
            apiUrl={API_URL} 
          />
        );
      case 'attendance':
        return (
          <Attendance 
            token={token} 
            user={user} 
            showToast={showToast} 
            apiUrl={API_URL} 
          />
        );
      case 'progress':
        return (
          <Progress 
            token={token} 
            user={user} 
            showToast={showToast} 
            apiUrl={API_URL} 
          />
        );
      case 'profile':
        return (
          <Profile 
            token={token} 
            user={user} 
            setUser={setUser} 
            showToast={showToast} 
            apiUrl={API_URL} 
          />
        );
      default:
        return (
          <Dashboard 
            token={token} 
            user={user} 
            showToast={showToast} 
            apiUrl={API_URL} 
            setCurrentPage={setCurrentPage}
          />
        );
    }
  };

  // Check if authenticated
  if (!token) {
    return (
      <div className={darkMode ? 'dark' : ''} style={{ minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
        <Auth 
          setToken={setToken} 
          setUser={setUser} 
          showToast={showToast} 
          apiUrl={API_URL} 
        />
        {toast && (
          <div className={`toast-notification ${toast.type === 'success' ? 'toast-success' : 'toast-error'}`}>
            {toast.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
            <span>{toast.message}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`app-container ${darkMode ? 'dark' : ''}`}>
      {/* Sidebar navigation */}
      <Sidebar 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage} 
        user={user} 
        handleLogout={handleLogout}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
      />

      {/* Pages Container */}
      {renderPage()}

      {/* Toast popup notifications */}
      {toast && (
        <div className={`toast-notification ${toast.type === 'success' ? 'toast-success' : 'toast-error'}`}>
          {toast.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default App;
