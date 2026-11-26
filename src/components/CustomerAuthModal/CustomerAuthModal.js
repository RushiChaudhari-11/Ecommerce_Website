import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import './CustomerAuthModal.css';

export const CustomerAuthModal = () => {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    customerUser,
    loginCustomerAccount,
    registerCustomerAccount,
    resetCustomerPassword,
    logoutCustomerAccount,
  } = useShop();

  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'register' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleClose = () => {
    setIsAuthModalOpen(false);
    setErrorMsg('');
    setInfoMsg('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }

    try {
      setIsLoading(true);
      await loginCustomerAccount(email, password);
      handleClose();
    } catch (err) {
      console.error(err);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        setErrorMsg('Invalid email or password. Please verify your credentials.');
      } else if (err.code === 'auth/too-many-requests') {
        setErrorMsg('Access temporarily disabled due to many failed login attempts. Try again later or reset password.');
      } else {
        setErrorMsg(err.message || 'Login failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('Please enter an email and choose a secure password.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    try {
      setIsLoading(true);
      await registerCustomerAccount(email, password, displayName, phone);
      handleClose();
    } catch (err) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setErrorMsg('An account with this email address already exists. Please sign in instead.');
      } else if (err.code === 'auth/weak-password') {
        setErrorMsg('The password is too weak. Please use at least 6 characters.');
      } else {
        setErrorMsg(err.message || 'Registration failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!email.trim()) {
      setErrorMsg('Please provide the email address associated with your account.');
      return;
    }

    try {
      setIsLoading(true);
      await resetCustomerPassword(email);
      setInfoMsg('Password reset link sent! Check your inbox to set a new password.');
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to send reset link. Please check your email.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="voylla-auth-backdrop" onClick={handleClose}>
      <div className="voylla-auth-modal" onClick={(e) => e.stopPropagation()}>
        <button
          className="voylla-auth-close"
          onClick={handleClose}
          aria-label="Close modal"
        >
          ✕
        </button>

        {customerUser ? (
          /* Already Logged In Profile View */
          <div className="voylla-auth-logged-in">
            <div className="voylla-auth-avatar">
              {customerUser.photoURL ? (
                <img src={customerUser.photoURL} alt="User Avatar" />
              ) : (
                <span>{(customerUser.displayName || customerUser.email || 'U')[0].toUpperCase()}</span>
              )}
            </div>
            <h3 className="voylla-auth-title">Welcome, {customerUser.displayName || 'Customer'}</h3>
            <p className="voylla-auth-sub">{customerUser.email}</p>

            <div className="voylla-auth-details-box">
              <div className="voylla-auth-stat">
                <span className="voylla-stat-label">Membership Tier</span>
                <span className="voylla-stat-value">Voylla Royale Club</span>
              </div>
              <div className="voylla-auth-stat">
                <span className="voylla-stat-label">Account UID</span>
                <span className="voylla-stat-value" style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}>
                  {customerUser.uid}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="voylla-auth-btn voylla-auth-btn--danger"
              onClick={async () => {
                await logoutCustomerAccount();
                handleClose();
              }}
            >
              Sign Out of My Account
            </button>
          </div>
        ) : (
          /* Auth Tabs: Login, Register, Forgot Password */
          <>
            <div className="voylla-auth-header">
              <span className="voylla-auth-badge">Voylla Privileges</span>
              <h2 className="voylla-auth-brand">Voylla Fine Jewellery</h2>
              <p className="voylla-auth-sub">
                Sign in to track orders, save wishlists, and unlock exclusive handcrafted heirloom offers.
              </p>
            </div>

            <div className="voylla-auth-tabs">
              <button
                type="button"
                className={`voylla-tab-btn ${activeTab === 'login' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('login');
                  setErrorMsg('');
                  setInfoMsg('');
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`voylla-tab-btn ${activeTab === 'register' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('register');
                  setErrorMsg('');
                  setInfoMsg('');
                }}
              >
                Create Account
              </button>
            </div>

            {errorMsg && <div className="voylla-auth-alert voylla-auth-alert--error">{errorMsg}</div>}
            {infoMsg && <div className="voylla-auth-alert voylla-auth-alert--info">{infoMsg}</div>}

            {activeTab === 'login' && (
              <form onSubmit={handleLogin} className="voylla-auth-form">
                <div className="voylla-form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="voylla-input"
                  />
                </div>

                <div className="voylla-form-group">
                  <div className="voylla-label-flex">
                    <label>Password</label>
                    <button
                      type="button"
                      className="voylla-forgot-link"
                      onClick={() => setActiveTab('forgot')}
                    >
                      Forgot?
                    </button>
                  </div>
                  <input
                    type="password"
                    required
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="voylla-input"
                  />
                </div>

                <button
                  type="submit"
                  className="voylla-auth-btn voylla-auth-btn--primary"
                  disabled={isLoading}
                >
                  {isLoading ? 'Signing In...' : 'Sign In'}
                </button>
              </form>
            )}

            {activeTab === 'register' && (
              <form onSubmit={handleRegister} className="voylla-auth-form">
                <div className="voylla-form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Radhika Sharma"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="voylla-input"
                  />
                </div>

                <div className="voylla-form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="voylla-input"
                  />
                </div>

                <div className="voylla-form-group">
                  <label>Phone Number (Optional)</label>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="voylla-input"
                  />
                </div>

                <div className="voylla-form-group">
                  <label>Create Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="voylla-input"
                  />
                </div>

                <button
                  type="submit"
                  className="voylla-auth-btn voylla-auth-btn--primary"
                  disabled={isLoading}
                >
                  {isLoading ? 'Creating Account...' : 'Create Account'}
                </button>
              </form>
            )}

            {activeTab === 'forgot' && (
              <form onSubmit={handleForgotPassword} className="voylla-auth-form">
                <p className="voylla-forgot-desc">
                  Enter your registered email address and we'll dispatch a secure password reset link to your inbox.
                </p>

                <div className="voylla-form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="voylla-input"
                  />
                </div>

                <button
                  type="submit"
                  className="voylla-auth-btn voylla-auth-btn--primary"
                  disabled={isLoading}
                >
                  {isLoading ? 'Sending Link...' : 'Send Password Reset Link'}
                </button>

                <button
                  type="button"
                  className="voylla-auth-btn voylla-auth-btn--ghost"
                  onClick={() => setActiveTab('login')}
                >
                  Back to Sign In
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CustomerAuthModal;
