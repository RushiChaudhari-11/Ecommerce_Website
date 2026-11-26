import React, { useState } from 'react';
import { useAdmin } from '../AdminContext';
import './AdminProfilePage.css';

export const AdminProfilePage = () => {
  const { adminAuth, updateAdminProfile, showToast } = useAdmin();

  const [profileData, setProfileData] = useState({
    name: adminAuth ? adminAuth.name : 'Kunal Sharma',
    email: adminAuth ? adminAuth.email : 'superadmin@voylla.com',
    role: adminAuth ? adminAuth.role : 'Super Admin',
    phone: '+91 98200 12345',
    department: 'Jaipur Executive Operations',
  });

  const [passData, setPassData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    updateAdminProfile(profileData);
    showToast('Personal profile details updated!');
  };

  const handlePasswordSave = (e) => {
    e.preventDefault();
    if (!passData.newPassword || passData.newPassword.length < 6) {
      showToast('New password must be at least 6 characters', 'error');
      return;
    }
    if (passData.newPassword !== passData.confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }
    setPassData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    showToast('Admin password changed successfully!');
  };

  return (
    <div className="admin-page admin-profile-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Administrator Account & Credentials</h1>
          <p className="admin-page-subtitle">
            Manage your personal administrative identity, contact info, role security, and login credentials.
          </p>
        </div>
      </div>

      <div className="profile-layout-grid">
        {/* Left Column: Personal Info Card */}
        <div className="settings-section-card">
          <div className="profile-hero-badge">
            <span className="profile-avatar-giant">{adminAuth?.avatar || '👑'}</span>
            <div>
              <h3>{profileData.name}</h3>
              <span className="role-badge-tag">{profileData.role}</span>
              <p className="profile-sub-text">{profileData.email}</p>
            </div>
          </div>

          <form onSubmit={handleProfileSave} className="admin-product-form" style={{ marginTop: '20px' }}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={profileData.name}
                onChange={handleProfileChange}
                className="admin-input"
                required
              />
            </div>

            <div className="form-group">
              <label>Work Email</label>
              <input
                type="email"
                name="email"
                value={profileData.email}
                onChange={handleProfileChange}
                className="admin-input"
                required
              />
            </div>

            <div className="form-group">
              <label>Contact Phone</label>
              <input
                type="text"
                name="phone"
                value={profileData.phone}
                onChange={handleProfileChange}
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <label>Operating Base / Department</label>
              <input
                type="text"
                name="department"
                value={profileData.department}
                onChange={handleProfileChange}
                className="admin-input"
              />
            </div>

            <button type="submit" className="admin-btn admin-btn--primary">
              Update Profile Information
            </button>
          </form>
        </div>

        {/* Right Column: Password & Session */}
        <div className="settings-section-card">
          <h3 className="settings-section-title">Change Password & Security</h3>
          <p className="settings-sub-desc">
            Ensure your admin credentials remain secure with strong password rotation.
          </p>

          <form onSubmit={handlePasswordSave} className="admin-product-form" style={{ marginTop: '16px' }}>
            <div className="form-group">
              <label>Current Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={passData.currentPassword}
                onChange={(e) => setPassData((prev) => ({ ...prev, currentPassword: e.target.value }))}
                className="admin-input"
                required
              />
            </div>

            <div className="form-group">
              <label>New Password (Min 6 chars)</label>
              <input
                type="password"
                placeholder="••••••••"
                value={passData.newPassword}
                onChange={(e) => setPassData((prev) => ({ ...prev, newPassword: e.target.value }))}
                className="admin-input"
                required
              />
            </div>

            <div className="form-group">
              <label>Confirm New Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={passData.confirmPassword}
                onChange={(e) => setPassData((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                className="admin-input"
                required
              />
            </div>

            <button type="submit" className="admin-btn admin-btn--secondary">
              Update Password
            </button>
          </form>

          <div className="session-info-box">
            <h4>Active Session Security</h4>
            <p><strong>Device:</strong> Current Browser Session</p>
            <p><strong>Status:</strong> Active & Authenticated</p>
            <p><strong>Role Privileges:</strong> Full Executive Capabilities</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfilePage;
