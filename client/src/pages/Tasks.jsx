import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Calendar, BookOpen, AlertCircle } from 'lucide-react';

const Tasks = ({ token, showToast, apiUrl }) => {
  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [deadline, setDeadline] = useState('');
  const [activeTab, setActiveTab] = useState('pending'); // 'pending' or 'completed'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasksAndSubjects();
  }, [token]);

  const fetchTasksAndSubjects = async () => {
    setLoading(true);
    try {
      // Fetch tasks
      const tasksRes = await fetch(`${apiUrl}/api/tasks`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const tasksData = await tasksRes.json();
      
      // Fetch attendance to get subject names for the dropdown
      const attendRes = await fetch(`${apiUrl}/api/attendance`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const attendData = await attendRes.json();

      if (tasksRes.ok) setTasks(tasksData);
      if (attendRes.ok) setSubjects(attendData);
    } catch (err) {
      console.error(err);
      showToast('Error connecting to the tasks database', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!title || !subject || !deadline) {
      showToast('Please fill out all fields to add a task', 'error');
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/api/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, subject, deadline })
      });
      const data = await response.json();

      if (response.ok) {
        setTasks([data, ...tasks]);
        setTitle('');
        setSubject('');
        setDeadline('');
        showToast('Task added successfully!', 'success');
        
        // Refresh subjects list if it's a new subject
        if (!subjects.some(sub => sub.subject.toLowerCase() === subject.toLowerCase())) {
          fetchTasksAndSubjects();
        }
      } else {
        showToast(data.msg || 'Failed to add task', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Server error adding task', 'error');
    }
  };

  const handleToggleComplete = async (taskId, currentStatus) => {
    try {
      const response = await fetch(`${apiUrl}/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ completed: !currentStatus })
      });
      const data = await response.json();

      if (response.ok) {
        setTasks(tasks.map(t => t._id === taskId ? data : t));
        showToast(currentStatus ? 'Task marked as pending' : 'Task completed! Keep it up!', 'success');
      } else {
        showToast(data.msg || 'Failed to update task', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Server error updating task', 'error');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      const response = await fetch(`${apiUrl}/api/tasks/${taskId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (response.ok) {
        setTasks(tasks.filter(t => t._id !== taskId));
        showToast('Task deleted successfully', 'success');
      } else {
        showToast(data.msg || 'Failed to delete task', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Server error deleting task', 'error');
    }
  };

  // Filter tasks based on activeTab
  const filteredTasks = tasks.filter(task => {
    return activeTab === 'completed' ? task.completed : !task.completed;
  });

  const pendingCount = tasks.filter(t => !t.completed).length;
  const completedCount = tasks.filter(t => t.completed).length;

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: '2-digit', day: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-CA', options); // YYYY-MM-DD
  };

  return (
    <div className="main-content">
      {/* Title */}
      <div className="welcome-box">
        <h2>Task Manager</h2>
        <p>Track assignments, deadlines, and study tasks.</p>
      </div>

      {/* Add Task Form Card */}
      <div className="card task-form-card">
        <form onSubmit={handleAddTask} className="task-form-row">
          <div className="task-form-col">
            <label htmlFor="task-title">Task</label>
            <input 
              type="text" 
              id="task-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Revise Linked Lists"
              className="form-input"
              required
            />
          </div>

          <div className="task-form-col">
            <label htmlFor="task-subject">Subject</label>
            {/* Subject can be custom typed or selected from current subjects */}
            <input
              type="text"
              id="task-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Data Structures"
              className="form-input"
              list="subjects-datalist"
              required
            />
            <datalist id="subjects-datalist">
              {subjects.map((sub, i) => (
                <option key={i} value={sub.subject} />
              ))}
            </datalist>
          </div>

          <div className="task-form-col">
            <label htmlFor="task-deadline">Deadline</label>
            <input 
              type="date" 
              id="task-deadline"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="form-input"
              required
            />
          </div>

          <div style={{ flex: '0.4' }}>
            <button type="submit" className="btn btn-primary" style={{ height: '50px' }}>
              <Plus size={18} />
              Add Task
            </button>
          </div>
        </form>
      </div>

      {/* Tab Headers */}
      <div className="task-tab-headers">
        <button 
          onClick={() => setActiveTab('pending')} 
          className={`task-tab ${activeTab === 'pending' ? 'active' : ''}`}
        >
          Pending ({pendingCount})
        </button>
        <button 
          onClick={() => setActiveTab('completed')} 
          className={`task-tab ${activeTab === 'completed' ? 'active' : ''}`}
        >
          Completed ({completedCount})
        </button>
      </div>

      {/* Task List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', fontWeight: '500' }}>Loading Tasks...</div>
      ) : (
        <div className="tasks-list-container">
          {filteredTasks.length === 0 ? (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '50px 30px', color: 'var(--text-secondary)' }}>
              <AlertCircle size={32} style={{ marginBottom: '12px' }} />
              <span>No {activeTab} tasks found! Create one above or check the other tab.</span>
            </div>
          ) : (
            filteredTasks.map(task => (
              <div 
                className={`task-row-item ${task.completed ? 'completed' : ''}`} 
                key={task._id}
              >
                <div className="task-row-left">
                  {/* Custom Checkbox */}
                  <label className="custom-checkbox-wrapper">
                    <input 
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => handleToggleComplete(task._id, task.completed)}
                      className="custom-checkbox-input"
                    />
                    <span className="custom-checkmark"></span>
                  </label>

                  <div className="task-row-details">
                    <span className="task-row-title">{task.title}</span>
                    <div className="task-row-meta">
                      <span className="task-subject-pill">
                        <BookOpen size={10} style={{ marginRight: '4px', display: 'inline-block', verticalAlign: 'middle' }} />
                        {task.subject}
                      </span>
                      <span className="task-date-pill">
                        <Calendar size={10} style={{ marginRight: '4px', display: 'inline-block', verticalAlign: 'middle' }} />
                        {formatDate(task.deadline)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="task-row-actions">
                  <button 
                    onClick={() => handleDeleteTask(task._id)}
                    className="action-icon-btn"
                    title="Delete Task"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Tasks;
