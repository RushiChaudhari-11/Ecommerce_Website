import React, { useState, useMemo } from 'react';
import { useAdmin } from '../AdminContext';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import OrderStatusBadge from '../components/OrderStatusBadge';
import InvoiceModal from '../components/InvoiceModal';
import './OrderManagement.css';

const ORDER_STATUS_OPTIONS = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Returned',
];

export const OrderManagement = () => {
  const { orders, updateOrderStatus, updateOrderTracking, deleteOrder } = useAdmin();

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('All');
  const [selectedPaymentFilter, setSelectedPaymentFilter] = useState('All');

  // Modals
  const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);
  const [selectedOrderInvoice, setSelectedOrderInvoice] = useState(null);
  const [trackingModalOrder, setTrackingModalOrder] = useState(null);
  const [trackingData, setTrackingData] = useState({ courierName: 'BlueDart Express', trackingId: '' });
  const [deletingOrderId, setDeletingOrderId] = useState(null);

  // Filter logic
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        o.orderId.toLowerCase().includes(q) ||
        (o.customerName && o.customerName.toLowerCase().includes(q)) ||
        (o.customerPhone && o.customerPhone.includes(q)) ||
        (o.customerEmail && o.customerEmail.toLowerCase().includes(q));

      const matchesStatus =
        selectedStatusFilter === 'All' || o.orderStatus === selectedStatusFilter;

      const matchesPayment =
        selectedPaymentFilter === 'All' || o.paymentMethod === selectedPaymentFilter;

      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [orders, searchQuery, selectedStatusFilter, selectedPaymentFilter]);

  // Export to CSV
  const handleExportCSV = () => {
    const headers = [
      'Order ID',
      'Customer Name',
      'Email',
      'Phone',
      'Date',
      'Items Count',
      'Total Amount (INR)',
      'Payment Method',
      'Payment Status',
      'Order Status',
      'Courier',
      'Tracking ID',
      'Shipping Address',
    ];

    const rows = filteredOrders.map((o) => [
      `"${o.orderId}"`,
      `"${o.customerName}"`,
      `"${o.customerEmail || ''}"`,
      `"${o.customerPhone || ''}"`,
      `"${o.date}"`,
      o.items ? o.items.length : 1,
      o.total,
      `"${o.paymentMethod}"`,
      `"${o.paymentStatus}"`,
      `"${o.orderStatus}"`,
      `"${o.courierName || ''}"`,
      `"${o.trackingId || ''}"`,
      `"${(o.shippingAddress || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Voylla_Orders_Export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleOpenTrackingModal = (order) => {
    setTrackingModalOrder(order);
    setTrackingData({
      courierName: order.courierName || 'BlueDart Express',
      trackingId: order.trackingId || '',
    });
  };

  const handleSaveTracking = (e) => {
    e.preventDefault();
    if (trackingModalOrder) {
      updateOrderTracking(trackingModalOrder.orderId, trackingData.trackingId, trackingData.courierName);
      setTrackingModalOrder(null);
    }
  };

  return (
    <div className="admin-page order-mgmt-page">
      {/* Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Order Fulfillment & Logistics</h1>
          <p className="admin-page-subtitle">
            Track customer purchases, dispatch statuses, live tracking IDs, refunds, and printable GST invoices.
          </p>
        </div>
        <div className="admin-page-actions">
          <button className="admin-btn admin-btn--secondary" onClick={handleExportCSV}>
            <span>📥 Export Orders CSV</span>
          </button>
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
            placeholder="Search by Order ID (#VOY-XXXX), Customer name, phone, email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="search-clear-btn" onClick={() => setSearchQuery('')}>✕</button>
          )}
        </div>

        <div className="admin-filters-row">
          <div className="filter-group">
            <label>Order Status:</label>
            <select
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value)}
              className="admin-select"
            >
              <option value="All">All Statuses</option>
              {ORDER_STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Payment Method:</label>
            <select
              value={selectedPaymentFilter}
              onChange={(e) => setSelectedPaymentFilter(e.target.value)}
              className="admin-select"
            >
              <option value="All">All Methods</option>
              <option value="UPI">UPI</option>
              <option value="COD">Cash on Delivery (COD)</option>
              <option value="Credit Card">Credit Card</option>
              <option value="Net Banking">Net Banking</option>
            </select>
          </div>

          <div className="filter-counter">
            Showing <strong>{filteredOrders.length}</strong> of <strong>{orders.length}</strong> orders
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="admin-table-container">
        <div className="admin-table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer Info</th>
                <th>Order Items</th>
                <th>Date & Time</th>
                <th>Total Value</th>
                <th>Payment</th>
                <th>Order Status</th>
                <th>Tracking</th>
                <th className="text-right">Manage Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="9" className="admin-table-empty">
                    <div className="empty-state">
                      <span className="empty-icon">📦</span>
                      <h4>No orders match your filter criteria</h4>
                      <p>Adjust your search query or reset status filters to view all orders.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.orderId}>
                    <td>
                      <strong className="order-id-code">#{order.orderId}</strong>
                    </td>
                    <td>
                      <div className="order-customer-info">
                        <strong className="customer-name-link" onClick={() => setSelectedOrderDetails(order)}>
                          {order.customerName}
                        </strong>
                        <span className="customer-phone-sub">{order.customerPhone || order.customerEmail || 'Registered'}</span>
                      </div>
                    </td>
                    <td>
                      <div className="order-items-snippet">
                        {order.items && order.items[0] && (
                          <span className="first-item-name">{order.items[0].name.substring(0, 32)}...</span>
                        )}
                        <span className="items-count-badge">
                          {order.items ? order.items.length : 1} {order.items && order.items.length === 1 ? 'item' : 'items'}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="text-muted">{order.date}</span>
                    </td>
                    <td>
                      <strong className="order-total-price">₹ {order.total.toLocaleString('en-IN')}</strong>
                    </td>
                    <td>
                      <div className="payment-cell">
                        <span className="payment-method-pill">{order.paymentMethod}</span>
                        <OrderStatusBadge status={order.paymentStatus} />
                      </div>
                    </td>
                    <td>
                      <select
                        value={order.orderStatus}
                        onChange={(e) => updateOrderStatus(order.orderId, e.target.value)}
                        className={`status-inline-select status-inline-select--${order.orderStatus.toLowerCase()}`}
                      >
                        {ORDER_STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      {order.trackingId ? (
                        <div className="tracking-info-cell" onClick={() => handleOpenTrackingModal(order)}>
                          <span className="tracking-courier">{order.courierName}</span>
                          <code className="tracking-code">{order.trackingId}</code>
                        </div>
                      ) : (
                        <button
                          className="admin-btn admin-btn--ghost admin-btn--sm tracking-add-btn"
                          onClick={() => handleOpenTrackingModal(order)}
                        >
                          + Add Tracking
                        </button>
                      )}
                    </td>
                    <td>
                      <div className="table-actions-row">
                        <button
                          className="admin-action-btn view-btn"
                          title="View Full Order Details"
                          onClick={() => setSelectedOrderDetails(order)}
                        >
                          👁️ View
                        </button>
                        <button
                          className="admin-action-btn invoice-btn"
                          title="View & Print Tax Invoice"
                          onClick={() => setSelectedOrderInvoice(order)}
                        >
                          📄 Invoice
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

      {/* Order Details Modal */}
      <Modal
        isOpen={!!selectedOrderDetails}
        onClose={() => setSelectedOrderDetails(null)}
        title={selectedOrderDetails ? `Order Details: #${selectedOrderDetails.orderId}` : ''}
        subtitle="Complete shipping address, line items, and fulfillment actions"
        maxWidth="740px"
      >
        {selectedOrderDetails && (
          <div className="order-modal-content">
            <div className="order-modal-header-strip">
              <div>
                <span className="text-muted">Order Placed:</span> <strong>{selectedOrderDetails.date}</strong>
              </div>
              <div className="order-modal-badges">
                <OrderStatusBadge status={selectedOrderDetails.orderStatus} />
                <span className="payment-method-pill">{selectedOrderDetails.paymentMethod} ({selectedOrderDetails.paymentStatus})</span>
              </div>
            </div>

            <div className="order-modal-grid">
              <div className="order-modal-card">
                <h4>Customer & Shipping Details</h4>
                <p><strong>Name:</strong> {selectedOrderDetails.customerName}</p>
                <p><strong>Phone:</strong> {selectedOrderDetails.customerPhone || 'Not provided'}</p>
                <p><strong>Email:</strong> {selectedOrderDetails.customerEmail || 'Not provided'}</p>
                <p><strong>Address:</strong> {selectedOrderDetails.shippingAddress}</p>
              </div>

              <div className="order-modal-card">
                <h4>Logistics & Tracking</h4>
                <p><strong>Status:</strong> {selectedOrderDetails.orderStatus}</p>
                <p><strong>Courier:</strong> {selectedOrderDetails.courierName || 'Pending Assignment'}</p>
                <p><strong>Tracking No:</strong> {selectedOrderDetails.trackingId || 'Not yet dispatched'}</p>
                <button
                  className="admin-btn admin-btn--secondary admin-btn--sm"
                  style={{ marginTop: '8px' }}
                  onClick={() => handleOpenTrackingModal(selectedOrderDetails)}
                >
                  ✎ Edit Tracking Details
                </button>
              </div>
            </div>

            <div className="order-modal-items-section">
              <h4>Purchased Items ({selectedOrderDetails.items ? selectedOrderDetails.items.length : 1})</h4>
              <div className="order-modal-items-list">
                {selectedOrderDetails.items && selectedOrderDetails.items.map((item, idx) => (
                  <div key={idx} className="order-item-row">
                    <img
                      src={item.image || '/images/products/phulwari-choker-set.jpg'}
                      alt={item.name}
                      className="order-item-img"
                      onError={(e) => {
                        e.target.src = '/images/products/phulwari-choker-set.jpg';
                      }}
                    />
                    <div className="order-item-info">
                      <strong>{item.name}</strong>
                      <span className="text-muted">Variant: {item.variant || 'Standard'}</span>
                      <span className="text-muted">Qty: {item.quantity || 1} × ₹{item.price.toLocaleString('en-IN')}</span>
                    </div>
                    <strong className="order-item-total">
                      ₹{((item.price) * (item.quantity || 1)).toLocaleString('en-IN')}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="order-modal-total-bar">
                <span>Total Order Amount (incl. Taxes & Shipping):</span>
                <strong className="grand-total">₹{selectedOrderDetails.total.toLocaleString('en-IN')}</strong>
              </div>
            </div>

            <div className="modal-actions-footer">
              <button
                className="admin-btn admin-btn--primary"
                onClick={() => {
                  setSelectedOrderInvoice(selectedOrderDetails);
                }}
              >
                📄 Generate & Print Invoice
              </button>
              <button
                className="admin-btn admin-btn--secondary"
                onClick={() => setSelectedOrderDetails(null)}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Tracking Modal */}
      <Modal
        isOpen={!!trackingModalOrder}
        onClose={() => setTrackingModalOrder(null)}
        title={trackingModalOrder ? `Update Tracking: #${trackingModalOrder.orderId}` : ''}
        subtitle="Assign logistics carrier and package consignment tracking number"
        maxWidth="500px"
      >
        <form onSubmit={handleSaveTracking} className="admin-product-form">
          <div className="form-group">
            <label>Logistics Courier Partner *</label>
            <select
              value={trackingData.courierName}
              onChange={(e) => setTrackingData((prev) => ({ ...prev, courierName: e.target.value }))}
              className="admin-select"
            >
              <option value="BlueDart Express">BlueDart Express (Air)</option>
              <option value="DTDC Priority">DTDC Priority Logistics</option>
              <option value="Delhivery Surface">Delhivery Surface / Express</option>
              <option value="Shadowfax Local">Shadowfax Local Delivery</option>
              <option value="India Post SpeedPost">India Post SpeedPost</option>
            </select>
          </div>

          <div className="form-group">
            <label>Consignment / AWB Tracking ID *</label>
            <input
              type="text"
              required
              placeholder="e.g. BD-8829104 or DTDC-774910"
              value={trackingData.trackingId}
              onChange={(e) => setTrackingData((prev) => ({ ...prev, trackingId: e.target.value }))}
              className="admin-input"
            />
          </div>

          <div className="modal-actions-footer">
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={() => setTrackingModalOrder(null)}
            >
              Cancel
            </button>
            <button type="submit" className="admin-btn admin-btn--primary">
              Save Tracking
            </button>
          </div>
        </form>
      </Modal>

      {/* Printable Invoice Modal */}
      <InvoiceModal
        isOpen={!!selectedOrderInvoice}
        onClose={() => setSelectedOrderInvoice(null)}
        order={selectedOrderInvoice}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingOrderId}
        onClose={() => setDeletingOrderId(null)}
        onConfirm={() => {
          if (deletingOrderId) {
            deleteOrder(deletingOrderId);
            setDeletingOrderId(null);
          }
        }}
        title="Delete Order Record?"
        message={`Are you sure you want to permanently delete order #${deletingOrderId}? This will remove it from the admin history.`}
        confirmText="Yes, Delete Order"
        danger={true}
      />
    </div>
  );
};

export default OrderManagement;
