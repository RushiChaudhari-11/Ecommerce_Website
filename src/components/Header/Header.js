import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useShop } from '../../context/ShopContext';
import './Header.css';
import { navLinks } from '../../data/homeData';
import { megaMenuData } from '../../data/megaMenuData';

const Header = ({ currentRoute = 'home', onNavigate, onSelectProduct }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState(null);
  const [expandedMobileNav, setExpandedMobileNav] = useState(null);

  const searchRef = useRef(null);
  const mobileSearchRef = useRef(null);
  const hoverTimeoutRef = useRef(null);

  const {
    cartCount,
    wishlistCount,
    setIsCartOpen,
    setIsWishlistOpen,
    allProducts,
    customerUser,
    setIsAuthModalOpen,
  } = useShop();

  const handleMouseEnterNav = (label) => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    if (megaMenuData[label]) {
      setActiveMegaMenu(label);
    } else {
      setActiveMegaMenu(null);
    }
  };

  const handleMouseLeaveNav = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setActiveMegaMenu(null);
    }, 220);
  };

  const handleCancelLeave = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
  };

  const handleMegaLinkClick = (e, item) => {
    e.preventDefault();
    setActiveMegaMenu(null);
    if (onNavigate) {
      onNavigate(item.targetRoute, {
        category: item.category || 'All',
        material: item.material || 'All',
        priceRange: item.priceRange || 'All Prices',
        occasion: item.occasion || 'All',
        search: item.search || '',
        finish: item.finish || 'All',
      });
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close search when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Live Instant Search Filter
  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (query.length < 2) return [];

    return allProducts
      .filter((p) => {
        const nameMatch = p.name && p.name.toLowerCase().includes(query);
        const catMatch = p.category && p.category.toLowerCase().includes(query);
        const matMatch = p.material && p.material.toLowerCase().includes(query);
        const occMatch = p.occasion && p.occasion.toLowerCase().includes(query);
        return nameMatch || catMatch || matMatch || occMatch;
      })
      .slice(0, 7);
  }, [searchQuery, allProducts]);

  const handleLinkClick = (link, e) => {
    setActiveMegaMenu(null);
    if (link.label === 'WOMEN') {
      e.preventDefault();
      if (onNavigate) onNavigate('women');
      window.history.pushState({}, '', '/collections/women');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (link.label === 'MEN') {
      e.preventDefault();
      if (onNavigate) onNavigate('men');
      window.history.pushState({}, '', '/collections/the-mens-edit');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (link.label === 'BEST SELLERS') {
      e.preventDefault();
      if (onNavigate) onNavigate('bestsellers');
      window.history.pushState({}, '', '/collections/bestsellers-women-jewellery');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (link.label === 'VOYLLA PRECIOUS') {
      e.preventDefault();
      if (onNavigate) onNavigate('precious');
      window.history.pushState({}, '', '/pages/voylla-precious');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLogoClick = (e) => {
    e.preventDefault();
    setActiveMegaMenu(null);
    if (onNavigate) onNavigate('home');
    window.history.pushState({}, '', '/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSearchResult = (productId) => {
    setIsSearchOpen(false);
    setSearchQuery('');
    if (onSelectProduct) {
      onSelectProduct(productId);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchResults.length > 0) {
      handleSelectSearchResult(searchResults[0].id);
    }
  };

  return (
    <>
      {/* Exact Voylla Top Announcement Bar */}
      <div className="voylla-announcement">
        <p className="voylla-announcement__text">
          Festive Sale • Shop ₹4,000 | Save ₹1,111 + 5% off on Prepaid Orders
        </p>
      </div>

      {/* Main Single-Row Voylla Header */}
      <header
        className={`voylla-header ${isScrolled ? 'voylla-header--scrolled' : ''}`}
        onMouseLeave={handleMouseLeaveNav}
      >
        <div className="voylla-header__inner">
          {/* Mobile Hamburger */}
          <button
            className="voylla-hamburger"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Open Menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          {/* Exact Voylla Logo */}
          <a
            href="/"
            onClick={handleLogoClick}
            className="voylla-logo"
            aria-label="Voylla Home"
          >
            <span className="voylla-logo__text">
              voy<span>l</span>
              <span className="voylla-logo__star-wrapper">
                <span className="voylla-logo__star">✦</span>
                l
              </span>
              a
            </span>
          </a>

          {/* Center Navigation Links with Hover Mega Dropdown Trigger */}
          <nav className="voylla-nav">
            <ul className="voylla-nav__list">
              {navLinks.map((link, idx) => {
                const isActive =
                  (link.label === 'WOMEN' && currentRoute === 'women') ||
                  (link.label === 'MEN' && currentRoute === 'men') ||
                  (link.label === 'BEST SELLERS' && currentRoute === 'bestsellers') ||
                  (link.label === 'VOYLLA PRECIOUS' && currentRoute === 'precious');
                const isHovered = activeMegaMenu === link.label;
                const linkHref =
                  link.label === 'WOMEN'
                    ? '/collections/women'
                    : link.label === 'MEN'
                    ? '/collections/the-mens-edit'
                    : link.label === 'BEST SELLERS'
                    ? '/collections/bestsellers-women-jewellery'
                    : link.label === 'VOYLLA PRECIOUS'
                    ? '/pages/voylla-precious'
                    : link.href;

                return (
                  <li
                    key={idx}
                    className={`voylla-nav__item ${isHovered ? 'voylla-nav__item--active' : ''}`}
                    onMouseEnter={() => handleMouseEnterNav(link.label)}
                  >
                    <a
                      href={linkHref}
                      onClick={(e) => handleLinkClick(link, e)}
                      className={`voylla-nav__link ${isActive ? 'voylla-nav__link--active' : ''} ${isHovered ? 'voylla-nav__link--hovered' : ''}`}
                    >
                      {link.isNew && <span className="voylla-badge-new">New</span>}
                      {link.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right Action Icons: Live Search, Wishlist, Cart, Admin */}
          <div className="voylla-actions">
            {/* Live Search Box */}
            <div className="voylla-search" ref={searchRef}>
              <form onSubmit={handleSearchSubmit} className="voylla-search__form">
                <input
                  type="text"
                  placeholder="Search jewellery, rings, kundan..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setIsSearchOpen(true);
                  }}
                  onFocus={() => setIsSearchOpen(true)}
                  className="voylla-search__input"
                  aria-label="Search"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setIsSearchOpen(false);
                    }}
                    className="voylla-search__clear"
                    aria-label="Clear search"
                  >
                    ✕
                  </button>
                ) : (
                  <button type="submit" className="voylla-search__btn" aria-label="Search">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#555"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                  </button>
                )}
              </form>

              {/* Instant Search Results Dropdown */}
              {isSearchOpen && searchQuery.trim().length >= 2 && (
                <div className="voylla-search-dropdown">
                  <div className="voylla-search-dropdown__header">
                    <span>Search Results for "{searchQuery}"</span>
                    <span className="voylla-search-count">({searchResults.length} found)</span>
                  </div>

                  {searchResults.length > 0 ? (
                    <ul className="voylla-search-results-list">
                      {searchResults.map((item) => (
                        <li
                          key={item.id}
                          className="voylla-search-result-item"
                          onClick={() => handleSelectSearchResult(item.id)}
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="voylla-search-result-img"
                          />
                          <div className="voylla-search-result-info">
                            <span className="voylla-search-result-cat">{item.category}</span>
                            <h5 className="voylla-search-result-title">{item.name}</h5>
                            <div className="voylla-search-result-price">
                              <strong>₹{item.price.toLocaleString('en-IN')}</strong>
                              {item.originalPrice > item.price && (
                                <span>₹{item.originalPrice.toLocaleString('en-IN')}</span>
                              )}
                              {item.discount && (
                                <small>-{item.discount}%</small>
                              )}
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="voylla-search-no-results">
                      <p>No jewellery found matching "<strong>{searchQuery}</strong>".</p>
                      <small>Try searching for Earrings, Rings, Choker, Kada, or Silver.</small>
                    </div>
                  )}

                  <div className="voylla-search-dropdown__footer">
                    <span>Trending:</span>
                    <button type="button" onClick={() => setSearchQuery('Kundan')}>Kundan</button>
                    <button type="button" onClick={() => setSearchQuery('Earrings')}>Earrings</button>
                    <button type="button" onClick={() => setSearchQuery('Diamond')}>Diamond</button>
                    <button type="button" onClick={() => setSearchQuery('Silver')}>Silver</button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Search Toggle Button */}
            <button
              className="voylla-action-btn voylla-mobile-search-toggle"
              onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
              aria-label="Toggle Search"
              title="Search jewellery"
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#222"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>


            {/* Wishlist Icon with Dynamic Badge */}
            <button
              className="voylla-action-btn voylla-action-btn--badge"
              onClick={() => setIsWishlistOpen(true)}
              aria-label="Wishlist"
              title="My Wishlist"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill={wishlistCount > 0 ? '#c87b62' : 'none'}
                stroke={wishlistCount > 0 ? '#c87b62' : '#222'}
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              {wishlistCount > 0 && (
                <span className="voylla-badge-count voylla-badge-count--active">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Customer Account Button */}
            <button
              className={`voylla-action-btn voylla-action-btn--account ${customerUser ? 'voylla-action-btn--logged-in' : ''}`}
              onClick={() => setIsAuthModalOpen(true)}
              aria-label="Customer Account"
              title={customerUser ? `Logged in: ${customerUser.displayName || customerUser.email}` : "Sign In / Register"}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke={customerUser ? '#a46d29' : '#222'}
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              {customerUser && <span className="voylla-account-active-dot" />}
            </button>

            {/* Cart Icon with Dynamic Badge */}
            <button
              className="voylla-action-btn voylla-action-btn--badge"
              onClick={() => setIsCartOpen(true)}
              aria-label="Shopping Bag"
              title="Shopping Bag"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#222"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              {cartCount > 0 && (
                <span className="voylla-badge-count voylla-badge-count--cart">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Expandable Search Bar */}
        {isMobileSearchOpen && (
          <div className="voylla-mobile-search-bar" ref={mobileSearchRef}>
            <form onSubmit={handleSearchSubmit} className="voylla-mobile-search__form">
              <input
                type="text"
                placeholder="Search jewellery, rings, earrings, kundan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                className="voylla-mobile-search__input"
                aria-label="Mobile Search"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="voylla-mobile-search__clear"
                  aria-label="Clear query"
                >
                  ✕
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setIsMobileSearchOpen(false)}
                className="voylla-mobile-search__close-btn"
              >
                Cancel
              </button>
            </form>

            {/* Instant Mobile Live Search Dropdown */}
            {searchQuery.trim().length >= 2 && (
              <div className="voylla-mobile-search-dropdown">
                <div className="voylla-mobile-search-dropdown__header">
                  <span>Results for "{searchQuery}"</span>
                  <span className="voylla-mobile-search-count">({searchResults.length} found)</span>
                </div>
                {searchResults.length > 0 ? (
                  <ul className="voylla-mobile-search-results-list">
                    {searchResults.map((item) => (
                      <li
                        key={item.id}
                        className="voylla-mobile-search-result-item"
                        onClick={() => {
                          handleSelectSearchResult(item.id);
                          setIsMobileSearchOpen(false);
                        }}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="voylla-mobile-search-result-img"
                        />
                        <div className="voylla-mobile-search-result-info">
                          <span className="voylla-mobile-search-result-cat">{item.category}</span>
                          <h6 className="voylla-mobile-search-result-title">{item.name}</h6>
                          <div className="voylla-mobile-search-result-price">
                            <strong>₹{item.price.toLocaleString('en-IN')}</strong>
                            {item.originalPrice > item.price && (
                              <span>₹{item.originalPrice.toLocaleString('en-IN')}</span>
                            )}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="voylla-mobile-search-empty">
                    <p>No jewellery found matching "{searchQuery}".</p>
                    <small>Try searching Earrings, Rings, Choker or Silver.</small>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Voylla Authentic Terracotta Mega Menu Dropdown */}
        {activeMegaMenu && megaMenuData[activeMegaMenu] && (
          <div
            className="voylla-mega-menu"
            onMouseEnter={handleCancelLeave}
            onMouseLeave={handleMouseLeaveNav}
          >
            <div className="voylla-mega-menu__container">
              <div
                className="voylla-mega-menu__grid"
                style={{
                  gridTemplateColumns: `repeat(${megaMenuData[activeMegaMenu].columns.length}, 1fr)`,
                }}
              >
                {megaMenuData[activeMegaMenu].columns.map((col, colIdx) => (
                  <div key={colIdx} className="voylla-mega-col">
                    <h4 className="voylla-mega-col__title">{col.title}</h4>
                    <ul className="voylla-mega-col__list">
                      {col.items.map((item, itemIdx) => (
                        <li key={itemIdx} className="voylla-mega-col__item">
                          <a
                            href={`#${item.targetRoute}`}
                            onClick={(e) => handleMegaLinkClick(e, item)}
                            className="voylla-mega-col__link"
                          >
                            {item.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Drawer Backdrop & Drawer */}
      {isMobileMenuOpen && (
        <>
          <div
            className="voylla-mobile-backdrop"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Close menu backdrop"
          />
          <div className="voylla-mobile-menu">
            <div className="voylla-mobile-menu__header">
              <span className="voylla-logo__text">
                voy<span>l</span>
                <span className="voylla-logo__star-wrapper">
                  <span className="voylla-logo__star">✦</span>
                  l
                </span>
                a
              </span>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="voylla-mobile-menu__close"
                aria-label="Close menu"
              >
                ✕
              </button>
            </div>

            {/* Quick Mobile Cart, Wishlist & Club Bar */}
            <div className="voylla-mobile-actions-bar">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsWishlistOpen(true);
                }}
                className="voylla-mobile-action-link"
              >
                <span>♥ Wishlist ({wishlistCount})</span>
              </button>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsCartOpen(true);
                }}
                className="voylla-mobile-action-link voylla-mobile-action-link--cart"
              >
                <span>🛍 Bag ({cartCount})</span>
              </button>
            </div>

            {/* In-drawer Search Box */}
            <div className="voylla-mobile-drawer-search">
              <form onSubmit={handleSearchSubmit}>
                <input
                  type="text"
                  placeholder="Search rings, choker, silver..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="voylla-mobile-drawer-search__input"
                />
              </form>
            </div>

            {/* Navigation List with Accordion for Mega Menu items */}
            <div className="voylla-mobile-menu__scrollable">
              <ul className="voylla-mobile-menu__list">
                {navLinks.map((link, idx) => {
                  const hasSubMenu = !!megaMenuData[link.label];
                  const isExpanded = expandedMobileNav === link.label;

                  return (
                    <li key={idx} className="voylla-mobile-menu__item">
                      <div className="voylla-mobile-menu__row">
                        <a
                          href={
                            link.label === 'WOMEN'
                              ? '/collections/women'
                              : link.label === 'MEN'
                              ? '/collections/the-mens-edit'
                              : link.label === 'BEST SELLERS'
                              ? '/collections/bestsellers-women-jewellery'
                              : link.label === 'VOYLLA PRECIOUS'
                              ? '/pages/voylla-precious'
                              : link.href
                          }
                          onClick={(e) => {
                            if (!hasSubMenu) {
                              setIsMobileMenuOpen(false);
                              handleLinkClick(link, e);
                            } else {
                              // If clicked on category with sub-menu, toggle accordion or navigate
                              e.preventDefault();
                              setExpandedMobileNav(isExpanded ? null : link.label);
                            }
                          }}
                          className="voylla-mobile-nav-link"
                        >
                          <span className="voylla-mobile-nav-label">
                            {link.label}
                            {link.isNew && <span className="voylla-badge-new-mobile">New</span>}
                          </span>
                        </a>

                        {hasSubMenu && (
                          <button
                            type="button"
                            className={`voylla-mobile-accordion-toggle ${isExpanded ? 'voylla-mobile-accordion-toggle--open' : ''}`}
                            onClick={() => setExpandedMobileNav(isExpanded ? null : link.label)}
                            aria-label={`Expand ${link.label} subcategories`}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                              <polyline points="6 9 12 15 18 9" />
                            </svg>
                          </button>
                        )}
                      </div>

                      {/* Expandable Accordion Subcategories */}
                      {hasSubMenu && isExpanded && (
                        <div className="voylla-mobile-subnav">
                          {megaMenuData[link.label].columns.map((col, cIdx) => (
                            <div key={cIdx} className="voylla-mobile-subnav__group">
                              <span className="voylla-mobile-subnav__title">{col.title}</span>
                              <div className="voylla-mobile-subnav__links">
                                {col.items.map((sub, sIdx) => (
                                  <a
                                    key={sIdx}
                                    href={`#${sub.targetRoute}`}
                                    onClick={(e) => {
                                      setIsMobileMenuOpen(false);
                                      handleMegaLinkClick(e, sub);
                                    }}
                                    className="voylla-mobile-subnav__link"
                                  >
                                    {sub.label}
                                  </a>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>

              {/* Quick Contact Buttons in Mobile Drawer */}
              <div className="voylla-mobile-contact-row">
                <a
                  href="tel:+917676111222"
                  className="voylla-mobile-quick-contact voylla-mobile-quick-contact--call"
                  aria-label="Call Customer Care"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  <span>Call Care</span>
                </a>
                <a
                  href="https://wa.me/917676111222?text=Hello%20Voylla!%20I%20need%20help%20with%20jewellery%20shopping."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="voylla-mobile-quick-contact voylla-mobile-quick-contact--whatsapp"
                  aria-label="WhatsApp Stylist"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.275.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824zm-3.423-14.416c-6.627 0-12 5.373-12 12 0 2.159.57 4.185 1.564 5.938l-1.664 6.082 6.241-1.637c1.7 1.01 3.684 1.617 5.859 1.617 6.627 0 12-5.373 12-12s-5.373-12-12-12zm0 21.6c-1.894 0-3.666-.546-5.166-1.488l-.371-.233-3.702.971.988-3.609-.256-.398c-1.042-1.623-1.623-3.553-1.623-5.643 0-5.302 4.316-9.6 9.6-9.6s9.6 4.298 9.6 9.6c0 5.302-4.316 9.6-9.6 9.6z" />
                  </svg>
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Header spacer to prevent content jumping */}
      <div className="voylla-header-spacer"></div>
    </>
  );
};

export default Header;
