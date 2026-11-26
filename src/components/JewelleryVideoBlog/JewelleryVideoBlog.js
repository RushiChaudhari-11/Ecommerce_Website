import React, { useState, useEffect, useRef } from 'react';
import { blogVideoStories } from '../../data/blogVideoData';
import { useShop } from '../../context/ShopContext';
import './JewelleryVideoBlog.css';

const CATEGORIES = [
  'All Stories',
  'Bridal & Festive',
  'Voylla Precious',
  'Silver Jewellery',
  'The Lumina Collection',
];

const JewelleryVideoBlog = ({ onSelectProduct }) => {
  const { addToCart, toggleWishlist, isInWishlist, openCheckout } = useShop();
  const [selectedCategory, setSelectedCategory] = useState('All Stories');
  const [activeStory, setActiveStory] = useState(null);
  const [hoveredStoryId, setHoveredStoryId] = useState(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [storyProgress, setStoryProgress] = useState(0);
  const progressIntervalRef = useRef(null);

  const filteredStories =
    selectedCategory === 'All Stories'
      ? blogVideoStories
      : blogVideoStories.filter((s) => s.category === selectedCategory);

  // Story video playback simulation timer inside modal
  useEffect(() => {
    if (!activeStory || !isPlaying) {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
      return;
    }

    setStoryProgress(0);
    const durationMs = 12000; // 12 seconds preview loop
    const stepMs = 100;
    const increment = (stepMs / durationMs) * 100;

    progressIntervalRef.current = setInterval(() => {
      setStoryProgress((prev) => {
        if (prev >= 100) {
          return 0; // loop
        }
        return prev + increment;
      });
    }, stepMs);

    return () => {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    };
  }, [activeStory, isPlaying]);

  const handleOpenStory = (story) => {
    setActiveStory(story);
    setIsPlaying(true);
    setStoryProgress(0);
    document.body.style.overflow = 'hidden';
  };

  const handleCloseStory = () => {
    setActiveStory(null);
    setIsPlaying(false);
    setStoryProgress(0);
    document.body.style.overflow = 'unset';
  };

  const handleAddToCart = (e, product) => {
    e.stopPropagation();
    addToCart(product);
  };

  const handleBuyNow = (e, product) => {
    e.stopPropagation();
    addToCart(product);
    if (openCheckout) openCheckout();
  };

  return (
    <section className="jewellery-vlog-section" aria-label="Jewellery Video Stories & Blog">
      <div className="vlog-container">
        {/* Section Header */}
        <div className="vlog-header">
          <div className="vlog-eyebrow">
            <span className="vlog-live-dot"></span>
            <span className="vlog-eyebrow-text">VOYLLA STYLE JOURNAL • 4K 60FPS REELS</span>
            <span className="vlog-badge-gold">4K ULTRA-HD</span>
          </div>
          <h2 className="vlog-title">Stories in Motion: Wear the Legacy</h2>
          <p className="vlog-subtitle">
            Watch mastercrafted polki chokers, solitaires, and antique silver come alive on silhouettes.
            Click any video card to stream the full 4K guide & shop the exact jewels.
          </p>

          {/* Category Tabs */}
          <div className="vlog-category-tabs">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`vlog-tab-btn ${selectedCategory === cat ? 'vlog-tab-btn--active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* 5 Small Video Reel Cards Grid */}
        <div className="vlog-grid">
          {filteredStories.map((story) => {
            const isHovered = hoveredStoryId === story.id;
            const inWish = isInWishlist(story.productId);

            return (
              <div
                key={story.id}
                className={`vlog-card ${isHovered ? 'vlog-card--hovered' : ''}`}
                onMouseEnter={() => setHoveredStoryId(story.id)}
                onMouseLeave={() => setHoveredStoryId(null)}
                onClick={() => handleOpenStory(story)}
                role="button"
                tabIndex={0}
                aria-label={`Watch ${story.title}`}
              >
                {/* Visual Stage / Video simulation */}
                <div className="vlog-card__stage">
                  <img
                    src={story.coverImage}
                    alt={story.title}
                    className={`vlog-card__image ${isHovered ? 'vlog-card__image--playing' : ''}`}
                    loading="lazy"
                  />

                  {/* Shimmer / Flare Diamond Effect */}
                  <div className="vlog-card__shimmer"></div>

                  {/* Gradient overlays */}
                  <div className="vlog-card__overlay-top"></div>
                  <div className="vlog-card__overlay-bottom"></div>

                  {/* Top Header Glassmorphic Pill */}
                  <div className="vlog-card__top-bar">
                    <span className="vlog-card__fps-pill">
                      <span className="vlog-card__fps-dot"></span>
                      4K 60FPS
                    </span>
                    <button
                      className={`vlog-card__wish-btn ${inWish ? 'vlog-card__wish-btn--active' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(story.product);
                      }}
                      title={inWish ? 'Saved to Wishlist' : 'Save to Wishlist'}
                      aria-label="Wishlist"
                    >
                      ♥
                    </button>
                  </div>

                  {/* Center Play Button Pulse */}
                  <div className="vlog-card__play-btn" title="Play 4K Reel">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="#ffffff">
                      <polygon points="6 4 20 12 6 20 6 4"></polygon>
                    </svg>
                  </div>

                  {/* Bottom Info Overlay */}
                  <div className="vlog-card__info">
                    <div className="vlog-card__creator">
                      <span className="vlog-card__handle">{story.handle}</span>
                      <span className="vlog-card__views">👁 {story.views}</span>
                    </div>

                    <h3 className="vlog-card__story-title">{story.title}</h3>

                    {/* Tagged Product Pill (Click to Shop) */}
                    <div
                      className="vlog-card__product-pill"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onSelectProduct) onSelectProduct(story.productId);
                      }}
                      title={`View ${story.product.name}`}
                    >
                      <img
                        src={story.product.image}
                        alt={story.product.name}
                        className="vlog-card__product-thumb"
                      />
                      <div className="vlog-card__product-meta">
                        <span className="vlog-card__product-name">{story.product.name}</span>
                        <div className="vlog-card__product-prices">
                          <span className="vlog-card__product-price">₹{story.product.price.toLocaleString()}</span>
                          <span className="vlog-card__product-orig">₹{story.product.originalPrice.toLocaleString()}</span>
                        </div>
                      </div>
                      <button
                        className="vlog-card__add-btn"
                        onClick={(e) => handleAddToCart(e, story.product)}
                        title="Add to Cart"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ================= FULLSCREEN 4K 60FPS STORY MODAL ================= */}
      {activeStory && (
        <div className="vlog-modal-backdrop" onClick={handleCloseStory}>
          <div
            className="vlog-modal-content"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            {/* Close Modal Button */}
            <button
              className="vlog-modal-close"
              onClick={handleCloseStory}
              aria-label="Close Story"
            >
              ✕
            </button>

            {/* Left Stage: 4K 60FPS Video Reel View */}
            <div className="vlog-modal__video-stage">
              {/* Story Progress Bar */}
              <div className="vlog-modal__progress-bar">
                <div
                  className="vlog-modal__progress-fill"
                  style={{ width: `${storyProgress}%` }}
                ></div>
              </div>

              {/* Top Glass Info */}
              <div className="vlog-modal__stage-top">
                <div className="vlog-modal__creator-badge">
                  <div className="vlog-modal__avatar">
                    {activeStory.influencer.charAt(0)}
                  </div>
                  <div>
                    <span className="vlog-modal__creator-name">
                      {activeStory.influencer}
                      {activeStory.verified && <span className="vlog-modal__verified">✓</span>}
                    </span>
                    <span className="vlog-modal__creator-handle">{activeStory.handle}</span>
                  </div>
                </div>

                <div className="vlog-modal__stage-badges">
                  <span className="vlog-badge-4k">4K 60FPS</span>
                  <span className="vlog-badge-views">👁 {activeStory.views} views</span>
                </div>
              </div>

              {/* Main Cinematic Visual Stage */}
              <div
                className={`vlog-modal__viewport ${isPlaying ? 'vlog-modal__viewport--playing' : ''}`}
                onClick={() => setIsPlaying(!isPlaying)}
              >
                <img
                  src={activeStory.coverImage}
                  alt={activeStory.title}
                  className="vlog-modal__hero-image"
                />

                {/* Shimmer Reflection */}
                <div className="vlog-modal__diamond-shimmer"></div>

                {/* Center Play/Pause indicator when paused */}
                {!isPlaying && (
                  <div className="vlog-modal__paused-overlay">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="#ffffff">
                      <polygon points="6 4 20 12 6 20 6 4"></polygon>
                    </svg>
                    <span>PAUSED</span>
                  </div>
                )}
              </div>

              {/* Bottom Playback Controls */}
              <div className="vlog-modal__controls">
                <button
                  className="vlog-ctrl-btn"
                  onClick={() => setIsPlaying(!isPlaying)}
                  title={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <rect x="6" y="4" width="4" height="16"></rect>
                      <rect x="14" y="4" width="4" height="16"></rect>
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="6 4 20 12 6 20 6 4"></polygon>
                    </svg>
                  )}
                </button>

                <button
                  className="vlog-ctrl-btn"
                  onClick={() => setIsMuted(!isMuted)}
                  title={isMuted ? 'Unmute' : 'Mute'}
                >
                  {isMuted ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M11 5L6 9H2v6h4l5 4V5z"></path>
                      <line x1="23" y1="9" x2="17" y2="15"></line>
                      <line x1="17" y1="9" x2="23" y2="15"></line>
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M11 5L6 9H2v6h4l5 4V5z"></path>
                      <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                    </svg>
                  )}
                </button>

                <div className="vlog-modal__timeline-text">
                  <span>4K 60FPS Ultra-HD Cinematic Reel</span>
                  <span>{activeStory.duration}</span>
                </div>
              </div>
            </div>

            {/* Right Stage: Editorial Blog Post & Shop The Look */}
            <div className="vlog-modal__editorial">
              <div className="vlog-editorial__header">
                <span className="vlog-editorial__tag">{activeStory.category}</span>
                <span className="vlog-editorial__read">{activeStory.readTime}</span>
                <span className="vlog-editorial__date">{activeStory.date}</span>
              </div>

              <h2 className="vlog-editorial__title">{activeStory.title}</h2>
              <p className="vlog-editorial__subtitle">{activeStory.subtitle}</p>

              {/* Tagged Product Box */}
              <div className="vlog-editorial__product-box">
                <div className="vlog-product-box__badge">FEATURED IN THIS VIDEO</div>
                <div className="vlog-product-box__main">
                  <img
                    src={activeStory.product.image}
                    alt={activeStory.product.name}
                    className="vlog-product-box__img"
                  />
                  <div className="vlog-product-box__details">
                    <h4 className="vlog-product-box__name">{activeStory.product.name}</h4>
                    <div className="vlog-product-box__pricing">
                      <span className="vlog-product-box__price">
                        ₹{activeStory.product.price.toLocaleString()}
                      </span>
                      <span className="vlog-product-box__orig">
                        ₹{activeStory.product.originalPrice.toLocaleString()}
                      </span>
                      <span className="vlog-product-box__disc">{activeStory.product.discount}</span>
                    </div>
                    <div className="vlog-product-box__rating">
                      ★ {activeStory.product.rating} ({activeStory.product.reviewsCount} customer reviews)
                    </div>
                  </div>
                </div>

                {/* Direct Action Buttons */}
                <div className="vlog-product-box__actions">
                  <button
                    className="vlog-btn-cart"
                    onClick={(e) => handleAddToCart(e, activeStory.product)}
                  >
                    ADD TO CART
                  </button>
                  <button
                    className="vlog-btn-buy"
                    onClick={(e) => handleBuyNow(e, activeStory.product)}
                  >
                    BUY NOW
                  </button>
                  <button
                    className={`vlog-btn-wish ${isInWishlist(activeStory.productId) ? 'vlog-btn-wish--active' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(activeStory.product);
                    }}
                    title="Wishlist"
                  >
                    ♥
                  </button>
                </div>
              </div>

              {/* Blog Article Body */}
              <div className="vlog-editorial__content">
                <h4 className="vlog-content__heading">Styling Insights & Story</h4>
                {activeStory.articleBody.map((p, idx) => (
                  <p key={idx} className="vlog-content__para">
                    {p}
                  </p>
                ))}

                {/* Styling Pro-Tips */}
                <div className="vlog-content__pro-tips">
                  <h5 className="vlog-tips__title">✦ Master Stylist Pro-Tips:</h5>
                  <ul>
                    {activeStory.stylingTips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default JewelleryVideoBlog;
