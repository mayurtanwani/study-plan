import React, { useState } from 'react';
import { User, Mail, Shield, Award, Clock, Save } from 'lucide-react';

const Profile = ({ token, user, setUser, showToast, apiUrl }) => {
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatar, setAvatar] = useState(user?.avatar || 'avatar1');
  const [studyGoal, setStudyGoal] = useState(user?.studyGoal || 3);
  const [targetAttendance, setTargetAttendance] = useState(user?.targetAttendance || 75);
  const [loading, setLoading] = useState(false);

  const avatars = ['avatar1', 'avatar2', 'avatar3', 'avatar4'];

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    
    if (password && password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    setLoading(true);

    const updateData = {
      name,
      email,
      avatar,
      studyGoal: Number(studyGoal),
      targetAttendance: Number(targetAttendance)
    };

    if (password) {
      updateData.password = password;
    }

    try {
      const response = await fetch(`${apiUrl}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updateData)
      });

      const data = await response.json();

      if (response.ok) {
        // Update user state and local storage
        setUser(data);
        localStorage.setItem('user', JSON.stringify(data));
        setPassword('');
        setConfirmPassword('');
        showToast('Profile updated successfully!', 'success');
      } else {
        showToast(data.msg || 'Failed to update profile', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Server error updating profile info', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-content">
      {/* Title */}
      <div className="welcome-box">
        <h2>User Profile</h2>
        <p>Manage your personal account settings and academic goals.</p>
      </div>

      <div className="profile-layout">
        {/* Left Side: Avatar and Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="card" style={{ alignItems: 'center', textAlign: 'center', padding: '40px 24px' }}>
            <div 
              className="user-avatar-circle" 
              style={{ 
                width: '90px', 
                height: '90px', 
                fontSize: '2.2rem', 
                marginBottom: '16px',
                background: 'var(--primary-gradient)'
              }}
            >
              {getInitials(name)}
            </div>
            
            <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--text-primary)' }}>{name}</h3>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{email}</span>

            {/* Quick Metrics display */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', width: '100%', marginTop: '30px', borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Daily Study Goal</div>
                <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--primary)', marginTop: '4px' }}>{studyGoal} hours</div>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Attendance Target</div>
                <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--success)', marginTop: '4px' }}>{targetAttendance}%</div>
              </div>
            </div>
          </div>

          {/* Avatar Selector */}
          <div className="card">
            <h4 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-primary)' }}>Select Profile Accent</h4>
            <div className="avatar-selector">
              {avatars.map((av, index) => (
                <div
                  key={index}
                  onClick={() => setAvatar(av)}
                  className={`avatar-option ${avatar === av ? 'selected' : ''}`}
                >
                  {getInitials(name)}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Configuration Forms */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <User size={20} style={{ color: 'var(--primary)' }} />
              Profile Details
            </h3>
          </div>

          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="form-group">
              <label htmlFor="profile-name">Full Name</label>
              <input 
                type="text" 
                id="profile-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="profile-email">Email Address</label>
              <input 
                type="email" 
                id="profile-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-input"
                required
              />
            </div>

            {/* Academic Goals row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label htmlFor="profile-goal">Daily Study Goal (Hours)</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="number" 
                    id="profile-goal"
                    value={studyGoal}
                    onChange={(e) => setStudyGoal(e.target.value)}
                    min="1"
                    max="24"
                    className="form-input"
                    required
                  />
                  <Clock size={16} style={{ position: 'absolute', right: '16px', top: '16px', color: 'var(--text-secondary)' }} />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="profile-attendance">Target Attendance (%)</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="number" 
                    id="profile-attendance"
                    value={targetAttendance}
                    onChange={(e) => setTargetAttendance(e.target.value)}
                    min="50"
                    max="100"
                    className="form-input"
                    required
                  />
                  <Award size={16} style={{ position: 'absolute', right: '16px', top: '16px', color: 'var(--text-secondary)' }} />
                </div>
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '10px 0' }} />

            {/* Password edit block */}
            <h4 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-primary)' }}>Change Password</h4>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label htmlFor="profile-password">New Password</label>
                <input 
                  type="password" 
                  id="profile-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Leave blank to keep current"
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="profile-confirm-password">Confirm Password</label>
                <input 
                  type="password" 
                  id="profile-confirm-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Leave blank to keep current"
                  className="form-input"
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ marginTop: '20px', alignSelf: 'flex-end', width: 'auto', padding: '14px 28px' }}
              disabled={loading}
            >
              <Save size={18} />
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
