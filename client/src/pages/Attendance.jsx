import React, { useState, useEffect } from 'react';
import { Plus, Trash2, AlertTriangle, CheckCircle, ChevronUp, ChevronDown } from 'lucide-react';

const Attendance = ({ token, user, showToast, apiUrl }) => {
  const [subjects, setSubjects] = useState([]);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [loading, setLoading] = useState(true);

  // Target threshold (default to 75% or pull from user profile)
  const targetThreshold = user?.targetAttendance || 75;

  useEffect(() => {
    fetchAttendance();
  }, [token]);

  const fetchAttendance = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/attendance`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        setSubjects(data);
      } else {
        showToast(data.msg || 'Failed to fetch attendance data', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Network error loading attendance', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubject = async (e) => {
    e.preventDefault();
    if (!newSubjectName.trim()) {
      showToast('Please type a subject name', 'error');
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/api/attendance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          subject: newSubjectName.trim(),
          attended: 0,
          total: 0
        })
      });
      const data = await response.json();

      if (response.ok) {
        setSubjects([...subjects, data]);
        setNewSubjectName('');
        showToast(`Subject "${data.subject}" added!`, 'success');
      } else {
        showToast(data.msg || 'Subject already exists', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Server error adding subject', 'error');
    }
  };

  const handleUpdateCounts = async (subjectId, newAttended, newTotal) => {
    // Basic validations
    if (newAttended < 0 || newTotal < 0) return;
    if (newAttended > newTotal) {
      showToast('Attended classes cannot exceed total classes', 'warning');
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/api/attendance/${subjectId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          attended: newAttended,
          total: newTotal
        })
      });
      const data = await response.json();

      if (response.ok) {
        setSubjects(subjects.map(s => s._id === subjectId ? data : s));
      } else {
        showToast(data.msg || 'Failed to update counts', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Server error updating attendance counts', 'error');
    }
  };

  const handleDeleteSubject = async (subjectId) => {
    if (!window.confirm('Delete this subject and all its attendance history?')) return;

    try {
      const response = await fetch(`${apiUrl}/api/attendance/${subjectId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (response.ok) {
        setSubjects(subjects.filter(s => s._id !== subjectId));
        showToast('Subject removed', 'success');
      } else {
        showToast(data.msg || 'Failed to delete subject', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Server error deleting subject', 'error');
    }
  };

  // Calculations for overall stats
  const calculateOverallAttendance = () => {
    const activeSubjects = subjects.filter(s => s.total > 0);
    if (activeSubjects.length === 0) return 0;
    
    const totalPercentageSum = activeSubjects.reduce((sum, s) => {
      return sum + (s.attended / s.total) * 100;
    }, 0);
    
    return Math.round(totalPercentageSum / activeSubjects.length);
  };

  const overallAttendance = calculateOverallAttendance();
  const overallHealthy = overallAttendance >= targetThreshold;

  return (
    <div className="main-content">
      {/* Header Info */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
        <div className="welcome-box">
          <h2>Attendance Tracker</h2>
          <p>Stay above {targetThreshold}% to be exam-eligible.</p>
        </div>

        {/* Overall tracker card */}
        <div className="overall-attendance-card" style={{ minWidth: '220px' }}>
          <div>
            <div className="stat-card-info" style={{ textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-secondary)' }}>Overall Attendance</div>
            <div className="overall-attendance-score" style={{ color: overallHealthy ? 'var(--success)' : 'var(--danger)' }}>
              {overallAttendance}%
            </div>
          </div>
          <div className="stat-card-icon" style={{ backgroundColor: overallHealthy ? 'var(--success-light)' : 'var(--danger-light)', color: overallHealthy ? 'var(--success)' : 'var(--danger)', width: '50px', height: '50px' }}>
            {overallHealthy ? <CheckCircle size={22} /> : <AlertTriangle size={22} />}
          </div>
        </div>
      </div>

      {/* Add Subject Card */}
      <div className="card task-form-card">
        <form onSubmit={handleAddSubject} className="task-form-row">
          <div className="task-form-col" style={{ flex: '2' }}>
            <label htmlFor="subject-name">Add subject</label>
            <input 
              type="text" 
              id="subject-name"
              value={newSubjectName}
              onChange={(e) => setNewSubjectName(e.target.value)}
              placeholder="e.g. Operating Systems"
              className="form-input"
              required
            />
          </div>
          <div style={{ flex: '0.5' }}>
            <button type="submit" className="btn btn-primary" style={{ height: '50px' }}>
              <Plus size={18} />
              Add
            </button>
          </div>
        </form>
      </div>

      {/* Subjects Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', fontWeight: '500' }}>Loading Attendance Records...</div>
      ) : (
        <div className="attendance-grid">
          {subjects.length === 0 ? (
            <div className="card" style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '50px 30px', color: 'var(--text-secondary)' }}>
              <AlertTriangle size={32} style={{ marginBottom: '12px' }} />
              <span>No subjects added yet. Create your first subject above!</span>
            </div>
          ) : (
            subjects.map(sub => {
              const percentage = sub.total > 0 ? Math.round((sub.attended / sub.total) * 100) : 0;
              const isHealthy = percentage >= targetThreshold || sub.total === 0;

              return (
                <div className="attendance-card" key={sub._id}>
                  {/* Card Header */}
                  <div className="attendance-card-header">
                    <div>
                      <h3 className="attendance-card-title">{sub.subject}</h3>
                      <div className="attendance-card-stats">
                        {sub.attended} of {sub.total} classes
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span className={`attendance-pill-status ${
                        isHealthy ? 'status-on-track' : 'status-below-required'
                      }`}>
                        {isHealthy ? 'On track' : 'Below required'}
                      </span>
                      
                      <button 
                        onClick={() => handleDeleteSubject(sub._id)}
                        className="action-icon-btn"
                        title="Delete Subject"
                        style={{ border: 'none', background: 'none', padding: '4px' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Percentage Value */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '-4px' }}>
                    <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                      {percentage}%
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="progress-bar-track" style={{ height: '6px' }}>
                    <div 
                      className="progress-bar-fill" 
                      style={{ 
                        width: `${percentage}%`,
                        backgroundColor: isHealthy ? 'var(--primary)' : 'var(--danger)'
                      }}
                    />
                  </div>

                  {/* Dynamic Adjusters Control Row */}
                  <div className="attendance-controls">
                    {/* Attended Adjustment */}
                    <div className="counter-control">
                      <span className="counter-label">Attended</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button 
                          onClick={() => handleUpdateCounts(sub._id, sub.attended - 1, sub.total)}
                          className="counter-btn"
                          disabled={sub.attended <= 0}
                        >
                          -
                        </button>
                        <span className="counter-value">{sub.attended}</span>
                        <button 
                          // Incrementing attended also increments total classes
                          onClick={() => handleUpdateCounts(sub._id, sub.attended + 1, sub.total + 1)}
                          className="counter-btn"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Total Adjustment */}
                    <div className="counter-control">
                      <span className="counter-label">Total</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button 
                          onClick={() => handleUpdateCounts(sub._id, sub.attended, sub.total - 1)}
                          className="counter-btn"
                          disabled={sub.total <= sub.attended}
                        >
                          -
                        </button>
                        <span className="counter-value">{sub.total}</span>
                        <button 
                          onClick={() => handleUpdateCounts(sub._id, sub.attended, sub.total + 1)}
                          className="counter-btn"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default Attendance;
