import React from 'react';
import Modal from './Modal';
import './AdminComponents.css';

export const InvoiceModal = ({ isOpen, onClose, order }) => {
  if (!isOpen || !order) return null;

  const handlePrint = () => {
    window.print();
  };

  const invoiceNum = `INV-2026-${order.orderId.replace('VOY-', '')}`;
  const subtotal = order.subtotal || order.total;
  const shippingFee = order.shippingFee || 0;
  const discount = order.discount || 0;
  const total = order.total;

  // 3% GST computation (Jaipur origin)
  const taxableVal = Math.round(subtotal / 1.03);
  const gstAmount = subtotal - taxableVal;
  const cgst = (gstAmount / 2).toFixed(2);
  const sgst = (gstAmount / 2).toFixed(2);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Tax Invoice & Order Receipt" maxWidth="780px">
      <div className="admin-invoice-print-wrapper" id="adminInvoiceDocument">
        {/* Invoice Top Actions */}
        <div className="invoice-action-bar no-print">
          <span className="invoice-meta-badge">Status: {order.orderStatus}</span>
          <div className="invoice-action-btns">
            <button className="admin-btn admin-btn--primary" onClick={handlePrint}>
              🖨️ Print / Save as PDF
            </button>
            <button className="admin-btn admin-btn--secondary" onClick={onClose}>
              Close
            </button>
          </div>
        </div>

        {/* Printable Paper Canvas */}
        <div className="invoice-paper">
          <div className="invoice-header">
            <div className="invoice-brand">
              <h1 className="invoice-brand-title">VOYLLA</h1>
              <p className="invoice-brand-tagline">Fine Jaipur Heritage Jewellery</p>
              <p className="invoice-brand-address">
                Voylla Fashions Pvt. Ltd.<br />
                B-14, Epip, Sitapura Industrial Area, Jaipur - 302022<br />
                GSTIN: 08AAACV4982K1ZU | support@voylla.com
              </p>
            </div>
            <div className="invoice-title-block">
              <h2 className="invoice-doc-name">TAX INVOICE</h2>
              <div className="invoice-doc-detail">
                <div><strong>Invoice No:</strong> {invoiceNum}</div>
                <div><strong>Order ID:</strong> #{order.orderId}</div>
                <div><strong>Date:</strong> {order.date}</div>
                <div><strong>Payment:</strong> {order.paymentMethod} ({order.paymentStatus})</div>
              </div>
            </div>
          </div>

          <div className="invoice-addresses-grid">
            <div className="invoice-address-box">
              <h4>Billed & Shipped To:</h4>
              <p className="customer-name"><strong>{order.customerName}</strong></p>
              <p>{order.shippingAddress}</p>
              <p>Phone: {order.customerPhone || 'N/A'}</p>
              <p>Email: {order.customerEmail || 'N/A'}</p>
            </div>
            <div className="invoice-shipping-box">
              <h4>Logistics & Dispatch:</h4>
              <p><strong>Courier:</strong> {order.courierName || 'BlueDart Air Express'}</p>
              <p><strong>Tracking No:</strong> {order.trackingId || 'Generated on Dispatch'}</p>
              <p><strong>Place of Supply:</strong> {order.shippingAddress ? order.shippingAddress.split(',').slice(-2)[0] : 'State'}</p>
              <p><strong>Dispatch Hub:</strong> Jaipur Heritage Center</p>
            </div>
          </div>

          {/* Items Table */}
          <table className="invoice-items-table">
            <thead>
              <tr>
                <th style={{ width: '5%' }}>#</th>
                <th style={{ width: '45%' }}>Item Description & Variant</th>
                <th style={{ width: '15%' }}>HSN Code</th>
                <th style={{ width: '10%' }} className="text-center">Qty</th>
                <th style={{ width: '12%' }} className="text-right">Unit Price</th>
                <th style={{ width: '13%' }} className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {order.items && order.items.map((item, idx) => (
                <tr key={idx}>
                  <td>{idx + 1}</td>
                  <td>
                    <div className="invoice-item-desc">
                      <strong>{item.name}</strong>
                      <span className="invoice-item-variant">Variant: {item.variant || 'Standard'}</span>
                    </div>
                  </td>
                  <td>71131120</td>
                  <td className="text-center">{item.quantity || 1}</td>
                  <td className="text-right">₹{item.price.toLocaleString('en-IN')}</td>
                  <td className="text-right">₹{((item.price) * (item.quantity || 1)).toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Financial Breakdown */}
          <div className="invoice-financials">
            <div className="invoice-notes">
              <p><strong>Terms & Conditions:</strong></p>
              <p>1. Authentic 925 silver & 22k micron gold plated handcrafted jewellery.</p>
              <p>2. Keep away from water, perfumes and chemicals.</p>
              <p>3. 7-day return policy valid in original intact packaging with tags.</p>
            </div>

            <div className="invoice-summary-box">
              <div className="summary-row">
                <span>Taxable Value:</span>
                <span>₹{taxableVal.toLocaleString('en-IN')}</span>
              </div>
              <div className="summary-row">
                <span>CGST (1.5%):</span>
                <span>₹{cgst}</span>
              </div>
              <div className="summary-row">
                <span>SGST (1.5%):</span>
                <span>₹{sgst}</span>
              </div>
              <div className="summary-row">
                <span>Shipping & Packaging:</span>
                <span>{shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}</span>
              </div>
              {discount > 0 && (
                <div className="summary-row discount-row">
                  <span>Discount Applied:</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="summary-row total-row">
                <strong>Grand Total:</strong>
                <strong>₹{total.toLocaleString('en-IN')}</strong>
              </div>
            </div>
          </div>

          <div className="invoice-footer">
            <div className="invoice-signatory">
              <div className="sign-line" />
              <p>Authorized Signatory</p>
              <p className="sign-sub">Voylla Fashions Jaipur</p>
            </div>
            <div className="invoice-watermark">
              <span>Thank you for choosing Voylla. Celebrate Your Royalty!</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default InvoiceModal;
