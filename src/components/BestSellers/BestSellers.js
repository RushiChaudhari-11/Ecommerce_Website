import React, { useState, useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './BestSellers.css';
import { useShop } from '../../context/ShopContext';

gsap.registerPlugin(ScrollTrigger);

const categoriesList = ['ALL', 'EARRINGS', 'RINGS', 'NECKLACES', 'PENDANTS', 'BANGLES'];

const BestSellers = ({ onSelectProduct }) => {
  const sectionRef = useRef(null);
  const scrollRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [addedItems, setAddedItems] = useState({});

  const { allProducts, addToCart, toggleWishlist, isInWishlist } = useShop();

  useEffect(() => {
    const cards = sectionRef.current?.querySelectorAll('.voylla-product-card');
    if (!cards || cards.length === 0) return;

    gsap.fromTo(
      cards,
      { y: 30, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.5,
        stagger: 0.05,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 85%',
          once: true,
        },
      }
    );
  }, [activeCategory]);

  const handleAddToCart = (item, e) => {
    e.preventDefault();
    addToCart(item, 1);
    setAddedItems((prev) => ({ ...prev, [item.id]: true }));
    setTimeout(() => {
      setAddedItems((prev) => ({ ...prev, [item.id]: false }));
    }, 2000);
  };

  const scroll = (direction) => {
    if (scrollRef.current) {
      const offset = direction === 'left' ? -380 : 380;
      scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  // Use live allProducts strictly from Firestore
  const sourceProducts = allProducts || [];

  // Filter products by selected tab
  const filteredProducts = sourceProducts.filter((item) => {
    if (activeCategory === 'ALL') return true;
    const cat = (item.category || '').toLowerCase();
    if (activeCategory === 'EARRINGS') return cat.includes('earring');
    if (activeCategory === 'RINGS') return cat.includes('ring');
    if (activeCategory === 'NECKLACES') return cat.includes('necklace') || cat.includes('set');
    if (activeCategory === 'PENDANTS') return cat.includes('pendant');
    if (activeCategory === 'BANGLES') return cat.includes('bangle') || cat.includes('bracelet');
    return true;
  });

  return (
    <section className="voylla-bestsellers-section" ref={sectionRef} aria-label="Best Sellers">
      <div className="voylla-bestsellers-container">
        {/* Section Header with voylla terracotta title and hairline accents */}
        <div className="voylla-bestsellers__header">
          <div className="voylla-bestsellers__title-wrap">
            <span className="voylla-bs-line" aria-hidden="true" />
            <h2 className="voylla-bestsellers__title">BEST SELLERS</h2>
            <span className="voylla-bs-line" aria-hidden="true" />
          </div>

          {/* Category Filter Pills */}
          <div className="voylla-bestsellers__filters" role="tablist">
            {categoriesList.map((cat) => (
              <button
                key={cat}
                role="tab"
                aria-selected={activeCategory === cat}
                className={`voylla-bs-filter-btn ${activeCategory === cat ? 'voylla-bs-filter-btn--active' : ''}`}
                onClick={() => {
                  setActiveCategory(cat);
                  if (scrollRef.current) scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Carousel Wrapper */}
        <div className="voylla-bestsellers__carousel-wrap">
          {/* Left Arrow Button */}
          <button
            className="voylla-bs-arrow voylla-bs-arrow--prev"
            onClick={() => scroll('left')}
            aria-label="Previous products"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#222" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          {/* Product Track Container */}
          <div className="voylla-bestsellers__grid" ref={scrollRef}>
            {filteredProducts.map((item) => {
              const isWishlisted = isInWishlist(item.id);
              const isAdded = !!addedItems[item.id];

              return (
                <div key={item.id} className="voylla-product-card">
                  {/* Image Area with Badge & Wishlist */}
                  <div className="voylla-product-card__img-box">
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => onSelectProduct && onSelectProduct(item.id)}
                      className="voylla-product-card__img-link"
                      style={{ cursor: 'pointer' }}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="voylla-product-card__img"
                        loading="lazy"
                      />
                    </div>

                    {/* Discount Badge (-40%) */}
                    <span className="voylla-product-card__discount">
                      - {item.discount}%
                    </span>

                    {/* Wishlist Heart */}
                    <button
                      className={`voylla-product-card__wishlist ${isWishlisted ? 'voylla-product-card__wishlist--active' : ''}`}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleWishlist(item);
                      }}
                      aria-label="Add to wishlist"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill={isWishlisted ? '#c87b62' : 'none'} stroke={isWishlisted ? '#c87b62' : '#555'} strokeWidth="1.8">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                      </svg>
                    </button>
                  </div>

                  {/* Product Info */}
                  <div className="voylla-product-card__info">
                    <h3
                      role="button"
                      tabIndex={0}
                      onClick={() => onSelectProduct && onSelectProduct(item.id)}
                      className="voylla-product-card__name"
                      style={{ cursor: 'pointer', margin: '0 0 8px 0' }}
                      title={item.name}
                    >
                      {item.name}
                    </h3>

                    {/* Pricing */}
                    <div className="voylla-product-card__pricing">
                      <span className="voylla-product-card__original-price">
                        ₹{item.originalPrice.toLocaleString('en-IN')}
                      </span>
                      <span className="voylla-product-card__current-price">
                        ₹{item.price.toLocaleString('en-IN')}
                      </span>
                    </div>

                    {/* CTA Button */}
                    <button
                      className={`voylla-product-card__btn ${isAdded ? 'voylla-product-card__btn--added' : ''}`}
                      onClick={(e) => handleAddToCart(item, e)}
                    >
                      {isAdded ? '✓ ADDED' : item.buttonText}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Arrow Button */}
          <button
            className="voylla-bs-arrow voylla-bs-arrow--next"
            onClick={() => scroll('right')}
            aria-label="Next products"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#222" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
};

export default BestSellers;
