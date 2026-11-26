import React, { useState } from 'react';
import { useAdmin } from '../AdminContext';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import OrderStatusBadge from '../components/OrderStatusBadge';
import './CouponManagement.css';

export const CouponManagement = () => {
  const { coupons, addCoupon, updateCoupon, deleteCoupon, toggleCouponStatus } = useAdmin();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [deletingCouponId, setDeletingCouponId] = useState(null);

  const initialForm = {
    code: '',
    discountType: 'percentage',
    discountValue: 15,
    minOrderValue: 999,
    maxDiscount: 500,
    startDate: '2026-11-01',
    expiryDate: '2026-12-31',
    usageLimit: 500,
    description: '',
    status: 'Active',
  };

  const [formData, setFormData] = useState(initialForm);

  const handleOpenAdd = () => {
    setEditingCoupon(null);
    setFormData(initialForm);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (c) => {
    setEditingCoupon(c);
    setFormData({
      code: c.code,
      discountType: c.discountType || 'percentage',
      discountValue: c.discountValue || 10,
      minOrderValue: c.minOrderValue || 0,
      maxDiscount: c.maxDiscount || 0,
      startDate: c.startDate || '',
      expiryDate: c.expiryDate || '',
      usageLimit: c.usageLimit || 100,
      description: c.description || '',
      status: c.status || 'Active',
    });
    setIsModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'code' ? value.toUpperCase() : value,
    }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.code.trim()) return;

    const payload = {
      ...formData,
      discountValue: Number(formData.discountValue),
      minOrderValue: Number(formData.minOrderValue),
      maxDiscount: Number(formData.maxDiscount),
      usageLimit: Number(formData.usageLimit),
    };

    if (editingCoupon) {
      updateCoupon(editingCoupon.id, payload);
    } else {
      addCoupon(payload);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="admin-page coupon-mgmt-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Offers, Discounts & Coupon Engine</h1>
          <p className="admin-page-subtitle">
            Configure promotional voucher campaigns, festive seasonal codes, and minimum checkout thresholds.
          </p>
        </div>
        <div className="admin-page-actions">
          <button className="admin-btn admin-btn--primary" onClick={handleOpenAdd}>
            <span>+ Create New Coupon</span>
          </button>
        </div>
      </div>

      {/* Coupons Table */}
      <div className="admin-table-container">
        <div className="admin-table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Coupon Code</th>
                <th>Discount Benefit</th>
                <th>Min Cart Value</th>
                <th>Max Cap</th>
                <th>Valid Until</th>
                <th>Usage / Limit</th>
                <th>Campaign Description</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="coupon-code-badge">
                      <span>🏷️</span>
                      <strong>{c.code}</strong>
                    </div>
                  </td>
                  <td>
                    <strong className="discount-benefit">
                      {c.discountType === 'percentage'
                        ? `${c.discountValue}% OFF`
                        : `₹${c.discountValue} FLAT OFF`}
                    </strong>
                  </td>
                  <td>
                    <span>₹{c.minOrderValue.toLocaleString('en-IN')}</span>
                  </td>
                  <td>
                    <span>{c.maxDiscount ? `₹${c.maxDiscount.toLocaleString('en-IN')}` : 'No Cap'}</span>
                  </td>
                  <td>
                    <span className="text-muted">{c.expiryDate || 'Unlimited'}</span>
                  </td>
                  <td>
                    <div className="usage-progress-col">
                      <span><strong>{c.usageCount || 0}</strong> / {c.usageLimit || '∞'}</span>
                      <div className="usage-track">
                        <div
                          className="usage-bar"
                          style={{
                            width: `${Math.min(100, ((c.usageCount || 0) / (c.usageLimit || 100)) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="campaign-desc-text">{c.description || 'General store promotion'}</span>
                  </td>
                  <td>
                    <button
                      className="status-toggle-btn"
                      onClick={() => toggleCouponStatus(c.id)}
                      title="Click to toggle status"
                    >
                      <OrderStatusBadge status={c.status} />
                    </button>
                  </td>
                  <td>
                    <div className="table-actions-row">
                      <button
                        className="admin-action-btn edit-btn"
                        onClick={() => handleOpenEdit(c)}
                      >
                        ✎ Edit
                      </button>
                      <button
                        className="admin-action-btn delete-btn"
                        onClick={() => setDeletingCouponId(c.id)}
                      >
                        🗑️
                      </button>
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
        title={editingCoupon ? `Edit Coupon: ${editingCoupon.code}` : 'Create Promotional Discount Coupon'}
        subtitle="Specify code characters, percentage or flat deduction, and validity window"
        maxWidth="640px"
      >
        <form onSubmit={handleFormSubmit} className="admin-product-form">
          <div className="form-grid-2">
            <div className="form-group full-width">
              <label>Coupon Promo Code *</label>
              <input
                type="text"
                name="code"
                required
                placeholder="e.g. JAIPURROYAL20"
                value={formData.code}
                onChange={handleInputChange}
                className="admin-input"
                style={{ textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: '700' }}
              />
            </div>

            <div className="form-group">
              <label>Discount Type</label>
              <select
                name="discountType"
                value={formData.discountType}
                onChange={handleInputChange}
                className="admin-select"
              >
                <option value="percentage">Percentage Discount (%)</option>
                <option value="fixed">Flat Cash Amount (₹)</option>
              </select>
            </div>

            <div className="form-group">
              <label>Discount Value {formData.discountType === 'percentage' ? '(%)' : '(₹)'} *</label>
              <input
                type="number"
                name="discountValue"
                required
                min="1"
                placeholder={formData.discountType === 'percentage' ? '15' : '500'}
                value={formData.discountValue}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <label>Minimum Order Value (₹)</label>
              <input
                type="number"
                name="minOrderValue"
                min="0"
                placeholder="e.g. 999"
                value={formData.minOrderValue}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <label>Maximum Discount Cap (₹)</label>
              <input
                type="number"
                name="maxDiscount"
                min="0"
                placeholder="e.g. 1000"
                value={formData.maxDiscount}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <label>Start Date</label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <label>Expiry Date</label>
              <input
                type="date"
                name="expiryDate"
                value={formData.expiryDate}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <label>Maximum Usage Limit</label>
              <input
                type="number"
                name="usageLimit"
                min="1"
                placeholder="e.g. 500"
                value={formData.usageLimit}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <label>Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="admin-select"
              >
                <option value="Active">Active</option>
                <option value="Disabled">Disabled</option>
                <option value="Expired">Expired</option>
              </select>
            </div>

            <div className="form-group full-width">
              <label>Campaign Description</label>
              <textarea
                name="description"
                rows="2"
                placeholder="Reason or customer messaging for this coupon..."
                value={formData.description}
                onChange={handleInputChange}
                className="admin-textarea"
              />
            </div>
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
              {editingCoupon ? 'Update Coupon' : 'Publish Coupon'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingCouponId}
        onClose={() => setDeletingCouponId(null)}
        onConfirm={() => {
          if (deletingCouponId) {
            deleteCoupon(deletingCouponId);
            setDeletingCouponId(null);
          }
        }}
        title="Delete Coupon Code?"
        message="Are you sure you want to delete this coupon? Customers will no longer be able to apply it at checkout."
        confirmText="Yes, Delete Coupon"
        danger={true}
      />
    </div>
  );
};

export default CouponManagement;
