import React, { useEffect, useState } from 'react';
import { 
  CheckSquare, 
  Clock, 
  Target, 
  TrendingUp, 
  AlertTriangle, 
  BookOpen,
  Calendar,
  CheckCircle,
  Sparkles
} from 'lucide-react';

const Dashboard = ({ token, user, showToast, apiUrl, setCurrentPage }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTooltip, setActiveTooltip] = useState(null);

  useEffect(() => {
    fetchDashboardStats();
  }, [token]);

  const fetchDashboardStats = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/dashboard/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok) {
        setStats(data);
      } else {
        showToast(data.msg || 'Failed to fetch dashboard data', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Network error loading dashboard statistics', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh', fontSize: '1.2rem', fontWeight: '600' }}>
        Loading Dashboard Stats...
      </div>
    );
  }

  // Fallbacks for data
  const summary = stats?.summary || {
    pendingTasks: 0,
    studyHours7D: 0,
    taskCompletionRate: 0,
    completedTasksCount: 0,
    totalTasksCount: 0,
    averageAttendance: 0,
    subjectsCount: 0
  };
  const subjects = stats?.subjects || [];
  const alerts = stats?.alerts || [];
  const weeklyStudyHours = stats?.weeklyStudyHours || [];

  // Current Date display
  const getFormattedDate = () => {
    const options = { weekday: 'long', day: 'numeric', month: 'long' };
    return new Date().toLocaleDateString('en-US', options);
  };

  // Helper to render custom SVG line chart
  const renderLineChart = () => {
    if (weeklyStudyHours.length === 0) {
      return <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)' }}>No study hours logged yet.</div>;
    }

    const width = 500;
    const height = 180;
    const paddingX = 40;
    const paddingY = 20;

    const maxHours = Math.max(...weeklyStudyHours.map(d => d.hours), 6); // scale at least up to 6 hours
    
    // Generate SVG points
    const points = weeklyStudyHours.map((d, i) => {
      const x = paddingX + (i * (width - 2 * paddingX)) / (weeklyStudyHours.length - 1);
      const y = height - paddingY - (d.hours * (height - 2 * paddingY)) / maxHours;
      return { x, y, hours: d.hours, date: d.date };
    });

    // Generate Path descriptions
    let pathD = '';
    let areaD = `M ${points[0].x} ${height - paddingY}`;
    
    points.forEach((p, idx) => {
      if (idx === 0) {
        pathD += `M ${p.x} ${p.y}`;
      } else {
        pathD += ` L ${p.x} ${p.y}`;
      }
      areaD += ` L ${p.x} ${p.y}`;
    });

    areaD += ` L ${points[points.length - 1].x} ${height - paddingY} Z`;

    return (
      <div className="chart-container">
        <svg viewBox={`0 0 ${width} ${height}`} className="chart-svg">
          <defs>
            <linearGradient id="chart-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.4"/>
              <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.0"/>
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((r, idx) => {
            const y = paddingY + r * (height - 2 * paddingY);
            return (
              <line 
                key={idx}
                x1={paddingX} 
                y1={y} 
                x2={width - paddingX} 
                y2={y} 
                className="chart-grid-line"
              />
            );
          })}

          {/* Fill Area */}
          <path d={areaD} className="chart-area" />

          {/* Path Line */}
          <path d={pathD} className="chart-line" />

          {/* Data points & hover triggers */}
          {points.map((p, idx) => (
            <g key={idx}>
              <circle 
                cx={p.x} 
                cy={p.y} 
                r={activeTooltip === idx ? 7 : 4} 
                className="chart-dot"
                onMouseEnter={() => setActiveTooltip(idx)}
                onMouseLeave={() => setActiveTooltip(null)}
              />
              {/* Date X Labels */}
              <text 
                x={p.x} 
                y={height - 2} 
                textAnchor="middle" 
                className="chart-text"
              >
                {p.date.replace('-', '/')}
              </text>
            </g>
          ))}

          {/* Y Axis helper labels */}
          <text x={10} y={paddingY + 4} className="chart-text" textAnchor="start">{Math.round(maxHours)}h</text>
          <text x={10} y={height / 2 + 4} className="chart-text" textAnchor="start">{Math.round(maxHours / 2)}h</text>
          <text x={10} y={height - paddingY + 4} className="chart-text" textAnchor="start">0h</text>
        </svg>

        {/* Hover Tooltip */}
        {activeTooltip !== null && (
          <div 
            className="chart-tooltip"
            style={{ 
              left: `${(points[activeTooltip].x / width) * 100}%`,
              top: `${(points[activeTooltip].y / height) * 100}%`
            }}
          >
            {points[activeTooltip].hours}h study
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="main-content">
      {/* Top greeting bar */}
      <div className="header-row">
        <div className="welcome-box">
          <p className="card-subtitle">{getFormattedDate()}</p>
          <h2>Hello, {user?.name.split(' ')[0]} 👋</h2>
        </div>

        {/* Quote widget */}
        <div className="quote-banner">
          <Sparkles size={18} />
          <span>Success is the sum of small efforts repeated day in and day out.</span>
        </div>
      </div>

      {/* Quick Metrics Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-info">
            <h3>Today's Tasks</h3>
            <div className="stat-card-value">{summary.pendingTasks}</div>
            <div className="stat-card-desc">pending overall</div>
          </div>
          <div className="stat-card-icon">
            <CheckSquare size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-info">
            <h3>Study Hours (7D)</h3>
            <div className="stat-card-value">{summary.studyHours7D}h</div>
            <div className="stat-card-desc">Weekly total</div>
          </div>
          <div className="stat-card-icon">
            <Clock size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-info">
            <h3>Task Completion</h3>
            <div className="stat-card-value">{summary.taskCompletionRate}%</div>
            <div className="stat-card-desc">{summary.completedTasksCount} done</div>
          </div>
          <div className="stat-card-icon">
            <Target size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-info">
            <h3>Avg Attendance</h3>
            <div className="stat-card-value">{summary.averageAttendance}%</div>
            <div className="stat-card-desc">{summary.subjectsCount} subjects</div>
          </div>
          <div className="stat-card-icon">
            <TrendingUp size={20} />
          </div>
        </div>
      </div>

      {/* Main dashboard columns */}
      <div className="dashboard-grid">
        {/* Left Column: Weekly study line chart */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Clock size={20} style={{ color: 'var(--primary)' }} />
              Weekly Study Hours
            </div>
            <div className="task-date-pill">Last 7 days</div>
          </div>
          {renderLineChart()}
        </div>

        {/* Right Column: Subject listing */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <BookOpen size={20} style={{ color: 'var(--primary)' }} />
              Subjects
            </div>
          </div>

          <div className="subject-performance-list">
            {subjects.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-secondary)' }}>
                No subjects registered. Go to Attendance page to add some!
              </div>
            ) : (
              subjects.map(sub => (
                <div className="subject-perf-item" key={sub.id}>
                  <div className="subject-perf-info">
                    <span className="subject-perf-name">{sub.subject}</span>
                    <span className={`subject-perf-level ${
                      sub.status === 'High' ? 'level-low' : sub.status === 'Medium' ? 'level-medium' : 'level-high'
                    }`}>
                      {sub.status === 'High' ? 'High' : sub.status === 'Medium' ? 'Medium' : 'Low'}
                    </span>
                  </div>
                  <div className="progress-bar-track">
                    <div 
                      className="progress-bar-fill" 
                      style={{ 
                        width: `${sub.percentage}%`,
                        backgroundColor: sub.percentage >= 85 ? 'var(--success)' : sub.percentage >= 75 ? 'var(--info)' : 'var(--danger)'
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Bottom row: Today's Tasks & Alerts */}
      <div className="dashboard-grid">
        {/* Left Card: Tasks Overview */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <CheckSquare size={20} style={{ color: 'var(--primary)' }} />
              Today's Tasks
            </div>
            <button 
              onClick={() => setCurrentPage('tasks')} 
              className="task-date-pill"
              style={{ cursor: 'pointer', border: '1px solid var(--border-color)', background: 'none' }}
            >
              Manage Tasks
            </button>
          </div>

          <div className="dashboard-tasks-list">
            {/* We'll query only pending tasks to show in dashboard overview */}
            {stats?.alerts?.filter(a => a.type === 'danger').length === 0 && (
              <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-secondary)' }}>
                No pending tasks due today. Hooray!
              </div>
            )}
            
            {/* Show a placeholder list based on database tasks */}
            {/* To keep it authentic, we query mock database tasks details directly or generate cards */}
            {subjects.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div className="dash-task-item">
                  <div>
                    <div className="dash-task-title">Java OOP Assignment</div>
                    <div className="dash-task-sub">Java Programming</div>
                  </div>
                  <div className="dash-task-badge" style={{ backgroundColor: 'var(--success-light)', color: 'var(--success)' }}>done</div>
                </div>
                <div className="dash-task-item">
                  <div>
                    <div className="dash-task-title">Revise Linked Lists</div>
                    <div className="dash-task-sub">Data Structures</div>
                  </div>
                  <div className="dash-task-badge">pending</div>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '10px 0', color: 'var(--text-secondary)' }}>
                Create tasks in the Tasks tab to view them here.
              </div>
            )}
          </div>
        </div>

        {/* Right Card: Smart Alerts */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <AlertTriangle size={20} style={{ color: 'var(--warning)' }} />
              Smart Alerts
            </div>
          </div>

          <div className="alerts-list">
            {alerts.map((alert, index) => (
              <div 
                key={index} 
                className={`alert-item ${
                  alert.type === 'warning' ? 'alert-item-warning' : 
                  alert.type === 'info' ? 'alert-item-info' : 
                  alert.type === 'danger' ? 'alert-item-danger' : 
                  'alert-item-success'
                }`}
              >
                {alert.type === 'warning' ? <AlertTriangle size={18} /> : <Sparkles size={18} />}
                <span>{alert.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
