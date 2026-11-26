import React, { useState, useEffect, useRef, useMemo } from 'react';
import Header from '../components/Header/Header';
import ServiceBar from '../components/ServiceBar/ServiceBar';
import Footer from '../components/Footer/Footer';
import { useShop } from '../context/ShopContext';
import './ProductDetailPage.css';

const ProductDetailPage = ({ productId, onNavigateHome, onNavigateWomen, onNavigateMen, onNavigateBestSellers, onNavigatePrecious, onSelectProduct }) => {
  const { allProducts, addToCart, triggerBuyNow, toggleWishlist, isInWishlist } = useShop();

  // Dynamically resolve product strictly from live Firestore products
  const product = useMemo(() => {
    if (!allProducts || allProducts.length === 0) return null;
    const live = allProducts.find((p) => Number(p.id) === Number(productId));
    if (!live) return null;

    const dynamicSpecs = [
      { label: 'Collection', value: live.category || 'Voylla Designer Jewellery' },
      { label: 'Base Material & Plating', value: live.material || 'Brass with 22k Gold / Oxidised Silver Micron Plating' },
      { label: 'Approx Weight', value: live.weight || '30-35 grams' },
      { label: 'Closure Type', value: live.closure || 'Adjustable Dori / Push Back' },
      { label: 'Gemstone & Embellishment', value: live.gemstone || 'Kundan & Synthetic Pearls' },
      { label: 'Occasion', value: live.occasion || 'Wedding, Festive & Milestone Celebrations' },
      { label: 'SKU Code', value: live.sku || `VOY-JW-${live.id}` },
      { label: 'Country of Origin', value: 'Handcrafted in Jaipur, India' },
    ];

    const gallery = live.gallery && live.gallery.length > 0 ? live.gallery : [live.image || '/images/products/phulwari-choker-set.jpg'];

    return {
      ...live,
      gallery,
      image: live.image || gallery[0],
      description: live.description || 'Exclusive handcrafted designer jewellery piece from Voylla.',
      specifications: dynamicSpecs,
      variants: Array.isArray(live.variants) && live.variants.length > 0 ? live.variants : null,
      variantType: live.variantType || '',
      careInstructions: [
        'Store in the airtight Voylla presentation box provided.',
        'Wipe gently with a soft dry cloth after each wear to maintain polish.',
        'Keep away from direct perfume, hairspray, and sanitizers.',
      ],
    };
  }, [allProducts, productId]);

  const relatedProducts = useMemo(() => {
    if (!allProducts || allProducts.length <= 1) return [];
    return allProducts.filter((p) => Number(p.id) !== Number(productId)).slice(0, 8);
  }, [allProducts, productId]);

  const isMen = product?.category === 'Men Jewellery' || (product && product.id >= 100 && product.id < 200);
  const isPrecious = product?.isPrecious || (product && product.id >= 200);

  // States
  const [selectedImage, setSelectedImage] = useState(product?.image || '');
  const [selectedVariant, setSelectedVariant] = useState(product?.variants?.[0]?.name || '');
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [activeTab, setActiveTab] = useState('specs'); // 'desc', 'specs', 'care'
  
  const isWishlisted = product ? isInWishlist(product.id) : false;
  
  // Pincode checker state
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState(null); // null, 'success', 'error'

  // Image zoom state
  const [zoomStyle, setZoomStyle] = useState({ display: 'none' });
  const imageRef = useRef(null);
  const relatedScrollRef = useRef(null);

  // Variant & Stock Resolution
  const hasVariants = Boolean(Array.isArray(product?.variants) && product.variants.length > 0);

  const currentVariantObj = useMemo(() => {
    if (!hasVariants) return null;
    return product.variants.find((v) => (v.name || v) === selectedVariant) || product.variants[0];
  }, [hasVariants, product?.variants, selectedVariant]);

  // If product has variants, consider selected variant quantity.
  // If product has NO variants, consider total product stock.
  const activeStock = useMemo(() => {
    if (!product) return 0;
    if (hasVariants && currentVariantObj) {
      return currentVariantObj.quantity !== undefined
        ? Number(currentVariantObj.quantity)
        : (currentVariantObj.inStock !== false ? 10 : 0);
    }
    return Number(product.stock) || 0;
  }, [product, hasVariants, currentVariantObj]);

  const isInStock = activeStock > 0 && (!currentVariantObj || currentVariantObj.inStock !== false);

  // If selected variant has a specific price, use it; otherwise use product.price
  const activePrice = useMemo(() => {
    if (hasVariants && currentVariantObj && currentVariantObj.price && Number(currentVariantObj.price) > 0) {
      return Number(currentVariantObj.price);
    }
    return Number(product?.price) || 0;
  }, [hasVariants, currentVariantObj, product?.price]);

  const activeOriginalPrice = useMemo(() => {
    if (product?.originalPrice && Number(product.originalPrice) > activePrice) {
      return Number(product.originalPrice);
    }
    return Math.round(activePrice * 1.4);
  }, [product?.originalPrice, activePrice]);

  const activeDiscount = useMemo(() => {
    if (activeOriginalPrice > activePrice) {
      return `${Math.round(((activeOriginalPrice - activePrice) / activeOriginalPrice) * 100)}%`;
    }
    return '';
  }, [activeOriginalPrice, activePrice]);

  // Reset scroll and update image when product changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (product) {
      setSelectedImage(product.image);
      if (product.variants && product.variants.length > 0) {
        setSelectedVariant(product.variants[0]?.name || '');
      } else {
        setSelectedVariant('');
      }
      setQuantity(1);
      setPincodeStatus(null);
    }
  }, [productId, product?.image, product?.variants]);

  // Handle Zoom
  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.pageX - left - window.scrollX) / width) * 100;
    const y = ((e.pageY - top - window.scrollY) / height) * 100;
    setZoomStyle({
      display: 'block',
      backgroundPosition: `${x}% ${y}%`,
      backgroundImage: `url(${selectedImage})`,
    });
  };

  const handleMouseLeave = () => {
    setZoomStyle({ display: 'none' });
  };

  // Pincode check handler
  const handleCheckPincode = (e) => {
    e.preventDefault();
    if (/^\d{6}$/.test(pincode.trim())) {
      setPincodeStatus('success');
    } else {
      setPincodeStatus('error');
    }
  };

  // Add to cart handler
  const handleAddToCart = () => {
    if (!isInStock) return;
    addToCart(product, quantity, hasVariants ? selectedVariant : undefined, activePrice);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2200);
  };

  // Buy now handler
  const handleBuyNow = () => {
    if (!isInStock) return;
    triggerBuyNow(product, quantity, hasVariants ? selectedVariant : undefined, activePrice);
  };

  // Scroll related products carousel
  const scrollRelated = (direction) => {
    if (relatedScrollRef.current) {
      const offset = direction === 'left' ? -340 : 340;
      relatedScrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  if (!product) {
    return (
      <div className="voylla-pdp-page">
        <Header onNavigateHome={onNavigateHome} onNavigateWomen={onNavigateWomen} onNavigateMen={onNavigateMen} onNavigatePrecious={onNavigatePrecious} />
        <div style={{ textAlign: 'center', padding: '120px 20px', minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: '#1a1a1a', marginBottom: '12px' }}>Product Not Found</h2>
          <p style={{ color: '#777', maxWidth: '420px', lineHeight: 1.6, marginBottom: '28px' }}>
            This item may have been updated or is not yet added to the catalog.
          </p>
          <button
            onClick={onNavigateHome}
            style={{ padding: '12px 32px', background: '#141414', color: '#fff', border: 'none', cursor: 'pointer', borderRadius: '4px', fontWeight: 600, letterSpacing: '0.5px' }}
          >
            Return to Storefront
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="voylla-pdp-page">
      {/* Header */}
      <Header
        currentRoute={isPrecious ? 'precious' : isMen ? 'men' : 'women'}
        onSelectProduct={onSelectProduct}
        onNavigate={(r, filterObj) => {
          if (r === 'home') {
            onNavigateHome();
          } else if (r === 'men') {
            if (onNavigateMen) onNavigateMen(filterObj);
          } else if (r === 'bestsellers') {
            if (onNavigateBestSellers) onNavigateBestSellers();
          } else if (r === 'precious') {
            if (onNavigatePrecious) onNavigatePrecious(filterObj);
          } else {
            if (onNavigateWomen) onNavigateWomen(filterObj);
          }
        }}
      />

      {/* Breadcrumb Navigation */}
      <div className="voylla-breadcrumb-strip">
        <div className="voylla-pdp-container">
          <nav className="voylla-breadcrumbs" aria-label="Breadcrumbs">
            <button onClick={onNavigateHome} className="voylla-breadcrumb-link">
              Home
            </button>
            <span className="voylla-breadcrumb-sep">/</span>
            <button
              onClick={isPrecious ? (onNavigatePrecious || onNavigateWomen) : isMen ? onNavigateMen : onNavigateWomen}
              className="voylla-breadcrumb-link"
            >
              {isPrecious ? 'Voylla Precious' : isMen ? "The Men's Edit" : 'Women'}
            </button>
            <span className="voylla-breadcrumb-sep">/</span>
            <span className="voylla-breadcrumb-link">{product.category}</span>
            <span className="voylla-breadcrumb-sep">/</span>
            <span className="voylla-breadcrumb-current">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* Main Product Showcase Section */}
      <main className="voylla-pdp-main">
        <div className="voylla-pdp-container voylla-pdp-grid">
          {/* ================= LEFT SIDE: MEDIA GALLERY ================= */}
          <div className="voylla-pdp-gallery">
            {/* Main Image with Zoom Feature */}
            <div
              className="voylla-pdp-main-img-box"
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              ref={imageRef}
            >
              <img
                src={selectedImage}
                alt={product.name}
                className="voylla-pdp-main-img"
              />

              {/* Zoom Preview Layer */}
              <div className="voylla-pdp-zoom-lens" style={zoomStyle} />

              {/* Discount Tag */}
              <span className="voylla-pdp-tag-discount">
                -{product.discount}%
              </span>

              {/* Wishlist Button */}
              <button
                className={`voylla-pdp-wishlist-btn ${isWishlisted ? 'voylla-pdp-wishlist-btn--active' : ''}`}
                onClick={() => toggleWishlist(product)}
                aria-label="Add to wishlist"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill={isWishlisted ? '#c87b62' : 'none'}
                  stroke={isWishlisted ? '#c87b62' : '#444'}
                  strokeWidth="1.8"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </button>
            </div>

            {/* Thumbnail Strip */}
            <div className="voylla-pdp-thumbnails">
              {product.gallery.map((imgUrl, idx) => (
                <button
                  key={idx}
                  className={`voylla-pdp-thumb-btn ${selectedImage === imgUrl ? 'voylla-pdp-thumb-btn--active' : ''}`}
                  onClick={() => setSelectedImage(imgUrl)}
                >
                  <img src={imgUrl} alt={`Thumbnail ${idx + 1}`} className="voylla-pdp-thumb-img" />
                </button>
              ))}
            </div>

            {/* Micro Craftsmanship Badges below Gallery */}
            <div className="voylla-pdp-craft-badges">
              <div className="voylla-pdp-craft-badge">
                <span className="voylla-pdp-craft-icon">✦</span>
                <span>Handcrafted in Jaipur</span>
              </div>
              <div className="voylla-pdp-craft-badge">
                <span className="voylla-pdp-craft-icon">✓</span>
                <span>Skin Friendly Plating</span>
              </div>
              <div className="voylla-pdp-craft-badge">
                <span className="voylla-pdp-craft-icon">★</span>
                <span>Quality Tested</span>
              </div>
            </div>
          </div>

          {/* ================= RIGHT SIDE: PRODUCT INFO & PURCHASE ================= */}
          <div className="voylla-pdp-info-col">
            {/* Collection / Category Subtitle */}
            <span className="voylla-pdp-category-tag">
              {product.category} • {product.occasion || 'Festive Edit'}
            </span>

            {/* Product Title */}
            <h1 className="voylla-pdp-title">{product.name}</h1>

            {/* SKU & Stock */}
            <div className="voylla-pdp-meta-row">
              <span className="voylla-pdp-sku">SKU: {product.sku}</span>
              {isInStock ? (
                <span className={`voylla-pdp-stock-badge ${activeStock <= 5 ? 'voylla-pdp-stock-badge--low' : ''}`}>
                  <span className={`voylla-pdp-stock-dot ${activeStock <= 5 ? 'voylla-pdp-stock-dot--orange' : ''}`}></span>
                  {activeStock <= 5
                    ? `Only ${activeStock} left in stock ${hasVariants && currentVariantObj ? `(${currentVariantObj.name})` : ''} - order soon!`
                    : `In Stock (${activeStock} units ${hasVariants && currentVariantObj ? `in ${currentVariantObj.name}` : 'available'})`}
                </span>
              ) : (
                <span className="voylla-pdp-stock-badge voylla-pdp-stock-badge--out">
                  <span className="voylla-pdp-stock-dot voylla-pdp-stock-dot--red"></span>
                  Out of Stock {hasVariants && currentVariantObj ? `(${currentVariantObj.name})` : ''}
                </span>
              )}
            </div>

            {/* Rating Row */}
            <div className="voylla-pdp-rating-row">
              <div className="voylla-pdp-stars">
                {'★★★★★'.split('').map((star, i) => (
                  <span key={i} className="voylla-star-gold">{star}</span>
                ))}
              </div>
              <span className="voylla-pdp-rating-score">{product.rating}</span>
              <span className="voylla-pdp-reviews-count">({product.reviewsCount} Customer Reviews)</span>
            </div>

            {/* Pricing Section */}
            <div className="voylla-pdp-price-box">
              <div className="voylla-pdp-price-main">
                <span className="voylla-pdp-price-current">
                  ₹{activePrice.toLocaleString('en-IN')}
                </span>
                <span className="voylla-pdp-price-original">
                  ₹{activeOriginalPrice.toLocaleString('en-IN')}
                </span>
                {activeDiscount && (
                  <span className="voylla-pdp-discount-pill">
                    {activeDiscount} OFF
                  </span>
                )}
              </div>
              <p className="voylla-pdp-tax-note">Inclusive of all taxes</p>
            </div>

            {/* Offers Box */}
            <div className="voylla-pdp-offers-box">
              <div className="voylla-pdp-offer-item">
                <span className="voylla-pdp-offer-tag">OFFER</span>
                <p>Use code <strong>VOYLLA10</strong> at checkout for extra 10% off on prepaid orders.</p>
              </div>
            </div>

            {/* Variant Selector (Finish / Size / Color) */}
            {hasVariants && (
              <div className="voylla-pdp-variants-wrap">
                <div className="voylla-pdp-variant-label-row">
                  <span className="voylla-pdp-variant-label">{product.variantType || 'Option'}:</span>
                  <span className="voylla-pdp-variant-selected">
                    {selectedVariant}
                    {currentVariantObj && currentVariantObj.quantity !== undefined && (
                      <span className="voylla-pdp-variant-qty-note">
                        {currentVariantObj.quantity > 0
                          ? ` (${currentVariantObj.quantity} in stock)`
                          : ' (Out of stock)'}
                      </span>
                    )}
                  </span>
                </div>
                <div className="voylla-pdp-variant-options">
                  {product.variants.map((v) => {
                    const isCurrent = selectedVariant === v.name;
                    const vQty = v.quantity !== undefined ? Number(v.quantity) : (v.inStock !== false ? 10 : 0);
                    const vInStock = v.inStock !== false && vQty > 0;
                    return (
                      <button
                        key={v.id || v.name}
                        className={`voylla-pdp-variant-btn ${isCurrent ? 'voylla-pdp-variant-btn--active' : ''} ${!vInStock ? 'voylla-pdp-variant-btn--soldout' : ''}`}
                        onClick={() => {
                          setSelectedVariant(v.name);
                          setQuantity(1);
                        }}
                      >
                        {v.colorCode && (
                          <span
                            className="voylla-pdp-variant-color-dot"
                            style={{ backgroundColor: v.colorCode }}
                          />
                        )}
                        <span>{v.name}</span>
                        {v.price && Number(v.price) > 0 && Number(v.price) !== product.price && (
                          <span className="variant-price-tag">₹{Number(v.price).toLocaleString('en-IN')}</span>
                        )}
                        {v.quantity !== undefined && (
                          <span className={`variant-qty-chip ${vInStock ? '' : 'soldout'}`}>
                            {vInStock ? `${v.quantity}` : '0'}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity Selector & Action Buttons */}
            <div className="voylla-pdp-actions-wrap">
              <div className="voylla-pdp-actions-row-top">
                {/* Quantity */}
                <div className={`voylla-pdp-qty-control ${!isInStock ? 'disabled' : ''}`}>
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    disabled={!isInStock || quantity <= 1}
                  >
                    −
                  </button>
                  <span>{isInStock ? quantity : 0}</span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(activeStock || 1, q + 1))}
                    aria-label="Increase quantity"
                    disabled={!isInStock || quantity >= activeStock}
                  >
                    +
                  </button>
                </div>

                {/* Add to Cart */}
                <button
                  className={`voylla-pdp-btn-cart ${isAdded ? 'voylla-pdp-btn-cart--added' : ''} ${!isInStock ? 'voylla-pdp-btn-cart--disabled' : ''}`}
                  onClick={isInStock ? handleAddToCart : undefined}
                  disabled={!isInStock}
                >
                  {!isInStock
                    ? 'OUT OF STOCK'
                    : isAdded
                    ? '✓ ADDED TO BAG'
                    : 'ADD TO CART'}
                </button>
              </div>

              {/* Buy Now */}
              <button
                className={`voylla-pdp-btn-buy ${!isInStock ? 'voylla-pdp-btn-buy--disabled' : ''}`}
                onClick={isInStock ? handleBuyNow : undefined}
                disabled={!isInStock}
              >
                {!isInStock ? 'CURRENTLY UNAVAILABLE' : 'BUY NOW'}
              </button>
            </div>

            {/* Pincode & Delivery Checker */}
            <div className="voylla-pdp-pincode-card">
              <span className="voylla-pdp-pincode-title">Estimated Delivery & COD Check</span>
              <form onSubmit={handleCheckPincode} className="voylla-pdp-pincode-form">
                <input
                  type="text"
                  maxLength="6"
                  placeholder="Enter 6-digit Pincode"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  className="voylla-pdp-pincode-input"
                />
                <button type="submit" className="voylla-pdp-pincode-btn">
                  CHECK
                </button>
              </form>

              {pincodeStatus === 'success' && (
                <div className="voylla-pdp-delivery-info">
                  <p className="voylla-pdp-delivery-date">
                    ✓ Delivery expected by <strong>Friday, 21 Nov</strong>
                  </p>
                  <ul className="voylla-pdp-perks-list">
                    <li>Cash on Delivery Available</li>
                    <li>Free Shipping on Orders above ₹999</li>
                    <li>15-Day Hassle Free Returns</li>
                  </ul>
                </div>
              )}

              {pincodeStatus === 'error' && (
                <p className="voylla-pdp-pincode-error">
                  Please enter a valid 6-digit Indian pincode.
                </p>
              )}
            </div>

            {/* Collapsible Tabs: Description, Specs, Care */}
            <div className="voylla-pdp-tabs">
              <div className="voylla-pdp-tabs-nav">
                <button
                  className={`voylla-pdp-tab-btn ${activeTab === 'specs' ? 'voylla-pdp-tab-btn--active' : ''}`}
                  onClick={() => setActiveTab('specs')}
                >
                  Specifications
                </button>
                <button
                  className={`voylla-pdp-tab-btn ${activeTab === 'desc' ? 'voylla-pdp-tab-btn--active' : ''}`}
                  onClick={() => setActiveTab('desc')}
                >
                  Description
                </button>
                <button
                  className={`voylla-pdp-tab-btn ${activeTab === 'care' ? 'voylla-pdp-tab-btn--active' : ''}`}
                  onClick={() => setActiveTab('care')}
                >
                  Jewellery Care
                </button>
              </div>

              <div className="voylla-pdp-tab-content">
                {activeTab === 'specs' && (
                  <table className="voylla-pdp-specs-table">
                    <tbody>
                      {product.specifications.map((spec, i) => (
                        <tr key={i}>
                          <td className="voylla-pdp-spec-label">{spec.label}</td>
                          <td className="voylla-pdp-spec-value">{spec.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {activeTab === 'desc' && (
                  <div className="voylla-pdp-desc-text">
                    <p>{product.description}</p>
                    <p>
                      Styling Tip: Pair this with an authentic silk saree, lehenga, or an Indo-western dress to instantly elevate your look.
                    </p>
                  </div>
                )}

                {activeTab === 'care' && (
                  <ul className="voylla-pdp-care-list">
                    {product.careInstructions.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ================= OTHER PRODUCTS / YOU MAY ALSO LIKE ================= */}
        <section className="voylla-pdp-related-section">
          <div className="voylla-pdp-container">
            {/* Header */}
            <div className="voylla-pdp-related-header">
              <span className="voylla-related-line" aria-hidden="true" />
              <h2 className="voylla-pdp-related-title">YOU MAY ALSO LIKE</h2>
              <span className="voylla-related-line" aria-hidden="true" />
            </div>

            {/* Carousel Track with Arrow Controls */}
            <div className="voylla-pdp-related-carousel-wrap">
              <button
                className="voylla-pdp-rel-arrow voylla-pdp-rel-arrow--prev"
                onClick={() => scrollRelated('left')}
                aria-label="Previous products"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#222" strokeWidth="2.5">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>

              <div className="voylla-pdp-related-track" ref={relatedScrollRef}>
                {relatedProducts.map((relItem) => (
                  <div
                    key={relItem.id}
                    className="voylla-pdp-rel-card"
                    onClick={() => onSelectProduct(relItem.id)}
                    role="button"
                    tabIndex={0}
                  >
                    <div className="voylla-pdp-rel-img-box">
                      <img
                        src={relItem.image}
                        alt={relItem.name}
                        className="voylla-pdp-rel-img"
                        loading="lazy"
                      />
                      <span className="voylla-pdp-rel-discount">
                        -{relItem.discount}%
                      </span>
                    </div>

                    <div className="voylla-pdp-rel-info">
                      <h3 className="voylla-pdp-rel-name" title={relItem.name}>
                        {relItem.name}
                      </h3>
                      <div className="voylla-pdp-rel-pricing">
                        <span className="voylla-pdp-rel-mrp">
                          ₹{relItem.originalPrice.toLocaleString('en-IN')}
                        </span>
                        <span className="voylla-pdp-rel-price">
                          ₹{relItem.price.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <button className="voylla-pdp-rel-btn">
                        VIEW PRODUCT
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                className="voylla-pdp-rel-arrow voylla-pdp-rel-arrow--next"
                onClick={() => scrollRelated('right')}
                aria-label="Next products"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#222" strokeWidth="2.5">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Mobile Sticky Quick Purchase Bar */}
      <div className="voylla-pdp-mobile-sticky-bar" aria-label="Quick Purchase">
        <div className="voylla-pdp-sticky-price-col">
          <div className="voylla-pdp-sticky-price-row">
            <span className="voylla-pdp-sticky-current">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {product.originalPrice > product.price && (
              <span className="voylla-pdp-sticky-orig">
                ₹{product.originalPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>
          <span className="voylla-pdp-sticky-tag">
            {product.discount}% OFF • Inclusive of taxes
          </span>
        </div>
        <div className="voylla-pdp-sticky-btns">
          <button
            className={`voylla-pdp-sticky-btn-cart ${isAdded ? 'voylla-pdp-sticky-btn-cart--added' : ''}`}
            onClick={handleAddToCart}
          >
            {isAdded ? '✓ ADDED' : 'ADD TO CART'}
          </button>
          <button
            className="voylla-pdp-sticky-btn-buy"
            onClick={handleBuyNow}
          >
            BUY NOW
          </button>
        </div>
      </div>

      {/* Black Luxury Guarantees Bar */}
      <ServiceBar />

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default ProductDetailPage;
