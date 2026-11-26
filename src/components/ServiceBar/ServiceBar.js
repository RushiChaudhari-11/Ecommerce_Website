import React from 'react';
import './ServiceBar.css';

const ServiceBar = () => {
  return (
    <section className="voylla-service-bar" aria-label="Customer Guarantees">
      <div className="voylla-service-bar__container">
        {/* Item 1: Free Shipping */}
        <div className="voylla-service-item">
          <div className="voylla-service-item__icon-wrap">
            {/* Delivery Truck SVG matching Voylla's golden-yellow cab and coral trailer */}
            <svg className="voylla-service-icon" width="38" height="38" viewBox="0 0 48 48" fill="none">
              <defs>
                <linearGradient id="truckBody" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#f39c12" />
                  <stop offset="100%" stopColor="#d35400" />
                </linearGradient>
                <linearGradient id="truckCab" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#f1c40f" />
                  <stop offset="100%" stopColor="#e67e22" />
                </linearGradient>
              </defs>
              {/* Cargo Bed / Trailer */}
              <rect x="4" y="14" width="24" height="18" rx="2" fill="url(#truckBody)" />
              {/* Speed / Accent Lines on cargo */}
              <line x1="8" y1="20" x2="16" y2="20" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
              <line x1="8" y1="25" x2="20" y2="25" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
              {/* Cabin */}
              <path d="M28 20L34 20L39 26L39 32L28 32Z" fill="url(#truckCab)" />
              {/* Windshield */}
              <path d="M29 22L33.5 22L37 26.5L29 26.5Z" fill="#2c3e50" opacity="0.85" />
              {/* Headlight */}
              <circle cx="38.5" cy="29.5" r="1.5" fill="#f9ca24" />
              {/* Rear Wheel */}
              <circle cx="12" cy="33" r="4.5" fill="#1e272e" />
              <circle cx="12" cy="33" r="2" fill="#bdc3c7" />
              {/* Front Wheel */}
              <circle cx="33" cy="33" r="4.5" fill="#1e272e" />
              <circle cx="33" cy="33" r="2" fill="#bdc3c7" />
              {/* Motion dust lines */}
              <line x1="1" y1="34" x2="4" y2="34" stroke="#e67e22" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
            </svg>
          </div>
          <div className="voylla-service-item__content">
            <h4 className="voylla-service-item__title">FREE SHIPPING</h4>
            <p className="voylla-service-item__desc">On orders above ₹999</p>
          </div>
        </div>

        <div className="voylla-service-bar__divider" />

        {/* Item 2: 100% Authentic */}
        <div className="voylla-service-item">
          <div className="voylla-service-item__icon-wrap">
            {/* Brilliant Diamond SVG with faceted sapphire blue gradients */}
            <svg className="voylla-service-icon" width="36" height="36" viewBox="0 0 48 48" fill="none">
              <defs>
                <linearGradient id="diamondTop" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#48dbfb" />
                  <stop offset="100%" stopColor="#0abde3" />
                </linearGradient>
                <linearGradient id="diamondBottom" x1="50%" y1="0%" x2="50%" y2="100%">
                  <stop offset="0%" stopColor="#0abde3" />
                  <stop offset="100%" stopColor="#10ac84" />
                </linearGradient>
                <linearGradient id="facetCenter" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#70a1ff" />
                  <stop offset="100%" stopColor="#1e90ff" />
                </linearGradient>
              </defs>
              {/* Diamond Table Top */}
              <polygon points="14,14 34,14 42,22 6,22" fill="url(#diamondTop)" />
              {/* Center facets */}
              <polygon points="14,14 24,22 34,14" fill="#a4b0be" opacity="0.4" />
              <polygon points="6,22 14,14 18,22" fill="#dfe4ea" opacity="0.3" />
              <polygon points="34,14 42,22 30,22" fill="#2ed573" opacity="0.2" />
              {/* Diamond Pavilion Bottom */}
              <polygon points="6,22 42,22 24,38" fill="url(#facetCenter)" />
              {/* Center Lower Keel facet */}
              <polygon points="18,22 30,22 24,38" fill="#3742fa" opacity="0.6" />
              {/* Sparkle star */}
              <circle cx="34" cy="15" r="1.5" fill="#ffffff" />
              <polygon points="34,11 35,14 38,15 35,16 34,19 33,16 30,15 33,14" fill="#ffffff" />
            </svg>
          </div>
          <div className="voylla-service-item__content">
            <h4 className="voylla-service-item__title">100% AUTHENTIC</h4>
            <p className="voylla-service-item__desc">Genuine quality products</p>
          </div>
        </div>

        <div className="voylla-service-bar__divider" />

        {/* Item 3: Easy Returns */}
        <div className="voylla-service-item">
          <div className="voylla-service-item__icon-wrap">
            {/* Blue Rounded Badge with White Return Curved Arrow */}
            <svg className="voylla-service-icon" width="36" height="36" viewBox="0 0 48 48" fill="none">
              <defs>
                <linearGradient id="returnBadge" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#3867d6" />
                  <stop offset="100%" stopColor="#2d98da" />
                </linearGradient>
              </defs>
              {/* Rounded Square Badge */}
              <rect x="6" y="6" width="36" height="36" rx="9" fill="url(#returnBadge)" />
              {/* White Curved Return Arrow */}
              <path
                d="M17 21L12 26L17 31"
                stroke="#ffffff"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M14 26H27C31.4183 26 35 22.4183 35 18C35 17.5 35 17 35 17"
                stroke="#ffffff"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="voylla-service-item__content">
            <h4 className="voylla-service-item__title">EASY RETURNS</h4>
            <p className="voylla-service-item__desc">15 day return policy</p>
          </div>
        </div>

        <div className="voylla-service-bar__divider" />

        {/* Item 4: Secure Payment */}
        <div className="voylla-service-item">
          <div className="voylla-service-item__icon-wrap">
            {/* Polished Golden Padlock SVG */}
            <svg className="voylla-service-icon" width="36" height="36" viewBox="0 0 48 48" fill="none">
              <defs>
                <linearGradient id="lockBody" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#f39c12" />
                  <stop offset="100%" stopColor="#e67e22" />
                </linearGradient>
                <linearGradient id="shackle" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#dfe4ea" />
                  <stop offset="100%" stopColor="#747d8c" />
                </linearGradient>
              </defs>
              {/* Silver Shackle */}
              <path
                d="M17 21V16C17 12.134 20.134 9 24 9C27.866 9 31 12.134 31 16V21"
                stroke="url(#shackle)"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {/* Golden Lock Body */}
              <rect x="11" y="20" width="26" height="20" rx="4" fill="url(#lockBody)" />
              {/* Highlight line on lock body */}
              <line x1="14" y1="23" x2="34" y2="23" stroke="#f5cd79" strokeWidth="1.5" strokeLinecap="round" />
              {/* Keyhole */}
              <circle cx="24" cy="28.5" r="2.5" fill="#2d3436" />
              <polygon points="23,28.5 25,28.5 26,34 22,34" fill="#2d3436" />
            </svg>
          </div>
          <div className="voylla-service-item__content">
            <h4 className="voylla-service-item__title">SECURE PAYMENT</h4>
            <p className="voylla-service-item__desc">SSL encrypted checkout</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServiceBar;
