import React, { useState, useMemo } from 'react';
import { useAdmin } from '../AdminContext';
import Modal from '../components/Modal';
import OrderStatusBadge from '../components/OrderStatusBadge';
import './CustomerManagement.css';

export const CustomerManagement = () => {
  const { customers, orders, toggleCustomerStatus } = useAdmin();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [viewingCustomer, setViewingCustomer] = useState(null);

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        (c.city && c.city.toLowerCase().includes(q));

      const matchesStatus = selectedStatus === 'All' || c.status === selectedStatus;
      return matchesSearch && matchesStatus;
    });
  }, [customers, searchQuery, selectedStatus]);

  // Customer order history
  const customerOrders = useMemo(() => {
    if (!viewingCustomer) return [];
    return orders.filter(
      (o) =>
        (o.customerEmail && o.customerEmail.toLowerCase() === viewingCustomer.email.toLowerCase()) ||
        o.customerName === viewingCustomer.name ||
        (o.customerPhone && o.customerPhone === viewingCustomer.phone)
    );
  }, [orders, viewingCustomer]);

  return (
    <div className="admin-page customer-mgmt-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Customer Relationship Management</h1>
          <p className="admin-page-subtitle">
            Customer profiles, lifetime shopping value, order frequency, delivery addresses, and account governance.
          </p>
        </div>
      </div>

      {/* Control Card */}
      <div className="admin-controls-card">
        <div className="admin-search-box">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search customers by name, email, phone number, or city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="search-clear-btn" onClick={() => setSearchQuery('')}>✕</button>
          )}
        </div>

        <div className="admin-filters-row">
          <div className="filter-group">
            <label>Account Status:</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="admin-select"
            >
              <option value="All">All Accounts</option>
              <option value="Active">Active</option>
              <option value="Blocked">Blocked</option>
            </select>
          </div>

          <div className="filter-counter">
            Showing <strong>{filteredCustomers.length}</strong> of <strong>{customers.length}</strong> customers
          </div>
        </div>
      </div>

      {/* Customers Table */}
      <div className="admin-table-container">
        <div className="admin-table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer Name</th>
                <th>Contact Details</th>
                <th>City & Region</th>
                <th>Orders Count</th>
                <th>Total Spent</th>
                <th>Joined Date</th>
                <th>Account Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan="8" className="admin-table-empty">
                    <div className="empty-state" style={{ padding: '40px 20px', textAlign: 'center' }}>
                      <span className="empty-icon" style={{ fontSize: '28px', display: 'block', marginBottom: '8px' }}>👥</span>
                      <h4 style={{ margin: '0 0 6px 0', color: '#1e293b' }}>No Customer Accounts Yet</h4>
                      <p style={{ margin: 0, color: '#64748b', fontSize: '13px' }}>When shoppers register or place orders on your store, their customer profiles will appear here.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div className="customer-cell-flex">
                        <div className="customer-avatar-circle">{c.avatar || (c.name ? c.name.substring(0, 2).toUpperCase() : 'CU')}</div>
                        <div className="customer-name-meta">
                          <strong className="customer-name-text">{c.name}</strong>
                          <span className="customer-id-text">ID: {c.id}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="contact-meta-col">
                        <span className="email-text">{c.email}</span>
                        <span className="phone-text">{c.phone}</span>
                      </div>
                    </td>
                    <td>
                      <span className="city-pill">{c.city || 'Jaipur'}, {c.state || 'Rajasthan'}</span>
                    </td>
                    <td>
                      <strong className="orders-count-bold">{c.totalOrders || 0} Orders</strong>
                    </td>
                    <td>
                      <strong className="spend-bold">₹{(c.totalSpent || 0).toLocaleString('en-IN')}</strong>
                    </td>
                    <td>
                      <span className="text-muted">{c.joinedDate || 'Recently'}</span>
                    </td>
                    <td>
                      <OrderStatusBadge status={c.status || 'Active'} />
                    </td>
                    <td>
                      <div className="table-actions-row">
                        <button
                          className="admin-action-btn view-btn"
                          onClick={() => setViewingCustomer(c)}
                        >
                          👁️ Profile & History
                        </button>
                        <button
                          className={`admin-action-btn ${c.status === 'Active' ? 'block-btn' : 'unblock-btn'}`}
                          onClick={() => toggleCustomerStatus(c.id)}
                          title={c.status === 'Active' ? 'Block Account' : 'Reactivate Account'}
                        >
                          {c.status === 'Active' ? '⛔ Block' : '✓ Unblock'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Profile & Orders History Modal */}
      <Modal
        isOpen={!!viewingCustomer}
        onClose={() => setViewingCustomer(null)}
        title={viewingCustomer ? `Customer Profile: ${viewingCustomer.name}` : ''}
        subtitle="Full shopping history, lifetime value, and delivery coordinates"
        maxWidth="720px"
      >
        {viewingCustomer && (
          <div className="customer-profile-content">
            <div className="customer-profile-header-card">
              <div className="customer-profile-avatar">{viewingCustomer.avatar}</div>
              <div className="customer-profile-hero">
                <h3>{viewingCustomer.name}</h3>
                <p>{viewingCustomer.email} • {viewingCustomer.phone}</p>
                <div className="customer-profile-status-row">
                  <OrderStatusBadge status={viewingCustomer.status} />
                  <span>Member Since: {viewingCustomer.joinedDate}</span>
                </div>
              </div>
              <div className="customer-profile-stat-box">
                <span className="stat-label">Total Spend</span>
                <span className="stat-val">₹{viewingCustomer.totalSpent.toLocaleString('en-IN')}</span>
                <span className="stat-sub">{viewingCustomer.totalOrders} Lifetime Orders</span>
              </div>
            </div>

            <div className="customer-address-section">
              <h4>Saved Delivery Address</h4>
              <p className="address-box-text">
                {viewingCustomer.city}, {viewingCustomer.state} - {viewingCustomer.pincode}
              </p>
            </div>

            <div className="customer-history-section">
              <h4>Purchase History ({customerOrders.length} orders found)</h4>
              {customerOrders.length === 0 ? (
                <p className="no-orders-text">No order history available for this customer record.</p>
              ) : (
                <div className="customer-orders-mini-table">
                  {customerOrders.map((ord) => (
                    <div key={ord.orderId} className="customer-order-row">
                      <div>
                        <strong>#{ord.orderId}</strong>
                        <span className="order-date-text">{ord.date}</span>
                      </div>
                      <div>
                        <OrderStatusBadge status={ord.orderStatus} />
                      </div>
                      <div>
                        <strong>₹{ord.total.toLocaleString('en-IN')}</strong>
                        <span className="payment-method-pill">{ord.paymentMethod}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="modal-actions-footer">
              <button
                className={`admin-btn ${viewingCustomer.status === 'Active' ? 'admin-btn--danger' : 'admin-btn--primary'}`}
                onClick={() => {
                  toggleCustomerStatus(viewingCustomer.id);
                  setViewingCustomer((prev) => ({
                    ...prev,
                    status: prev.status === 'Active' ? 'Blocked' : 'Active',
                  }));
                }}
              >
                {viewingCustomer.status === 'Active' ? 'Block Customer Account' : 'Reactivate Account'}
              </button>
              <button
                className="admin-btn admin-btn--secondary"
                onClick={() => setViewingCustomer(null)}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CustomerManagement;
