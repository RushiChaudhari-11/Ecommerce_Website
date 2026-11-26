import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './ProductGrid.css';

gsap.registerPlugin(ScrollTrigger);

const StarRating = ({ rating }) => {
  return (
    <div className="stars">
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} className={`star ${i <= Math.floor(rating) ? 'star--filled' : i - 0.5 <= rating ? 'star--half' : ''}`}>
          ★
        </span>
      ))}
    </div>
  );
};

const ProductCard = ({ product }) => {
  const [wishlisted, setWishlisted] = useState(product.isWishlisted);
  const [addedToCart, setAddedToCart] = useState(false);
  const cardRef = useRef(null);

  const handleAddToCart = (e) => {
    e.preventDefault();
    setAddedToCart(true);
    gsap.fromTo(e.currentTarget,
      { scale: 1 },
      { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1, ease: 'power2.inOut' }
    );
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setWishlisted(!wishlisted);
    gsap.fromTo(e.currentTarget,
      { scale: 1 },
      { scale: 1.3, duration: 0.2, yoyo: true, repeat: 1, ease: 'back.out(2)' }
    );
  };

  return (
    <div className="product-card" ref={cardRef}>
      <a href="#" className="product-card__link">
        {/* Image */}
        <div className="product-card__image-wrapper">
          <img
            src={product.image}
            alt={product.name}
            className="product-card__image"
            loading="lazy"
          />
          {product.badge && (
            <span className={`product-card__badge badge--${product.badge.toLowerCase()}`}>
              {product.badge}
            </span>
          )}
          {product.discount > 0 && (
            <span className="product-card__discount">-{product.discount}%</span>
          )}

          {/* Quick Actions Overlay */}
          <div className="product-card__actions">
            <button
              className={`action-wishlist ${wishlisted ? 'action-wishlist--active' : ''}`}
              onClick={handleWishlist}
              aria-label="Add to wishlist"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill={wishlisted ? '#c8a96e' : 'none'} stroke={wishlisted ? '#c8a96e' : 'currentColor'} strokeWidth="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            </button>
            <button className="action-quick-view" aria-label="Quick view">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="product-card__info">
          <h3 className="product-card__name">{product.name}</h3>

          <div className="product-card__rating">
            <StarRating rating={product.rating} />
            <span className="product-card__reviews">({product.reviews})</span>
          </div>

          <div className="product-card__pricing">
            <span className="product-card__price">₹{product.price.toLocaleString()}</span>
            <span className="product-card__original">₹{product.originalPrice.toLocaleString()}</span>
            <span className="product-card__save">{product.discount}% off</span>
          </div>

          <button
            className={`product-card__cart-btn ${addedToCart ? 'product-card__cart-btn--added' : ''}`}
            onClick={handleAddToCart}
          >
            {addedToCart ? '✓ Added to Cart' : 'Add to Cart'}
          </button>
        </div>
      </a>
    </div>
  );
};

const ProductGrid = ({ title, subtitle, products, viewAllLink = '#' }) => {
  const sectionRef = useRef(null);
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    const cards = sectionRef.current?.querySelectorAll('.product-card');
    if (!cards) return;

    gsap.fromTo(cards,
      { y: 60, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        }
      }
    );
  }, []);

  return (
    <section className="product-section" ref={sectionRef}>
      <div className="container">
        <div className="section-header">
          <p className="section-subtitle">{subtitle}</p>
          <h2 className="section-title">{title}</h2>
          <div className="gold-divider"></div>
        </div>

        <div className="products-grid">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="product-section__footer">
          <a href={viewAllLink} className="btn-view-all">
            View All Products
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
};

export default ProductGrid;
