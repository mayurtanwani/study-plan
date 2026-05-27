import React, { useState } from 'react';
import { 
  GraduationCap, 
  BookOpen, 
  CheckSquare, 
  CalendarCheck, 
  BarChart3 
} from 'lucide-react';

const Auth = ({ setToken, setUser, showToast, apiUrl }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Normal login/signup form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password || (!isLogin && !name)) {
      showToast('Please fill in all fields', 'error');
      return;
    }

    setLoading(true);
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const body = isLogin ? { email, password } : { name, email, password };

    try {
      const response = await fetch(`${apiUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.msg || 'Authentication failed');
      }

      // Save token and user details
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      showToast(isLogin ? `Welcome back, ${data.user.name}!` : 'Account created successfully!', 'success');
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Demo Login functionality
  const handleDemoLogin = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${apiUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: 'you@college.edu',
          password: 'password123'
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.msg || 'Demo login failed');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      showToast(`Welcome, Demo Student!`, 'success');
    } catch (error) {
      showToast('Demo account is being prepared. Please try again in 5 seconds.', 'error');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      {/* Left side: Premium branding */}
      <div className="auth-sidebar">
        <div className="auth-logo">
          <GraduationCap size={32} />
          <span>StudyPlan AI</span>
        </div>
        
        <h2 className="auth-headline">
          Plan smarter.<br />Study deeper.<br />Achieve more.
        </h2>
        
        <p className="auth-tagline">
          An AI-powered study planner that builds your timetable, tracks attendance, and keeps you motivated every single day.
        </p>

        <div className="auth-features-grid">
          <div className="auth-feature-tag">
            <BookOpen size={16} /> Smart timetable
          </div>
          <div className="auth-feature-tag">
            <CheckSquare size={16} /> Task manager
          </div>
          <div className="auth-feature-tag">
            <CalendarCheck size={16} /> Attendance tracker
          </div>
          <div className="auth-feature-tag">
            <BarChart3 size={16} /> Progress analytics
          </div>
        </div>
      </div>

      {/* Right side: Credentials Form */}
      <div className="auth-form-container">
        <div className="auth-form-card">
          <h2>{isLogin ? 'Welcome back' : 'Create an account'}</h2>
          <p>{isLogin ? 'Login to continue your study journey.' : 'Get started with your smart timetable planner.'}</p>
          
          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input 
                  type="text" 
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="form-input"
                  required
                />
              </div>
            )}
            
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input 
                type="email" 
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input 
                type="password" 
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="********"
                className="form-input"
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '30px' }} disabled={loading}>
              {loading ? 'Processing...' : isLogin ? 'Login' : 'Sign Up'}
            </button>
          </form>

          {isLogin && (
            <>
              <div className="auth-divider">or</div>
              <button 
                type="button" 
                onClick={handleDemoLogin} 
                className="btn btn-secondary"
                disabled={loading}
              >
                Try Demo Account
              </button>
            </>
          )}

          <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.9rem' }}>
            {isLogin ? (
              <span>New here? <a href="#" onClick={(e) => { e.preventDefault(); setIsLogin(false); }} style={{ color: 'var(--primary)', fontWeight: '600', textDecoration: 'none' }}>Create an account</a></span>
            ) : (
              <span>Already have an account? <a href="#" onClick={(e) => { e.preventDefault(); setIsLogin(true); }} style={{ color: 'var(--primary)', fontWeight: '600', textDecoration: 'none' }}>Login</a></span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
