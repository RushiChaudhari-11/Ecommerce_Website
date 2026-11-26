import React, { useState, useEffect } from 'react';
import { useShop } from '../../context/ShopContext';
import './CheckoutModal.css';

const CheckoutModal = () => {
  const {
    cart,
    cartSubtotal,
    isCheckoutOpen,
    setIsCheckoutOpen,
    checkoutItem,
    clearCart,
    createOrder,
    customerUser,
  } = useShop();

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: 'Maharashtra',
    pincode: '',
    paymentMethod: 'cod',
  });

  useEffect(() => {
    if (customerUser) {
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || customerUser.displayName || '',
        email: prev.email || customerUser.email || '',
      }));
    }
  }, [customerUser]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(null);
  const [formError, setFormError] = useState('');

  if (!isCheckoutOpen) return null;

  // Items to checkout: single direct item (Buy Now) or entire cart
  const items = checkoutItem ? [checkoutItem] : cart;
  const subtotal = checkoutItem
    ? checkoutItem.price * checkoutItem.quantity
    : cartSubtotal;
  const shippingFee = subtotal >= 999 ? 0 : 99;
  const totalAmount = subtotal + shippingFee;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.fullName.trim()) {
      setFormError('Please enter your full name');
      return;
    }
    if (!formData.phone.trim() || formData.phone.length < 10) {
      setFormError('Please enter a valid 10-digit mobile number');
      return;
    }
    if (!formData.address.trim()) {
      setFormError('Please enter your delivery street address');
      return;
    }
    if (!formData.pincode.trim() || !/^\d{6}$/.test(formData.pincode.trim())) {
      setFormError('Please enter a valid 6-digit Indian pincode');
      return;
    }

    setIsSubmitting(true);

    try {
      const orderId = `VOY-${Math.floor(100000 + Math.random() * 900000)}`;
      const orderRecord = {
        orderId,
        date: new Date().toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        estimatedDelivery: '3 to 5 Business Days',
        items,
        total: totalAmount,
        subtotal,
        shippingFee,
        customerName: formData.fullName,
        customerPhone: formData.phone,
        customerEmail: formData.email,
        shippingAddress: `${formData.address}, ${formData.city || 'Mumbai'}, ${formData.state} - ${formData.pincode}`,
        address: `${formData.address}, ${formData.city || 'Mumbai'}, ${formData.state} - ${formData.pincode}`,
        paymentMethod: formData.paymentMethod.toUpperCase(),
      };

      if (createOrder) {
        await createOrder(orderRecord);
      }

      setOrderPlaced(orderRecord);
      clearCart();
    } catch (orderErr) {
      console.error('Error placing order:', orderErr);
      setFormError('Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsCheckoutOpen(false);
    setOrderPlaced(null);
  };

  return (
    <div className="voylla-checkout-overlay" onClick={handleClose}>
      <div
        className="voylla-checkout-modal"
        onClick={(e) => e.stopPropagation()}
        aria-label="Secure Checkout"
      >
        <button className="voylla-checkout-close" onClick={handleClose}>
          ✕
        </button>

        {orderPlaced ? (
          /* ================= ORDER SUCCESS CELEBRATION ================= */
          <div className="voylla-order-success">
            <div className="voylla-success-icon-wrap">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#27ae60" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>

            <span className="voylla-success-pill">ORDER CONFIRMED</span>
            <h2 className="voylla-success-title">Thank You for Your Order!</h2>
            <p className="voylla-success-desc">
              Your royal jewellery order has been placed successfully. A confirmation SMS & Email have been dispatched.
            </p>

            <div className="voylla-order-receipt">
              <div className="voylla-receipt-row">
                <span>Order Number:</span>
                <strong>#{orderPlaced.orderId}</strong>
              </div>
              <div className="voylla-receipt-row">
                <span>Estimated Delivery:</span>
                <strong>{orderPlaced.estimatedDelivery}</strong>
              </div>
              <div className="voylla-receipt-row">
                <span>Payment Mode:</span>
                <strong>{orderPlaced.paymentMethod}</strong>
              </div>
              <div className="voylla-receipt-row">
                <span>Delivery To:</span>
                <span className="voylla-receipt-addr">{orderPlaced.address}</span>
              </div>
              <div className="voylla-receipt-row voylla-receipt-row--total">
                <span>Amount Paid / COD:</span>
                <strong>₹{orderPlaced.total.toLocaleString('en-IN')}</strong>
              </div>
            </div>

            <button className="voylla-btn-continue" onClick={handleClose}>
              CONTINUE SHOPPING
            </button>
          </div>
        ) : (
          /* ================= CHECKOUT FORM ================= */
          <div className="voylla-checkout-content">
            <div className="voylla-checkout-head">
              <span className="voylla-checkout-badge">100% SECURE CHECKOUT</span>
              <h2 className="voylla-checkout-title">Delivery & Payment Details</h2>
            </div>

            {formError && (
              <div className="voylla-checkout-error">
                ⚠️ {formError}
              </div>
            )}

            <form onSubmit={handlePlaceOrder} className="voylla-checkout-form">
              {/* Shipping Address Inputs */}
              <div className="voylla-form-section">
                <h4 className="voylla-form-section__title">1. Shipping Address</h4>

                <div className="voylla-form-grid">
                  <div className="voylla-form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      name="fullName"
                      placeholder="e.g. Kunal Sharma"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="voylla-form-group">
                    <label>Mobile Number (for tracking) *</label>
                    <input
                      type="tel"
                      name="phone"
                      maxLength="10"
                      placeholder="e.g. 9876543210"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="voylla-form-group voylla-form-group--full">
                    <label>Email Address</label>
                    <input
                      type="email"
                      name="email"
                      placeholder="e.g. kunal@example.com"
                      value={formData.email}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="voylla-form-group voylla-form-group--full">
                    <label>Street Address / Flat / Landmark *</label>
                    <input
                      type="text"
                      name="address"
                      placeholder="House No., Street Name, Landmark"
                      value={formData.address}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="voylla-form-group">
                    <label>City *</label>
                    <input
                      type="text"
                      name="city"
                      placeholder="e.g. Jaipur / Mumbai"
                      value={formData.city}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="voylla-form-group">
                    <label>Pincode *</label>
                    <input
                      type="text"
                      name="pincode"
                      maxLength="6"
                      placeholder="e.g. 400001"
                      value={formData.pincode}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="voylla-form-section">
                <h4 className="voylla-form-section__title">2. Select Payment Method</h4>

                <div className="voylla-payment-options">
                  <label className={`voylla-pay-option ${formData.paymentMethod === 'cod' ? 'voylla-pay-option--active' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={formData.paymentMethod === 'cod'}
                      onChange={handleInputChange}
                    />
                    <div className="voylla-pay-text">
                      <strong>Cash on Delivery (COD)</strong>
                      <span>Pay at doorstep with cash or UPI</span>
                    </div>
                  </label>

                  <label className={`voylla-pay-option ${formData.paymentMethod === 'upi' ? 'voylla-pay-option--active' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="upi"
                      checked={formData.paymentMethod === 'upi'}
                      onChange={handleInputChange}
                    />
                    <div className="voylla-pay-text">
                      <strong>UPI (Google Pay, PhonePe, Paytm)</strong>
                      <span>Fast & 100% Secure Instant Transfer</span>
                    </div>
                  </label>

                  <label className={`voylla-pay-option ${formData.paymentMethod === 'card' ? 'voylla-pay-option--active' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="card"
                      checked={formData.paymentMethod === 'card'}
                      onChange={handleInputChange}
                    />
                    <div className="voylla-pay-text">
                      <strong>Credit / Debit Card / Net Banking</strong>
                      <span>Visa, MasterCard, RuPay, Amex</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Order Summary & Submit Button */}
              <div className="voylla-checkout-summary">
                <div className="voylla-summary-items">
                  {items.map((item) => (
                    <div key={item.cartKey} className="voylla-summary-item-row">
                      <span>{item.name} (x{item.quantity})</span>
                      <strong>₹{(item.price * item.quantity).toLocaleString('en-IN')}</strong>
                    </div>
                  ))}
                  <div className="voylla-summary-item-row">
                    <span>Delivery:</span>
                    <span>{shippingFee === 0 ? <strong style={{ color: '#27ae60' }}>FREE</strong> : `₹${shippingFee}`}</span>
                  </div>
                </div>

                <div className="voylla-checkout-total-row">
                  <span>Total Payable:</span>
                  <span className="voylla-total-price">₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>

                <button
                  type="submit"
                  className="voylla-btn-confirm-order"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'PLACING YOUR ORDER...' : `CONFIRM & PLACE ORDER • ₹${totalAmount.toLocaleString('en-IN')}`}
                </button>

                <p className="voylla-checkout-guarantee">
                  🛡️ 15-Day Hassle-Free Returns • 100% Genuine Certified Jewellery • Safe Delivery
                </p>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default CheckoutModal;
