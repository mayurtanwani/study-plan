import React from 'react';
import { 
  GraduationCap, 
  LayoutDashboard, 
  CheckSquare, 
  BarChart3, 
  CalendarCheck, 
  User, 
  LogOut, 
  Sun, 
  Moon 
} from 'lucide-react';

const Sidebar = ({ currentPage, setCurrentPage, user, handleLogout, darkMode, toggleDarkMode }) => {
  // Navigation tabs config
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'progress', label: 'Progress', icon: BarChart3 },
    { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
    { id: 'profile', label: 'Profile', icon: User }
  ];

  // Helper to get initials
  const getInitials = (name) => {
    if (!name) return 'S';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  // Helper for user avatar style classes
  const getAvatarColorClass = (avatar) => {
    switch (avatar) {
      case 'avatar1': return 'avatar-option-1';
      case 'avatar2': return 'avatar-option-2';
      case 'avatar3': return 'avatar-option-3';
      case 'avatar4': return 'avatar-option-4';
      default: return '';
    }
  };

  return (
    <aside className="sidebar">
      <div>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="user-avatar-circle" style={{ background: 'var(--primary-gradient)' }}>
            <GraduationCap size={22} />
          </div>
          <div className="sidebar-logo-text">
            <h1>StudyPlan AI</h1>
            <span>Productivity Tracker</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
                style={{ border: 'none', background: 'none', width: '100%', textAlign: 'left' }}
              >
                <Icon size={20} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer controls */}
      <div className="sidebar-footer">
        {/* User Card */}
        {user && (
          <div className="sidebar-user">
            <div className="user-avatar-circle">
              {getInitials(user.name)}
            </div>
            <div className="user-info">
              <span className="user-name">{user.name}</span>
              <span className="user-role">Student</span>
            </div>
          </div>
        )}

        {/* Theme and Logout Controls */}
        <div className="sidebar-actions">
          <button 
            onClick={toggleDarkMode} 
            className="theme-toggle-btn"
            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          
          <button 
            onClick={handleLogout} 
            className="logout-btn"
            title="Log Out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
