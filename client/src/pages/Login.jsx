import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function Login() {
  const { login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('admin@campus.edu');
  const [password, setPassword] = useState('Demo@123');
  const [role, setRole] = useState('student');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
        showToast('Welcome back to EduSphere');
      } else {
        await register({ name, email, password, role });
        showToast('Account created successfully');
      }
      navigate('/dashboard');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function quickLogin(demoEmail) {
    setSubmitting(true);
    try {
      await login(demoEmail, 'Demo@123');
      showToast(`Signed in as ${demoEmail}`);
      navigate('/dashboard');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="row" style={{ marginBottom: 18 }}>
          <div className="brand-icon">
            <GraduationCap size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>EduSphere Portal</h2>
            <p className="muted">MERN Student Management System</p>
          </div>
        </div>

        <div className="tabs" style={{ marginBottom: 18 }}>
          <button
            type="button"
            className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => setMode('login')}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
            onClick={() => setMode('register')}
          >
            Create Account
          </button>
        </div>

        <form className="stack" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                required
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Campus Email</label>
            <input
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@campus.edu"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              required
            />
          </div>

          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="select" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="student">Student</option>
                <option value="faculty">Faculty</option>
              </select>
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {mode === 'login' ? <LogIn size={17} /> : <UserPlus size={17} />}
            {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Register'}
          </button>
        </form>

        <div className="demo-box">
          <div className="muted" style={{ fontWeight: 600 }}>
            One-Click Demo Access (Password: Demo@123)
          </div>
          <div className="demo-grid">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => quickLogin('admin@campus.edu')}>
              Admin
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => quickLogin('faculty@campus.edu')}>
              Faculty
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => quickLogin('student@campus.edu')}>
              Student
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
