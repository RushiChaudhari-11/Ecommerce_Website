import React, { useRef, useState, useEffect } from 'react';
import './CategoryGrid.css';
import { categories } from '../../data/homeData';

const CategoryGrid = ({ onSelectCategory }) => {
  const scrollContainerRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScrollability = () => {
    const el = scrollContainerRef.current;
    if (el) {
      setCanScrollLeft(el.scrollLeft > 10);
      setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScrollability();
    const el = scrollContainerRef.current;
    if (el) {
      el.addEventListener('scroll', checkScrollability, { passive: true });
      window.addEventListener('resize', checkScrollability);
    }
    return () => {
      if (el) el.removeEventListener('scroll', checkScrollability);
      window.removeEventListener('resize', checkScrollability);
    };
  }, []);

  const handleScroll = (direction) => {
    const el = scrollContainerRef.current;
    if (el) {
      const scrollAmount = direction === 'left' ? -380 : 380;
      el.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const handleCategoryClick = (cat, e) => {
    e.preventDefault();
    if (onSelectCategory) {
      onSelectCategory(cat.name);
    }
  };

  return (
    <section className="voylla-cat-scroll-section" aria-label="Browse by Category">
      <div className="voylla-cat-scroll-wrapper">
        {/* Left Scroll Arrow */}
        <button
          className={`voylla-cat-arrow voylla-cat-arrow--left ${canScrollLeft ? 'voylla-cat-arrow--visible' : ''}`}
          onClick={() => handleScroll('left')}
          aria-label="Scroll left"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#222" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        {/* Single-Line Horizontal Scroll Track */}
        <div className="voylla-cat-track" ref={scrollContainerRef}>
          {categories.map((cat) => (
            <div
              role="button"
              tabIndex={0}
              onClick={(e) => handleCategoryClick(cat, e)}
              key={cat.id}
              className="voylla-cat-item"
              title={`Shop ${cat.name}`}
              style={{ cursor: 'pointer' }}
            >
              <div className="voylla-cat-item__img-box">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="voylla-cat-item__img"
                  loading="lazy"
                />
              </div>
              <span className="voylla-cat-item__title">{cat.name}</span>
            </div>
          ))}
        </div>

        {/* Right Scroll Arrow */}
        <button
          className={`voylla-cat-arrow voylla-cat-arrow--right ${canScrollRight ? 'voylla-cat-arrow--visible' : ''}`}
          onClick={() => handleScroll('right')}
          aria-label="Scroll right"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#222" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    </section>
  );
};

export default CategoryGrid;
