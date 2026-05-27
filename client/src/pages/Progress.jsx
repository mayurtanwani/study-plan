import React, { useEffect, useState } from 'react';
import { Clock, CheckSquare, Award, AlertTriangle, HelpCircle } from 'lucide-react';

const Progress = ({ token, user, showToast, apiUrl }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProgressStats();
  }, [token]);

  const fetchProgressStats = async () => {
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
        showToast(data.msg || 'Failed to load progress metrics', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Network error loading progress details', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh', fontSize: '1.2rem', fontWeight: '600' }}>
        Loading Academic Progress...
      </div>
    );
  }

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
  const weeklyStudyHours = stats?.weeklyStudyHours || [];

  // Calculate Done vs Pending count for Bar Chart
  const doneTasks = summary.completedTasksCount;
  const pendingTasks = summary.totalTasksCount - doneTasks;
  const maxTaskCount = Math.max(doneTasks, pendingTasks, 3); // minimum scale height is 3

  // Custom SVG line chart renderer
  const renderLineChart = () => {
    if (weeklyStudyHours.length === 0) return <div style={{ textAlign: 'center', padding: '40px 0' }}>No study logs.</div>;

    const width = 500;
    const height = 180;
    const paddingX = 40;
    const paddingY = 20;
    const maxHours = Math.max(...weeklyStudyHours.map(d => d.hours), 6);

    const points = weeklyStudyHours.map((d, i) => {
      const x = paddingX + (i * (width - 2 * paddingX)) / (weeklyStudyHours.length - 1);
      const y = height - paddingY - (d.hours * (height - 2 * paddingY)) / maxHours;
      return { x, y, hours: d.hours, date: d.date };
    });

    let pathD = '';
    let areaD = `M ${points[0].x} ${height - paddingY}`;
    points.forEach((p, idx) => {
      if (idx === 0) pathD += `M ${p.x} ${p.y}`;
      else pathD += ` L ${p.x} ${p.y}`;
      areaD += ` L ${p.x} ${p.y}`;
    });
    areaD += ` L ${points[points.length - 1].x} ${height - paddingY} Z`;

    return (
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: '100%', overflow: 'visible' }}>
        <defs>
          <linearGradient id="prog-chart-gradient" x1="0" y1="0" x2="0" y2="1">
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

        <path d={areaD} fill="url(#prog-chart-gradient)" />
        <path d={pathD} className="chart-line" />

        {points.map((p, idx) => (
          <g key={idx}>
            <circle cx={p.x} cy={p.y} r={4} className="chart-dot" />
            <text x={p.x} y={height - 2} textAnchor="middle" className="chart-text">
              {p.date.replace('-', '/')}
            </text>
          </g>
        ))}

        <text x={10} y={paddingY + 4} className="chart-text" textAnchor="start">{Math.round(maxHours)}h</text>
        <text x={10} y={height - paddingY + 4} className="chart-text" textAnchor="start">0h</text>
      </svg>
    );
  };

  // Custom SVG Radar Chart (Diamond 4-axis Grid)
  const renderRadarChart = () => {
    // We expect at least some subjects, let's map them to 4 keys
    const subjectsToMap = subjects.slice(0, 4);
    if (subjectsToMap.length === 0) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)' }}>
          <HelpCircle size={28} />
          <span>Add subjects in the Attendance tab to populate this performance radar.</span>
        </div>
      );
    }

    const cx = 200;
    const cy = 130;
    const maxR = 90;
    const width = 400;
    const height = 260;

    // Define coordinates for 4 radial directions: North, East, South, West
    // We will align:
    // Index 0 (North): Subject 1
    // Index 1 (East): Subject 2
    // Index 2 (South): Subject 3
    // Index 3 (West): Subject 4
    
    // Percentages scaled to maxR
    const values = subjectsToMap.map(s => (s.percentage / 100) * maxR);
    
    // Grid Diamond coordinates at 25%, 50%, 75%, 100%
    const gridLevels = [0.25, 0.5, 0.75, 1].map(scale => {
      const r = scale * maxR;
      return `M ${cx} ${cy - r} L ${cx + r} ${cy} L ${cx} ${cy + r} L ${cx - r} ${cy} Z`;
    });

    // Plotting the data polygon
    // Coordinate math: North: (cx, cy-val[0]), East: (cx+val[1], cy), South: (cx, cy+val[2]), West: (cx-val[3], cy)
    let polyD = '';
    if (values.length > 0) {
      const v0 = values[0] || 0;
      const v1 = values[1] || 0;
      const v2 = values[2] || 0;
      const v3 = values[3] || 0;
      polyD = `M ${cx} ${cy - v0} L ${cx + v1} ${cy} L ${cx} ${cy + v2} L ${cx - v3} ${cy} Z`;
    }

    return (
      <div className="radar-chart-container" style={{ width: '100%', height: '260px' }}>
        <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: '100%', overflow: 'visible' }}>
          {/* Radial Grid lines (Diamond grids) */}
          {gridLevels.map((path, idx) => (
            <path 
              key={idx} 
              d={path} 
              fill="none" 
              stroke="var(--border-color)" 
              strokeWidth={1} 
              strokeDasharray="3,3"
            />
          ))}

          {/* Grid Axes Lines */}
          <line x1={cx} y1={cy - maxR} x2={cx} y2={cy + maxR} stroke="var(--border-color)" strokeWidth={1} />
          <line x1={cx - maxR} y1={cy} x2={cx + maxR} y2={cy} stroke="var(--border-color)" strokeWidth={1} />

          {/* Radial grids text helpers */}
          <text x={cx + 5} y={cy - maxR * 0.75 + 4} style={{ fontSize: '9px', fill: 'var(--text-secondary)', fontWeight: 'bold' }}>75%</text>
          <text x={cx + 5} y={cy - maxR * 0.5 + 4} style={{ fontSize: '9px', fill: 'var(--text-secondary)', fontWeight: 'bold' }}>50%</text>

          {/* Performance Polygon */}
          {polyD && (
            <path 
              d={polyD} 
              fill="rgba(93, 80, 230, 0.25)" 
              stroke="var(--primary)" 
              strokeWidth={2}
            />
          )}

          {/* Data Points on the polygon */}
          {subjectsToMap[0] && <circle cx={cx} cy={cy - (values[0] || 0)} r={4} fill="var(--primary)" />}
          {subjectsToMap[1] && <circle cx={cx + (values[1] || 0)} cy={cy} r={4} fill="var(--primary)" />}
          {subjectsToMap[2] && <circle cx={cx} cy={cy + (values[2] || 0)} r={4} fill="var(--primary)" />}
          {subjectsToMap[3] && <circle cx={cx - (values[3] || 0)} cy={cy} r={4} fill="var(--primary)" />}

          {/* Axis Labels */}
          {subjectsToMap[0] && (
            <text x={cx} y={cy - maxR - 12} textAnchor="middle" className="chart-text" style={{ fontWeight: '700', fill: 'var(--text-primary)' }}>
              {subjectsToMap[0].subject} ({subjectsToMap[0].percentage}%)
            </text>
          )}
          {subjectsToMap[1] && (
            <text x={cx + maxR + 8} y={cy + 4} textAnchor="start" className="chart-text" style={{ fontWeight: '700', fill: 'var(--text-primary)' }}>
              {subjectsToMap[1].subject} ({subjectsToMap[1].percentage}%)
            </text>
          )}
          {subjectsToMap[2] && (
            <text x={cx} y={cy + maxR + 16} textAnchor="middle" className="chart-text" style={{ fontWeight: '700', fill: 'var(--text-primary)' }}>
              {subjectsToMap[2].subject} ({subjectsToMap[2].percentage}%)
            </text>
          )}
          {subjectsToMap[3] && (
            <text x={cx - maxR - 8} y={cy + 4} textAnchor="end" className="chart-text" style={{ fontWeight: '700', fill: 'var(--text-primary)' }}>
              {subjectsToMap[3].subject} ({subjectsToMap[3].percentage}%)
            </text>
          )}
        </svg>
      </div>
    );
  };

  return (
    <div className="main-content">
      {/* Title */}
      <div className="welcome-box">
        <h2>Progress Report</h2>
        <p>Insights on your study habits and academic performance.</p>
      </div>

      {/* Stats Cards Row */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-info">
            <h3>Total Study (7D)</h3>
            <div className="stat-card-value">{summary.studyHours7D}h</div>
            <div className="stat-card-desc" style={{ display: 'inline-block' }}>
              <span className="task-subject-pill" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 'bold' }}>Consistent</span>
            </div>
          </div>
          <div className="stat-card-icon">
            <Clock size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-info">
            <h3>Completed Tasks</h3>
            <div className="stat-card-value">{summary.completedTasksCount}/{summary.totalTasksCount}</div>
            <div className="stat-card-desc">{summary.taskCompletionRate}% done</div>
          </div>
          <div className="stat-card-icon">
            <CheckSquare size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-info">
            <h3>Avg Internal Marks</h3>
            <div className="stat-card-value">82%</div>
            <div className="stat-card-desc" style={{ display: 'inline-block' }}>
              <span className="task-subject-pill" style={{ backgroundColor: 'var(--info-light)', color: 'var(--info)', fontWeight: 'bold' }}>4 subjects</span>
            </div>
          </div>
          <div className="stat-card-icon">
            <Award size={20} />
          </div>
        </div>
      </div>

      {/* Main Charts block */}
      <div className="dashboard-grid">
        {/* Left chart: Line Chart */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Clock size={20} style={{ color: 'var(--primary)' }} />
              Weekly Study Hours
            </div>
            <div className="task-date-pill">Study Time Details</div>
          </div>
          <div style={{ height: '220px' }}>
            {renderLineChart()}
          </div>
        </div>

        {/* Right chart: Done vs Pending bar chart */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <CheckSquare size={20} style={{ color: 'var(--primary)' }} />
              Task Completion
            </div>
          </div>

          <div className="bar-chart-container">
            {/* Done Bar */}
            <div className="bar-column">
              <div className="bar-value">{doneTasks}</div>
              <div className="bar-track">
                <div 
                  className="bar-fill" 
                  style={{ 
                    height: `${(doneTasks / maxTaskCount) * 160}px`,
                    background: 'var(--primary-gradient)'
                  }}
                />
              </div>
              <div className="bar-label">Done</div>
            </div>

            {/* Pending Bar */}
            <div className="bar-column">
              <div className="bar-value">{pendingTasks}</div>
              <div className="bar-track">
                <div 
                  className="bar-fill" 
                  style={{ 
                    height: `${(pendingTasks / maxTaskCount) * 160}px`,
                    background: 'linear-gradient(135deg, #A78BFA 0%, #C084FC 100%)'
                  }}
                />
              </div>
              <div className="bar-label">Pending</div>
            </div>
          </div>
        </div>
      </div>

      {/* Radar Chart section */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <Award size={20} style={{ color: 'var(--primary)' }} />
            Subject Performance Radar
          </div>
          <div className="task-date-pill">Attendance Percentage Analysis</div>
        </div>
        
        {renderRadarChart()}
      </div>
    </div>
  );
};

export default Progress;
