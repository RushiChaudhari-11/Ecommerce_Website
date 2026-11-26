import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './ShopByStyle.css';
import { shopByStyle } from '../../data/homeData';

gsap.registerPlugin(ScrollTrigger);

const ShopByStyle = ({ onSelectStyle }) => {
  const sectionRef = useRef(null);

  useEffect(() => {
    const cards = sectionRef.current?.querySelectorAll('.style-card');
    if (!cards || cards.length === 0) return;

    gsap.fromTo(
      cards,
      { y: 40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 82%',
          once: true,
        },
      }
    );
  }, []);

  const handleStyleClick = (item, e) => {
    e.preventDefault();
    if (onSelectStyle) {
      onSelectStyle(item.occasion || item.title);
    }
  };

  return (
    <section className="shop-by-style-section" ref={sectionRef} aria-label="Shop By Style">
      <div className="shop-by-style-container">
        {/* Elegant Section Title with Flanking Horizontal Hairlines */}
        <div className="shop-by-style__heading-wrap">
          <span className="shop-by-style__hairline" aria-hidden="true" />
          <h2 className="shop-by-style__title">SHOP BY STYLE</h2>
          <span className="shop-by-style__hairline" aria-hidden="true" />
        </div>

        {/* 4 Premium Cards Grid */}
        <div className="shop-by-style__grid">
          {shopByStyle.map((item) => (
            <a
              href={item.link}
              key={item.id}
              className="style-card"
              title={`Shop ${item.title} Jewellery Collection`}
              onClick={(e) => handleStyleClick(item, e)}
            >
              {/* Product Visual Container */}
              <div className="style-card__img-box">
                <img
                  src={item.image}
                  alt={`${item.title} Jewellery Collection`}
                  className="style-card__img"
                  loading="lazy"
                />
              </div>

              {/* Luxury Bottom Color Banner */}
              <div
                className="style-card__banner"
                style={{ backgroundColor: item.accentColor }}
              >
                {/* Floating Gold Sparkle Accents */}
                <div className="style-card__sparkles" style={{ color: item.sparkleColor }}>
                  <span>✦</span>
                  <span className="style-card__sparkle-sm">✦</span>
                </div>

                {/* Title */}
                <h3 className="style-card__title">{item.title}</h3>

                {/* Explore CTA with Animated Arrow */}
                <div className="style-card__cta">
                  <span>Explore</span>
                  <span className="style-card__arrow">──→</span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ShopByStyle;
