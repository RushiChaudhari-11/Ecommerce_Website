import React, { useState, useMemo, useEffect, useRef } from 'react';
import Header from '../components/Header/Header';
import ServiceBar from '../components/ServiceBar/ServiceBar';
import Footer from '../components/Footer/Footer';
import { preciousFilterOptions } from '../data/preciousData';
import { useShop } from '../context/ShopContext';
import './VoyllaPreciousPage.css';

const VoyllaPreciousPage = ({
  onNavigateHome,
  onNavigateWomen,
  onNavigateMen,
  onNavigateBestSellers,
  onSelectProduct,
  initialCategory = 'All',
  initialFinish = 'All',
  initialSearch = '',
}) => {
  const { allProducts, addToCart, toggleWishlist, isInWishlist } = useShop();

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || 'All');
  const [selectedFinish, setSelectedFinish] = useState(initialFinish || 'All');
  const [selectedClarity, setSelectedClarity] = useState('All');
  const [selectedPriceRange, setSelectedPriceRange] = useState('All Prices');
  const [searchFilter, setSearchFilter] = useState(initialSearch || '');
  const [sortBy, setSortBy] = useState('featured');
  const [gridColumns, setGridColumns] = useState(4); // 3 or 4 columns
  const [addedItems, setAddedItems] = useState({});
  const [visibleCount, setVisibleCount] = useState(12);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [isDesktopFilterOpen, setIsDesktopFilterOpen] = useState(true);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const sortRef = useRef(null);

  // Lock body scroll when mobile filter drawer is open
  useEffect(() => {
    if (isMobileFilterOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileFilterOpen]);

  // Close sort dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setIsSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Scroll to top and sync initial filters
  useEffect(() => {
    window.scrollTo(0, 0);
    if (initialCategory) setSelectedCategory(initialCategory);
    if (initialFinish) setSelectedFinish(initialFinish);
    if (initialSearch !== undefined) setSearchFilter(initialSearch);
  }, [initialCategory, initialFinish, initialSearch]);

  // Add to Cart Action
  const handleAddToCart = (product, e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    setAddedItems((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedItems((prev) => ({ ...prev, [product.id]: false }));
    }, 2000);
  };

  // Live products strictly from Firestore (allProducts)
  const basePreciousProducts = useMemo(() => {
    if (!allProducts || allProducts.length === 0) return [];
    return allProducts.filter(
      (p) => p.isPrecious || p.category === 'Lab Grown Diamonds' || p.category === 'Silver Jewellery' || Number(p.id) >= 200
    );
  }, [allProducts]);

  // Filter and Sort Logic
  const filteredProducts = useMemo(() => {
    let result = [...basePreciousProducts];

    // Filter by category
    if (selectedCategory !== 'All') {
      result = result.filter(
        (p) =>
          p.category &&
          (p.category.trim().toLowerCase() === selectedCategory.trim().toLowerCase() ||
           p.category.toLowerCase().includes(selectedCategory.toLowerCase()) ||
           selectedCategory.toLowerCase().includes(p.category.toLowerCase()))
      );
    }

    // Filter by search / keyword from dropdown
    if (searchFilter) {
      const q = searchFilter.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.category && p.category.toLowerCase().includes(q)) ||
          (p.finish && p.finish.toLowerCase().includes(q))
      );
    }

    // Filter by finish
    if (selectedFinish !== 'All') {
      result = result.filter(
        (p) => p.finish.toLowerCase() === selectedFinish.toLowerCase()
      );
    }

    // Filter by clarity
    if (selectedClarity !== 'All') {
      result = result.filter(
        (p) => p.clarity.toLowerCase() === selectedClarity.toLowerCase()
      );
    }

    // Filter by price
    const priceRule = preciousFilterOptions.priceRanges.find(
      (pr) => pr.label === selectedPriceRange
    );
    if (priceRule && selectedPriceRange !== 'All Prices') {
      result = result.filter(
        (p) => p.price >= priceRule.min && p.price <= priceRule.max
      );
    }

    // Sorting
    if (sortBy === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'bestselling') {
      result.sort((a, b) => b.reviewsCount - a.reviewsCount);
    } else if (sortBy === 'newest') {
      result.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    }

    return result;
  }, [selectedCategory, selectedFinish, selectedClarity, selectedPriceRange, sortBy, searchFilter]);

  // Count active filters
  const activeFiltersCount =
    (selectedCategory !== 'All' ? 1 : 0) +
    (selectedFinish !== 'All' ? 1 : 0) +
    (selectedClarity !== 'All' ? 1 : 0) +
    (selectedPriceRange !== 'All Prices' ? 1 : 0);

  const resetAllFilters = () => {
    setSelectedCategory('All');
    setSelectedFinish('All');
    setSelectedClarity('All');
    setSelectedPriceRange('All Prices');
    setSortBy('featured');
  };

  const displayedProducts = filteredProducts.slice(0, visibleCount);

  return (
    <div className="voylla-precious-page">
      {/* Main Voylla Header */}
      <Header
        currentRoute="precious"
        onSelectProduct={onSelectProduct}
        onNavigate={(r, filterObj) => {
          if (r === 'precious') {
            if (filterObj) {
              if (filterObj.category) setSelectedCategory(filterObj.category);
              if (filterObj.finish) setSelectedFinish(filterObj.finish);
              if (filterObj.search !== undefined) setSearchFilter(filterObj.search);
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else if (r === 'home') {
            onNavigateHome();
          } else if (r === 'women') {
            if (onNavigateWomen) onNavigateWomen(filterObj);
          } else if (r === 'men') {
            if (onNavigateMen) onNavigateMen(filterObj);
          } else if (r === 'bestsellers') {
            if (onNavigateBestSellers) onNavigateBestSellers();
          }
        }}
      />

      {/* Breadcrumb Navigation */}
      <div className="voylla-breadcrumb-strip">
        <div className="voylla-precious-container">
          <nav className="voylla-breadcrumbs" aria-label="Breadcrumbs">
            <button onClick={onNavigateHome} className="voylla-breadcrumb-link">
              Home
            </button>
            <span className="voylla-breadcrumb-sep">/</span>
            <span className="voylla-breadcrumb-link">Collections</span>
            <span className="voylla-breadcrumb-sep">/</span>
            <span className="voylla-breadcrumb-current">Voylla Precious</span>
          </nav>
          <span className="voylla-breadcrumb-count">
            (Showing {filteredProducts.length} Lab Grown Diamond & 925 Silver Pieces)
          </span>
        </div>
      </div>

      {/* Main Catalog Section: Sidebar Filters + Products Grid */}
      <div className="voylla-catalog-section">
        {/* Mobile Filter Backdrop */}
        {isMobileFilterOpen && (
          <div
            className="voylla-filter-backdrop"
            onClick={() => setIsMobileFilterOpen(false)}
            aria-label="Close filter drawer overlay"
          />
        )}

        <div className={`voylla-precious-container voylla-catalog-layout ${!isDesktopFilterOpen ? 'voylla-catalog-layout--full' : ''}`}>
          {/* Filter Sidebar (Desktop Sticky / Mobile Slide-in Drawer) */}
          <aside className={`voylla-filter-sidebar ${isMobileFilterOpen ? 'voylla-filter-sidebar--open' : ''} ${!isDesktopFilterOpen ? 'voylla-filter-sidebar--desktop-hidden' : ''}`}>
            {/* Sticky Header with Title, Badge, Clear and FIXED CLOSE BUTTON */}
            <div className="voylla-filter-sidebar__header">
              <div className="voylla-filter-title-wrap">
                <svg className="voylla-filter-header-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                </svg>
                <h3 className="voylla-filter-sidebar__title">FILTERS</h3>
                {activeFiltersCount > 0 && (
                  <span className="voylla-filter-badge">{activeFiltersCount}</span>
                )}
              </div>

              <div className="voylla-filter-header-actions">
                {activeFiltersCount > 0 && (
                  <button className="voylla-clear-btn" onClick={resetAllFilters} type="button">
                    Clear All
                  </button>
                )}
                {/* Fixed-position Close Button in both responsive mobile view and desktop view */}
                <button
                  className="voylla-filter-close-btn"
                  onClick={() => {
                    setIsMobileFilterOpen(false);
                    setIsDesktopFilterOpen(false);
                  }}
                  aria-label="Close filters"
                  title="Close filters"
                  type="button"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Filter Content Scrollable Body */}
            <div className="voylla-filter-sidebar__body">
              {/* Filter Group: Category */}
              <div className="voylla-filter-group">
                <h4 className="voylla-filter-group__heading">Precious Category</h4>
                <div className="voylla-filter-options">
                  {preciousFilterOptions.categories.map((cat) => (
                    <label key={cat} className="voylla-filter-checkbox">
                      <input
                        type="radio"
                        name="preciousFilterCategory"
                        checked={selectedCategory === cat}
                        onChange={() => setSelectedCategory(cat)}
                      />
                      <span className="voylla-custom-radio" />
                      <span className="voylla-filter-label">{cat}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Filter Group: Price Range */}
              <div className="voylla-filter-group">
                <h4 className="voylla-filter-group__heading">Price</h4>
                <div className="voylla-filter-options">
                  {preciousFilterOptions.priceRanges.map((pr) => (
                    <label key={pr.label} className="voylla-filter-checkbox">
                      <input
                        type="radio"
                        name="preciousFilterPrice"
                        checked={selectedPriceRange === pr.label}
                        onChange={() => setSelectedPriceRange(pr.label)}
                      />
                      <span className="voylla-custom-radio" />
                      <span className="voylla-filter-label">{pr.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Filter Group: Precious Metal Finish */}
              <div className="voylla-filter-group">
                <h4 className="voylla-filter-group__heading">Silver & Vermeil Finish</h4>
                <div className="voylla-filter-options">
                  {preciousFilterOptions.finishes.map((fin) => (
                    <label key={fin} className="voylla-filter-checkbox">
                      <input
                        type="radio"
                        name="preciousFilterFinish"
                        checked={selectedFinish === fin}
                        onChange={() => setSelectedFinish(fin)}
                      />
                      <span className="voylla-custom-radio" />
                      <span className="voylla-filter-label">{fin}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Filter Group: Diamond Clarity & Cut */}
              <div className="voylla-filter-group">
                <h4 className="voylla-filter-group__heading">Diamond Setting & Clarity</h4>
                <div className="voylla-filter-options">
                  {preciousFilterOptions.diamondClarity.map((cla) => (
                    <label key={cla} className="voylla-filter-checkbox">
                      <input
                        type="radio"
                        name="preciousFilterClarity"
                        checked={selectedClarity === cla}
                        onChange={() => setSelectedClarity(cla)}
                      />
                      <span className="voylla-custom-radio" />
                      <span className="voylla-filter-label">{cla}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Mobile Fixed Bottom Action Bar */}
            <div className="voylla-mobile-filter-footer">
              <button
                type="button"
                className="voylla-mobile-filter-footer-clear"
                onClick={resetAllFilters}
                disabled={activeFiltersCount === 0}
              >
                Reset
              </button>
              <button
                type="button"
                className="voylla-mobile-filter-footer-apply"
                onClick={() => setIsMobileFilterOpen(false)}
              >
                Apply ({filteredProducts.length})
              </button>
            </div>
          </aside>

          {/* Catalog Right Area */}
          <main className="voylla-catalog-content">
            {/* Top Toolbar: Items Count, Active Tags, Grid Switcher & Sorting */}
            <div className="voylla-catalog-toolbar">
              <div className="voylla-toolbar-left">
                {/* Filter Toggle Button (Desktop & Mobile) */}
                <button
                  className="voylla-filter-toggle-btn voylla-mobile-filter-btn"
                  onClick={() => {
                    if (window.innerWidth <= 992) {
                      setIsMobileFilterOpen(true);
                    } else {
                      setIsDesktopFilterOpen((prev) => !prev);
                    }
                  }}
                  type="button"
                  aria-label="Toggle Filters"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="4" y1="21" x2="4" y2="14" />
                    <line x1="4" y1="10" x2="4" y2="3" />
                    <line x1="12" y1="21" x2="12" y2="12" />
                    <line x1="12" y1="8" x2="12" y2="3" />
                    <line x1="20" y1="21" x2="20" y2="16" />
                    <line x1="20" y1="12" x2="20" y2="3" />
                    <line x1="1" y1="14" x2="7" y2="14" />
                    <line x1="9" y1="8" x2="15" y2="8" />
                    <line x1="17" y1="16" x2="23" y2="16" />
                  </svg>
                  <span>{isDesktopFilterOpen ? 'Filters' : 'Show Filters'}</span>
                  {activeFiltersCount > 0 && (
                    <span className="voylla-filter-badge">{activeFiltersCount}</span>
                  )}
                </button>

                <span className="voylla-results-count">
                  Showing <strong>{displayedProducts.length}</strong> of{' '}
                  <strong>{filteredProducts.length}</strong> Precious Pieces
                </span>
              </div>

              <div className="voylla-toolbar-right">
                {/* Grid Density Switcher (Desktop) */}
                <div className="voylla-grid-switcher" aria-label="Grid layout switcher">
                  <button
                    className={`voylla-grid-switch-btn ${gridColumns === 3 ? 'voylla-grid-switch-btn--active' : ''}`}
                    onClick={() => setGridColumns(3)}
                    title="3 Columns"
                  >
                    <span></span><span></span><span></span>
                  </button>
                  <button
                    className={`voylla-grid-switch-btn ${gridColumns === 4 ? 'voylla-grid-switch-btn--active' : ''}`}
                    onClick={() => setGridColumns(4)}
                    title="4 Columns"
                  >
                    <span></span><span></span><span></span><span></span>
                  </button>
                </div>

                {/* Custom Responsive Sort Dropdown (Right-aligned, never spills out of viewport) */}
                <div className="voylla-sort-box" ref={sortRef}>
                  <button
                    type="button"
                    className={`voylla-sort-trigger ${isSortOpen ? 'voylla-sort-trigger--open' : ''}`}
                    onClick={() => setIsSortOpen(!isSortOpen)}
                    aria-label="Sort options"
                    aria-expanded={isSortOpen}
                  >
                    <span className="voylla-sort-label">Sort by:</span>
                    <span className="voylla-sort-current-val">
                      {preciousFilterOptions.sortOptions.find((o) => o.value === sortBy)?.label || 'Featured'}
                    </span>
                    <svg
                      className={`voylla-sort-arrow ${isSortOpen ? 'voylla-sort-arrow--open' : ''}`}
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>

                  {isSortOpen && (
                    <div className="voylla-sort-dropdown-menu">
                      {preciousFilterOptions.sortOptions.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          className={`voylla-sort-dropdown-item ${sortBy === opt.value ? 'voylla-sort-dropdown-item--active' : ''}`}
                          onClick={() => {
                            setSortBy(opt.value);
                            setIsSortOpen(false);
                          }}
                        >
                          <span>{opt.label}</span>
                          {sortBy === opt.value && (
                            <span className="voylla-sort-check">✓</span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Active Filter Chips */}
            {activeFiltersCount > 0 && (
              <div className="voylla-active-chips">
                <span className="voylla-chips-label">Applied:</span>
                {selectedCategory !== 'All' && (
                  <span className="voylla-chip">
                    {selectedCategory}
                    <button onClick={() => setSelectedCategory('All')}>✕</button>
                  </span>
                )}
                {selectedPriceRange !== 'All Prices' && (
                  <span className="voylla-chip">
                    {selectedPriceRange}
                    <button onClick={() => setSelectedPriceRange('All Prices')}>✕</button>
                  </span>
                )}
                {selectedFinish !== 'All' && (
                  <span className="voylla-chip">
                    {selectedFinish}
                    <button onClick={() => setSelectedFinish('All')}>✕</button>
                  </span>
                )}
                {selectedClarity !== 'All' && (
                  <span className="voylla-chip">
                    {selectedClarity}
                    <button onClick={() => setSelectedClarity('All')}>✕</button>
                  </span>
                )}
                <button className="voylla-chip-clear" onClick={resetAllFilters}>
                  Clear All
                </button>
              </div>
            )}

            {/* Products Grid */}
            {displayedProducts.length > 0 ? (
              <div className={`voylla-products-grid voylla-products-grid--cols-${gridColumns}`}>
                {displayedProducts.map((product) => {
                  const isWishlisted = isInWishlist(product.id);
                  const isAdded = !!addedItems[product.id];

                  return (
                    <article key={product.id} className="voylla-grid-card">
                      {/* Product Image Area */}
                      <div className="voylla-grid-card__img-box">
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => onSelectProduct && onSelectProduct(product.id)}
                          className="voylla-grid-card__link"
                          style={{ cursor: 'pointer' }}
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            className="voylla-grid-card__img"
                            loading="lazy"
                          />
                        </div>

                        {/* Discount Badge */}
                        <span className="voylla-grid-card__discount">
                          -{product.discount}%
                        </span>

                        {/* Optional Top Tag */}
                        {product.badge && product.badge !== `-${product.discount}%` && (
                          <span className="voylla-grid-card__badge-tag" style={{ backgroundColor: '#1a365d', color: '#63b3ed' }}>
                            {product.badge}
                          </span>
                        )}

                        {/* Wishlist Heart */}
                        <button
                          className={`voylla-grid-card__wishlist ${isWishlisted ? 'voylla-grid-card__wishlist--active' : ''}`}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleWishlist(product);
                          }}
                          aria-label="Add to wishlist"
                        >
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill={isWishlisted ? '#c87b62' : 'none'}
                            stroke={isWishlisted ? '#c87b62' : '#555'}
                            strokeWidth="1.8"
                          >
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                          </svg>
                        </button>
                      </div>

                      {/* Card Content Info */}
                      <div className="voylla-grid-card__info">
                        {/* Rating Row */}
                        <div className="voylla-grid-card__rating">
                          <span className="voylla-grid-card__star">★</span>
                          <span className="voylla-grid-card__score">{product.rating}</span>
                          <span className="voylla-grid-card__count">({product.reviewsCount})</span>
                        </div>

                        {/* Product Title */}
                        <h4
                          role="button"
                          tabIndex={0}
                          onClick={() => onSelectProduct && onSelectProduct(product.id)}
                          className="voylla-grid-card__title"
                          style={{ cursor: 'pointer', margin: '0 0 10px 0' }}
                          title={product.name}
                        >
                          {product.name}
                        </h4>

                        {/* Pricing */}
                        <div className="voylla-grid-card__pricing">
                          <span className="voylla-grid-card__original-price">
                            ₹{product.originalPrice.toLocaleString('en-IN')}
                          </span>
                          <span className="voylla-grid-card__current-price">
                            ₹{product.price.toLocaleString('en-IN')}
                          </span>
                        </div>

                        {/* Action CTA Button */}
                        <button
                          className={`voylla-grid-card__btn ${isAdded ? 'voylla-grid-card__btn--added' : ''}`}
                          onClick={(e) => handleAddToCart(product, e)}
                        >
                          {isAdded ? '✓ ADDED' : 'ADD TO CART'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="voylla-no-products">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#dfa48e" strokeWidth="1.5">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="8" y1="12" x2="16" y2="12" />
                </svg>
                <h3>No precious jewellery found matching these filters</h3>
                <p>Try clearing some filters or selecting another category.</p>
                <button className="voylla-btn-primary" onClick={resetAllFilters}>
                  Clear All Filters
                </button>
              </div>
            )}

            {/* Load More Button */}
            {displayedProducts.length < filteredProducts.length && (
              <div className="voylla-load-more-wrap">
                <p className="voylla-load-more__text">
                  Showing {displayedProducts.length} of {filteredProducts.length} precious pieces
                </p>
                <div className="voylla-load-more__bar">
                  <div
                    className="voylla-load-more__fill"
                    style={{
                      width: `${(displayedProducts.length / filteredProducts.length) * 100}%`,
                    }}
                  />
                </div>
                <button
                  className="voylla-load-more-btn"
                  onClick={() => setVisibleCount((prev) => prev + 8)}
                >
                  LOAD MORE PRECIOUS PIECES
                </button>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Voylla Black Luxury Guarantees Bar */}
      <ServiceBar />

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default VoyllaPreciousPage;
