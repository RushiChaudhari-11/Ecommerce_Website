import React from 'react';
import { useShop } from '../../context/ShopContext';
import './WishlistDrawer.css';

const WishlistDrawer = ({ onSelectProduct }) => {
  const {
    wishlist,
    wishlistCount,
    isWishlistOpen,
    setIsWishlistOpen,
    toggleWishlist,
    moveWishlistToCart,
  } = useShop();

  if (!isWishlistOpen) return null;

  return (
    <div className="voylla-wishlist-overlay" onClick={() => setIsWishlistOpen(false)}>
      <aside
        className="voylla-wishlist-drawer"
        onClick={(e) => e.stopPropagation()}
        aria-label="My Wishlist"
      >
        {/* Header */}
        <div className="voylla-wishlist-header">
          <div className="voylla-wishlist-title-wrap">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="#c87b62" stroke="#c87b62" strokeWidth="1.5">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            <h3 className="voylla-wishlist-title">
              MY WISHLIST <span className="voylla-wishlist-count">({wishlistCount} {wishlistCount === 1 ? 'item' : 'items'})</span>
            </h3>
          </div>
          <button
            className="voylla-wishlist-close"
            onClick={() => setIsWishlistOpen(false)}
            aria-label="Close Wishlist"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="voylla-wishlist-body">
          {wishlist.length === 0 ? (
            <div className="voylla-wishlist-empty">
              <div className="voylla-wishlist-empty__icon">
                <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#dfa48e" strokeWidth="1.5">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </div>
              <h4>Your Wishlist is Empty</h4>
              <p>Explore our royal Kundan, earrings, rings and lab-grown diamonds, and tap the heart icon on pieces you love.</p>
              <button
                className="voylla-btn-explore"
                onClick={() => setIsWishlistOpen(false)}
              >
                DISCOVER JEWELLERY
              </button>
            </div>
          ) : (
            <ul className="voylla-wishlist-items-list">
              {wishlist.map((item) => (
                <li key={item.id} className="voylla-wishlist-item">
                  <div
                    className="voylla-wishlist-item__img-wrap"
                    onClick={() => {
                      setIsWishlistOpen(false);
                      if (onSelectProduct) onSelectProduct(item.id);
                    }}
                  >
                    <img src={item.image} alt={item.name} className="voylla-wishlist-item__img" />
                    {item.discount && (
                      <span className="voylla-wishlist-item__badge">-{item.discount}%</span>
                    )}
                  </div>

                  <div className="voylla-wishlist-item__details">
                    <div className="voylla-wishlist-item__top">
                      <span className="voylla-wishlist-item__cat">{item.category}</span>
                      <button
                        className="voylla-wishlist-item__remove"
                        onClick={() => toggleWishlist(item)}
                        title="Remove from wishlist"
                      >
                        ✕
                      </button>
                    </div>

                    <h4
                      className="voylla-wishlist-item__name"
                      onClick={() => {
                        setIsWishlistOpen(false);
                        if (onSelectProduct) onSelectProduct(item.id);
                      }}
                    >
                      {item.name}
                    </h4>

                    <div className="voylla-wishlist-item__pricing">
                      <span className="voylla-wishlist-item__price">
                        ₹{item.price.toLocaleString('en-IN')}
                      </span>
                      {item.originalPrice > item.price && (
                        <span className="voylla-wishlist-item__original">
                          ₹{item.originalPrice.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>

                    <button
                      className="voylla-btn-move-cart"
                      onClick={() => moveWishlistToCart(item)}
                    >
                      MOVE TO BAG
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
};

export default WishlistDrawer;
