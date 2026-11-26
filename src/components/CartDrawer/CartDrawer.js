import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import './CartDrawer.css';

const FREE_SHIPPING_THRESHOLD = 999;

const CartDrawer = ({ onSelectProduct }) => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    setIsCheckoutOpen,
    setCheckoutItem,
  } = useShop();

  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  if (!isCartOpen) return null;

  const freeShippingProgress = Math.min(
    100,
    (cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100
  );
  const amountNeededForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - cartSubtotal
  );

  const shippingFee = cartSubtotal >= FREE_SHIPPING_THRESHOLD || cartCount === 0 ? 0 : 99;
  const finalTotal = Math.max(0, cartSubtotal - appliedDiscount + shippingFee);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    const code = couponCode.trim().toUpperCase();

    if (code === 'VOYLLA10') {
      const discount = Math.round(cartSubtotal * 0.1);
      setAppliedDiscount(discount);
      setCouponSuccess(`Coupon applied! You saved ₹${discount.toLocaleString('en-IN')}`);
    } else if (code === 'FESTIVE15') {
      const discount = Math.round(cartSubtotal * 0.15);
      setAppliedDiscount(discount);
      setCouponSuccess(`Coupon applied! You saved ₹${discount.toLocaleString('en-IN')}`);
    } else {
      setCouponError('Invalid coupon code. Try VOYLLA10 for 10% off.');
    }
  };

  const handleProceedToCheckout = () => {
    setCheckoutItem(null); // Full cart checkout
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  return (
    <div className="voylla-cart-overlay" onClick={() => setIsCartOpen(false)}>
      <aside
        className="voylla-cart-drawer"
        onClick={(e) => e.stopPropagation()}
        aria-label="Shopping Bag"
      >
        {/* Header */}
        <div className="voylla-cart-header">
          <div className="voylla-cart-title-wrap">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#222" strokeWidth="2">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <h3 className="voylla-cart-title">
              SHOPPING BAG <span className="voylla-cart-count">({cartCount} {cartCount === 1 ? 'item' : 'items'})</span>
            </h3>
          </div>
          <button
            className="voylla-cart-close"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close Shopping Bag"
          >
            ✕
          </button>
        </div>

        {/* Free Shipping Progress Indicator */}
        <div className="voylla-cart-shipping-bar">
          {amountNeededForFreeShipping > 0 ? (
            <p className="voylla-shipping-text">
              Add <strong>₹{amountNeededForFreeShipping.toLocaleString('en-IN')}</strong> more for <strong>FREE Delivery!</strong>
            </p>
          ) : (
            <p className="voylla-shipping-text voylla-shipping-text--unlocked">
              🎉 <strong>Congratulations!</strong> You unlocked <strong>FREE Delivery!</strong>
            </p>
          )}
          <div className="voylla-shipping-track">
            <div
              className="voylla-shipping-fill"
              style={{ width: `${freeShippingProgress}%` }}
            />
          </div>
        </div>

        {/* Cart Items List / Empty State */}
        <div className="voylla-cart-body">
          {cart.length === 0 ? (
            <div className="voylla-cart-empty">
              <div className="voylla-cart-empty__icon">
                <svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="#dfa48e" strokeWidth="1.5">
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
              </div>
              <h4>Your Shopping Bag is Empty</h4>
              <p>Explore our handcrafted Jaipur jewellery, Kundan, and lab-grown diamonds.</p>
              <button
                className="voylla-btn-explore"
                onClick={() => setIsCartOpen(false)}
              >
                START SHOPPING
              </button>
            </div>
          ) : (
            <ul className="voylla-cart-items-list">
              {cart.map((item) => (
                <li key={item.cartKey} className="voylla-cart-item">
                  <div
                    className="voylla-cart-item__img-wrap"
                    onClick={() => {
                      setIsCartOpen(false);
                      if (onSelectProduct) onSelectProduct(item.id);
                    }}
                  >
                    <img src={item.image} alt={item.name} className="voylla-cart-item__img" />
                  </div>

                  <div className="voylla-cart-item__details">
                    <div className="voylla-cart-item__top">
                      <h4
                        className="voylla-cart-item__name"
                        onClick={() => {
                          setIsCartOpen(false);
                          if (onSelectProduct) onSelectProduct(item.id);
                        }}
                      >
                        {item.name}
                      </h4>
                      <button
                        className="voylla-cart-item__remove"
                        onClick={() => removeFromCart(item.cartKey)}
                        title="Remove item"
                      >
                        ✕
                      </button>
                    </div>

                    <p className="voylla-cart-item__variant">
                      <span>{item.variant}</span>
                    </p>

                    <div className="voylla-cart-item__bottom">
                      <div className="voylla-cart-qty">
                        <button
                          onClick={() => updateCartQuantity(item.cartKey, item.quantity - 1)}
                          aria-label="Decrease"
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          onClick={() => updateCartQuantity(item.cartKey, item.quantity + 1)}
                          aria-label="Increase"
                        >
                          +
                        </button>
                      </div>

                      <div className="voylla-cart-item__pricing">
                        <span className="voylla-cart-item__price">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                        {item.originalPrice > item.price && (
                          <span className="voylla-cart-item__original">
                            ₹{(item.originalPrice * item.quantity).toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer / Summary (if not empty) */}
        {cart.length > 0 && (
          <div className="voylla-cart-footer">
            {/* Promo Code Box */}
            <form onSubmit={handleApplyCoupon} className="voylla-coupon-form">
              <input
                type="text"
                placeholder="Discount Code (e.g. VOYLLA10)"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                className="voylla-coupon-input"
              />
              <button type="submit" className="voylla-coupon-btn">
                APPLY
              </button>
            </form>
            {couponSuccess && <p className="voylla-coupon-msg voylla-coupon-msg--success">{couponSuccess}</p>}
            {couponError && <p className="voylla-coupon-msg voylla-coupon-msg--error">{couponError}</p>}

            {/* Calculations Breakdown */}
            <div className="voylla-cart-breakdown">
              <div className="voylla-breakdown-row">
                <span>Subtotal:</span>
                <span>₹{cartSubtotal.toLocaleString('en-IN')}</span>
              </div>
              {appliedDiscount > 0 && (
                <div className="voylla-breakdown-row voylla-breakdown-row--discount">
                  <span>Coupon Discount:</span>
                  <span>- ₹{appliedDiscount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="voylla-breakdown-row">
                <span>Estimated Shipping:</span>
                <span>{shippingFee === 0 ? <strong style={{ color: '#27ae60' }}>FREE</strong> : `₹${shippingFee}`}</span>
              </div>
              <div className="voylla-breakdown-row voylla-breakdown-row--total">
                <strong>Grand Total:</strong>
                <strong>₹{finalTotal.toLocaleString('en-IN')}</strong>
              </div>
            </div>

            {/* Checkout CTA */}
            <button
              className="voylla-btn-checkout"
              onClick={handleProceedToCheckout}
            >
              PROCEED TO CHECKOUT • ₹{finalTotal.toLocaleString('en-IN')}
            </button>

            <p className="voylla-cart-trust-note">
              🔒 Safe & Secure 256-Bit SSL Checkout • 100% Genuine Certified Jewellery
            </p>
          </div>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;
