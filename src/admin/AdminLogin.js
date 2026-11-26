import React, { useState } from 'react';
import { useAdmin } from './AdminContext';
import './AdminLogin.css';

export const AdminLogin = ({ onNavigateHome }) => {
  const { loginAdmin } = useAdmin();

  const [email, setEmail] = useState('yashkalyani0727@gmail.com');
  const [password, setPassword] = useState('APPLE@782k');
  const [role, setRole] = useState('Super Admin');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your administrator work email');
      return;
    }
    if (!password.trim()) {
      setError('Please enter your password');
      return;
    }

    try {
      setIsLoggingIn(true);
      await loginAdmin(email, password, role);
    } catch (err) {
      console.error('Admin login error:', err);
      let msg = 'Authentication failed. Please verify email and password.';
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
        msg = 'Invalid credentials. Please verify your email and password.';
      } else if (err.code === 'auth/user-not-found') {
        msg = 'No administrator account found with this email in Firebase.';
      } else if (err.code === 'auth/too-many-requests') {
        msg = 'Too many attempts. Access is temporarily locked. Please wait a moment.';
      } else if (err.message) {
        msg = err.message;
      }
      setError(msg);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleQuickFirebaseLogin = () => {
    setEmail('yashkalyani0727@gmail.com');
    setPassword('APPLE@782k');
    setRole('Super Admin');
    setError('');
  };

  const handleQuickDemoLogin = (demoEmail, demoRole) => {
    setEmail(demoEmail);
    setPassword('admin123');
    setRole(demoRole);
    loginAdmin(demoEmail, 'admin123', demoRole).catch(() => {});
  };

  return (
    <div className="admin-login-screen">
      <div className="admin-login-bg-glow" />

      <div className="admin-login-card">
        {/* Brand Header */}
        <div className="admin-login-brand">
          <div className="admin-login-crown">👑</div>
          <h1 className="admin-login-logo">VOYLLA</h1>
          <span className="admin-login-tagline">JEWELLERY ENTERPRISE PORTAL</span>
          <p className="admin-login-sub">Sign in with authorized staff credentials to manage the store</p>
        </div>

        {error && <div className="admin-login-error">{error}</div>}

        <form onSubmit={handleLoginSubmit} className="admin-login-form">
          <div className="form-group">
            <label>Work Email Address</label>
            <div className="input-with-icon">
              <span className="input-icon">✉️</span>
              <input
                type="email"
                required
                placeholder="admin@voylla.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="admin-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="input-with-icon">
              <span className="input-icon">🔒</span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="admin-input"
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label>Administrative Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="admin-select"
            >
              <option value="Super Admin">Super Admin (All 14 Modules)</option>
              <option value="Product Manager">Product Manager (Catalog & Inventory)</option>
              <option value="Order Manager">Order Manager (Orders & Customers)</option>
              <option value="Content Manager">Content Manager (Banners & Reviews)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isLoggingIn}
            className="admin-btn admin-btn--primary admin-login-submit"
          >
            {isLoggingIn ? 'Verifying Firebase Credentials...' : 'Enter Admin Dashboard →'}
          </button>
        </form>

        {/* 1-Click Quick Demo Switcher */}
        <div className="admin-demo-pills-section">
          <span className="demo-pills-label">Verified Firebase Admin:</span>
          <div className="demo-pills-grid" style={{ marginBottom: '12px' }}>
            <button
              className="demo-pill-btn"
              style={{ backgroundColor: '#2e1c14', borderColor: '#df9781', color: '#ffcbb8', gridColumn: 'span 2' }}
              onClick={handleQuickFirebaseLogin}
            >
              🔥 Yash Kalyani (Firebase Super Admin)
            </button>
          </div>

          <span className="demo-pills-label">Demo Staff Roles:</span>
          <div className="demo-pills-grid">
            <button
              className="demo-pill-btn"
              onClick={() => handleQuickDemoLogin('superadmin@voylla.com', 'Super Admin')}
            >
              👑 Super Admin
            </button>
            <button
              className="demo-pill-btn"
              onClick={() => handleQuickDemoLogin('products@voylla.com', 'Product Manager')}
            >
              💎 Product Mgr
            </button>
            <button
              className="demo-pill-btn"
              onClick={() => handleQuickDemoLogin('orders@voylla.com', 'Order Manager')}
            >
              📦 Order Mgr
            </button>
            <button
              className="demo-pill-btn"
              onClick={() => handleQuickDemoLogin('content@voylla.com', 'Content Manager')}
            >
              ✍️ Content Mgr
            </button>
          </div>
        </div>

        <div className="admin-login-footer">
          <button className="back-to-store-btn" onClick={onNavigateHome}>
            ← Return to Customer Storefront
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
