import React, { useState } from 'react';
import { useAdmin } from '../AdminContext';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import OrderStatusBadge from '../components/OrderStatusBadge';
import './AdminUsersPage.css';

const ROLES = [
  { name: 'Super Admin', desc: 'Unrestricted full access across all modules, settings & team members' },
  { name: 'Product Manager', desc: 'Can manage catalog products, categories, specs, pricing & stock' },
  { name: 'Order Manager', desc: 'Can manage customer orders, fulfillments, dispatch tracking & customer CRM' },
  { name: 'Content Manager', desc: 'Can manage homepage banners, promotional coupons & customer reviews' },
];

export const AdminUsersPage = () => {
  const { adminUsers, addAdminUser, deleteAdminUser } = useAdmin();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingUserId, setDeletingUserId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'Product Manager',
    avatar: '💎',
  });

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      email: '',
      role: 'Product Manager',
      avatar: '💎',
    });
    setIsModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'role') {
        if (value === 'Super Admin') next.avatar = '👑';
        else if (value === 'Product Manager') next.avatar = '💎';
        else if (value === 'Order Manager') next.avatar = '📦';
        else if (value === 'Content Manager') next.avatar = '✍️';
      }
      return next;
    });
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;

    addAdminUser(formData);
    setIsModalOpen(false);
  };

  return (
    <div className="admin-page admin-users-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Enterprise Staff & Role-Based Access Control</h1>
          <p className="admin-page-subtitle">
            Manage authorized staff members, assign security privileges, and oversee administrative logins.
          </p>
        </div>
        <div className="admin-page-actions">
          <button className="admin-btn admin-btn--primary" onClick={handleOpenAdd}>
            <span>+ Add Admin User</span>
          </button>
        </div>
      </div>

      {/* Role explanation cards */}
      <div className="role-cards-grid">
        {ROLES.map((r) => (
          <div key={r.name} className="role-summary-card">
            <div className="role-header">
              <span className="role-pill">{r.name}</span>
            </div>
            <p className="role-desc">{r.desc}</p>
          </div>
        ))}
      </div>

      {/* Admin Users Table */}
      <div className="admin-table-container">
        <div className="admin-table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Admin Profile</th>
                <th>Work Email</th>
                <th>Assigned Role</th>
                <th>Last Active</th>
                <th>Account Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {adminUsers.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="admin-user-cell">
                      <span className="admin-avatar-icon">{u.avatar || '👤'}</span>
                      <div>
                        <strong>{u.name}</strong>
                        <span className="user-id-sub">Staff ID: #{u.id}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span>{u.email}</span>
                  </td>
                  <td>
                    <span className="role-badge-tag">{u.role}</span>
                  </td>
                  <td>
                    <span className="text-muted">{u.lastLogin || 'Today, 10:00 AM'}</span>
                  </td>
                  <td>
                    <OrderStatusBadge status={u.status || 'Active'} />
                  </td>
                  <td>
                    <div className="table-actions-row">
                      {u.role !== 'Super Admin' && (
                        <button
                          className="admin-action-btn delete-btn"
                          title="Revoke Admin Access"
                          onClick={() => setDeletingUserId(u.id)}
                        >
                          🗑️ Remove
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Invite New Staff Administrator"
        subtitle="Provision an administrative user with tailored role capabilities"
        maxWidth="540px"
      >
        <form onSubmit={handleFormSubmit} className="admin-product-form">
          <div className="form-group">
            <label>Full Name *</label>
            <input
              type="text"
              name="name"
              required
              placeholder="e.g. Radhika Sen"
              value={formData.name}
              onChange={handleInputChange}
              className="admin-input"
            />
          </div>

          <div className="form-group">
            <label>Work Email Address *</label>
            <input
              type="email"
              name="email"
              required
              placeholder="e.g. radhika@voylla.com"
              value={formData.email}
              onChange={handleInputChange}
              className="admin-input"
            />
          </div>

          <div className="form-group">
            <label>Role & Access Level *</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleInputChange}
              className="admin-select"
            >
              <option value="Product Manager">Product Manager (Catalog & Inventory)</option>
              <option value="Order Manager">Order Manager (Fulfillment & Customers)</option>
              <option value="Content Manager">Content Manager (Banners & Reviews)</option>
              <option value="Super Admin">Super Admin (Unrestricted Full Access)</option>
            </select>
          </div>

          <div className="modal-actions-footer">
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="admin-btn admin-btn--primary">
              Grant Staff Access
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deletingUserId}
        onClose={() => setDeletingUserId(null)}
        onConfirm={() => {
          if (deletingUserId) {
            deleteAdminUser(deletingUserId);
            setDeletingUserId(null);
          }
        }}
        title="Revoke Administrator Access?"
        message="Are you sure you want to revoke this staff member's administrative privileges? They will no longer be able to log in to the dashboard."
        confirmText="Yes, Revoke Access"
        danger={true}
      />
    </div>
  );
};

export default AdminUsersPage;
