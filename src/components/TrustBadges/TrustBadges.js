import React from 'react';
import './TrustBadges.css';

const TrustBadges = () => {
  return (
    <section className="voylla-trust-strip" aria-label="Brand Promises">
      <div className="voylla-trust-container">
        <div className="voylla-trust-grid">
          {/* 1. Handcrafted in Jaipur */}
          <div className="voylla-trust-item">
            <div className="voylla-trust-icon-wrap" aria-hidden="true">
              <svg
                className="voylla-trust-svg"
                viewBox="0 0 48 48"
                fill="none"
                stroke="#1f1f1f"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {/* Hawa Mahal / Jaipur Heritage Palace Facade */}
                <path d="M24 4c-2 2-3 4-3 6h6c0-2-1-4-3-6z" />
                <path d="M14 10c-1.5 1.5-2 3-2 5h4c0-2-.5-3.5-2-5z" />
                <path d="M34 10c-1.5 1.5-2 3-2 5h4c0-2-.5-3.5-2-5z" />
                {/* Roof tiers */}
                <path d="M8 18h32" />
                <path d="M6 25h36" />
                <path d="M6 33h36" />
                <path d="M6 44h36" />
                {/* Outer pillars */}
                <path d="M8 18v26" />
                <path d="M40 18v26" />
                {/* Arches Top Tier */}
                <path d="M19 18c0-2.5 2.2-4.5 5-4.5s5 2 5 4.5" />
                {/* Arches Middle Tier */}
                <path d="M11 25c0-2.5 1.8-4 4-4s4 1.5 4 4" />
                <path d="M20 25c0-2.5 1.8-4 4-4s4 1.5 4 4" />
                <path d="M29 25c0-2.5 1.8-4 4-4s4 1.5 4 4" />
                {/* Jharokha Windows Middle-Lower Tier */}
                <path d="M11 33c0-2 1.8-3.5 4-3.5s4 1.5 4 3.5" />
                <path d="M20 33c0-2 1.8-3.5 4-3.5s4 1.5 4 3.5" />
                <path d="M29 33c0-2 1.8-3.5 4-3.5s4 1.5 4 3.5" />
                {/* Main Ground Floor Gates */}
                <path d="M10 44v-6c0-2 1.5-3.5 3.5-3.5s3.5 1.5 3.5 3.5v6" />
                <path d="M20 44v-7c0-2.2 1.8-4 4-4s4 1.8 4 4v7" />
                <path d="M31 44v-6c0-2 1.5-3.5 3.5-3.5s3.5 1.5 3.5 3.5v6" />
              </svg>
            </div>
            <div className="voylla-trust-text">
              <span>Handcrafted</span>
              <span>in Jaipur</span>
            </div>
          </div>

          <div className="voylla-trust-divider" aria-hidden="true" />

          {/* 2. Light Weight */}
          <div className="voylla-trust-item">
            <div className="voylla-trust-icon-wrap" aria-hidden="true">
              <svg
                className="voylla-trust-svg"
                viewBox="0 0 48 48"
                fill="none"
                stroke="#1f1f1f"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {/* Upper Feather */}
                <path d="M36 10c-8 0-14 5-16 11 4-1 9-2 13-4" />
                <path d="M20 21c2 5 6 8 11 9 4-3 6-7 7-13-5 0-12 1-18 4z" />
                <path d="M20 21l-5 5" />
                {/* Lower Curved Feather */}
                <path d="M28 24c-10 1-18 8-20 16 6-1 12-3 17-6" />
                <path d="M8 40c2 5 7 6 12 5 6-4 9-9 9-16-6 0-15 2-21 11z" />
                <path d="M8 40l-4 4" />
                {/* Sparkles */}
                <path d="M15 13l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" fill="#1f1f1f" stroke="none" />
                <path d="M40 28l1 1.5 1.5 1-1.5 1-1 1.5-1-1.5-1.5-1 1.5-1z" fill="#1f1f1f" stroke="none" />
              </svg>
            </div>
            <div className="voylla-trust-text">
              <span>Light</span>
              <span>Weight</span>
            </div>
          </div>

          <div className="voylla-trust-divider" aria-hidden="true" />

          {/* 3. Skin Friendly */}
          <div className="voylla-trust-item">
            <div className="voylla-trust-icon-wrap" aria-hidden="true">
              <svg
                className="voylla-trust-svg"
                viewBox="0 0 48 48"
                fill="none"
                stroke="#1f1f1f"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {/* Feather floating above hand */}
                <path d="M26 8c5-2 10-1 14 2-1 3-3 6-7 7-3-1-5-3-7-9z" />
                <path d="M26 8c-3 4-4 8-3 12 3-1 6-2 9-4" />
                <path d="M26 8l-3-2" />
                {/* Elegant Hand outline */}
                <path d="M8 26h6v12H8z" />
                <path d="M14 29h6c2 0 4 1 6 3l7 4c2 1 4 1 6-1s1-4-1-5l-8-5c-2-1-4-2-7-2h-9" />
                <path d="M28 32l6-3c2-1 3-1 4 0s0 3-2 4l-7 3" />
                <path d="M26 35l5-2c1.5-.5 3-.5 4 .5s0 2.5-1.5 3.5l-6 2" />
                {/* Sparkles */}
                <path d="M18 10l1 1.5 1.5 1-1.5 1-1 1.5-1-1.5-1.5-1 1.5-1z" fill="#1f1f1f" stroke="none" />
                <path d="M22 42l1 1.5 1.5 1-1.5 1-1 1.5-1-1.5-1.5-1 1.5-1z" fill="#1f1f1f" stroke="none" />
                <path d="M38 41l1 1.5 1.5 1-1.5 1-1 1.5-1-1.5-1.5-1 1.5-1z" fill="#1f1f1f" stroke="none" />
              </svg>
            </div>
            <div className="voylla-trust-text">
              <span>Skin</span>
              <span>Friendly</span>
            </div>
          </div>

          <div className="voylla-trust-divider" aria-hidden="true" />

          {/* 4. Brass Jewellery */}
          <div className="voylla-trust-item">
            <div className="voylla-trust-icon-wrap" aria-hidden="true">
              <svg
                className="voylla-trust-svg"
                viewBox="0 0 48 48"
                fill="none"
                stroke="#1f1f1f"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {/* Necklace chain */}
                <path d="M14 8c2 10 6 18 10 18s8-8 10-18" />
                {/* Center teardrop pendant */}
                <circle cx="24" cy="28" r="2" fill="#1f1f1f" />
                <path d="M24 30c-3 3-5 6-5 9a5 5 0 0 0 10 0c0-3-2-6-5-9z" />
                {/* Left Earring */}
                <circle cx="12" cy="27" r="1.5" fill="#1f1f1f" />
                <path d="M12 28.5c-2 2-3 4-3 6.5a3 3 0 0 0 6 0c0-2.5-1-4.5-3-6.5z" />
                {/* Right Earring */}
                <circle cx="36" cy="27" r="1.5" fill="#1f1f1f" />
                <path d="M36 28.5c-2 2-3 4-3 6.5a3 3 0 0 0 6 0c0-2.5-1-4.5-3-6.5z" />
              </svg>
            </div>
            <div className="voylla-trust-text">
              <span>Brass</span>
              <span>Jewellery</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TrustBadges;
