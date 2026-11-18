import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import './Header.css';
import { navLinks } from '../../data/homeData';

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [cartCount] = useState(3);
  const [wishlistCount] = useState(5);
  const headerRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 60);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (isSearchOpen && searchRef.current) {
      gsap.fromTo(searchRef.current,
        { scaleX: 0, opacity: 0 },
        { scaleX: 1, opacity: 1, duration: 0.3, ease: 'power2.out', transformOrigin: 'left center' }
      );
      searchRef.current.querySelector('input')?.focus();
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (headerRef.current) {
      gsap.fromTo(headerRef.current,
        { y: -100, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }
      );
    }
  }, []);

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="announcement-bar">
        <div className="announcement-inner">
          <span>🎉 FLAT 50% OFF on selected items!</span>
          <span className="separator">|</span>
          <span>FREE SHIPPING on orders above ₹999</span>
          <span className="separator">|</span>
          <span>Use code: <strong>SHINE20</strong> for extra 20% off</span>
        </div>
      </div>

      {/* Main Header */}
      <header ref={headerRef} className={`header ${isScrolled ? 'header--scrolled' : ''}`}>
        {/* Logo Row */}
        <div className="header__logo-row">
          <div className="container header__logo-container">
            {/* Mobile Hamburger */}
            <button
              className="hamburger"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Menu"
            >
              <span></span><span></span><span></span>
            </button>

            {/* Logo */}
            <a href="#" className="logo">
              <span className="logo__icon">◈</span>
              <span className="logo__text">
                <span className="logo__brand">VOYANNA</span>
                <span className="logo__tagline">Fine Jewellery</span>
              </span>
            </a>

            {/* Search Bar */}
            <div className="header__search-wrapper">
              <div className="search-bar">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                </svg>
                <input type="text" placeholder="Search for jewellery, brands and more..." />
                <button className="search-btn">Search</button>
              </div>
            </div>

            {/* Header Actions */}
            <div className="header__actions">
              <button className="action-btn" onClick={() => setIsSearchOpen(!isSearchOpen)} aria-label="Search">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                </svg>
                <span>Search</span>
              </button>

              <button className="action-btn" aria-label="Account">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                </svg>
                <span>Account</span>
              </button>

              <button className="action-btn action-btn--badge" aria-label="Wishlist">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
                <span>Wishlist</span>
                {wishlistCount > 0 && <span className="badge">{wishlistCount}</span>}
              </button>

              <button className="action-btn action-btn--badge cart-btn" aria-label="Cart">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>
                </svg>
                <span>Cart</span>
                {cartCount > 0 && <span className="badge">{cartCount}</span>}
              </button>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="header__nav">
          <div className="container">
            <ul className="nav-list">
              {navLinks.map((link, i) => (
                <li key={i} className={`nav-item ${link.hasDropdown ? 'nav-item--dropdown' : ''}`}>
                  <a
                    href={link.href}
                    className={`nav-link ${link.isHighlight ? 'nav-link--highlight' : ''}`}
                  >
                    {link.label}
                    {link.hasDropdown && (
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="6 9 12 15 18 9"/>
                      </svg>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="mobile-menu">
          <div className="mobile-menu__header">
            <span className="logo__brand">VOYANNA</span>
            <button onClick={() => setIsMobileMenuOpen(false)} className="mobile-menu__close">✕</button>
          </div>
          <ul className="mobile-menu__list">
            {navLinks.map((link, i) => (
              <li key={i}>
                <a href={link.href} className={link.isHighlight ? 'highlight' : ''}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Spacer */}
      <div className="header-spacer"></div>
    </>
  );
};

export default Header;
