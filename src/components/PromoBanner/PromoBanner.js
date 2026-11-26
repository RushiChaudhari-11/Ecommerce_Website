import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './PromoBanner.css';
import { promoBanners } from '../../data/homeData';

gsap.registerPlugin(ScrollTrigger);

const PromoBanner = () => {
  const sectionRef = useRef(null);

  useEffect(() => {
    const banners = sectionRef.current?.querySelectorAll('.promo-banner');
    if (!banners) return;

    gsap.fromTo(banners,
      { x: (i) => i === 0 ? -60 : 60, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        }
      }
    );
  }, []);

  return (
    <section className="promo-section" ref={sectionRef}>
      <div className="container">
        <div className="promo-grid">
          {promoBanners.map((banner) => (
            <a href="#" key={banner.id} className="promo-banner">
              <div className="promo-banner__img-wrapper">
                <img src={banner.image} alt={banner.title} className="promo-banner__img" />
                <div className="promo-banner__overlay"></div>
              </div>
              <div className="promo-banner__content">
                <span className="promo-banner__subtitle">{banner.subtitle}</span>
                <h3 className="promo-banner__title">{banner.title}</h3>
                <p className="promo-banner__desc">{banner.description}</p>
                <span className="promo-banner__cta">
                  {banner.cta}
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* Full-width accent banner */}
      <div className="accent-banner">
        <div className="container accent-banner__inner">
          <div className="accent-banner__text">
            <h2>UP TO <span>70% OFF</span></h2>
            <p>On Festive Collection — Limited Time Offer</p>
          </div>
          <a href="#" className="accent-banner__cta">Shop the Sale →</a>
        </div>
      </div>
    </section>
  );
};

export default PromoBanner;
