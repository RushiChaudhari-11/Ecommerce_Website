import React, { useState, useEffect, useRef, useCallback } from 'react';
import { gsap } from 'gsap';
import './HeroSlider.css';
import { heroSlides } from '../../data/homeData';
import { useAdmin } from '../../admin/AdminContext';

const HeroSlider = () => {
  const admin = useAdmin();
  const slides = (admin?.banners && admin.banners.length > 0)
    ? admin.banners.filter((b) => b.isActive !== false)
    : heroSlides;

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const sliderRef = useRef(null);
  const intervalRef = useRef(null);

  const activeIndex = currentSlide < slides.length ? currentSlide : 0;

  const goToSlide = useCallback((newIndex) => {
    if (newIndex === currentSlide) return;

    const slideElements = sliderRef.current?.querySelectorAll('.hero__slide');
    if (slideElements && slideElements[currentSlide] && slideElements[newIndex]) {
      // Fade out current slide
      gsap.to(slideElements[currentSlide], {
        opacity: 0,
        duration: 0.5,
        ease: 'power2.inOut',
      });

      // Fade in new slide
      gsap.fromTo(
        slideElements[newIndex],
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.6,
          ease: 'power2.out',
          onComplete: () => {
            setCurrentSlide(newIndex);
          },
        }
      );
    } else {
      setCurrentSlide(newIndex);
    }
  }, [currentSlide]);

  const nextSlide = useCallback(() => {
    if (!slides.length) return;
    const nextIndex = (activeIndex + 1) % slides.length;
    goToSlide(nextIndex);
  }, [activeIndex, goToSlide, slides.length]);

  const prevSlide = useCallback(() => {
    if (!slides.length) return;
    const prevIndex = (activeIndex - 1 + slides.length) % slides.length;
    goToSlide(prevIndex);
  }, [activeIndex, goToSlide, slides.length]);

  // Autoplay timer
  useEffect(() => {
    if (isPaused || slides.length <= 1) return;

    intervalRef.current = setInterval(() => {
      nextSlide();
    }, 5000);

    return () => clearInterval(intervalRef.current);
  }, [nextSlide, isPaused, slides.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextSlide, prevSlide]);

  return (
    <section
      className="hero-voylla"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Hero Carousel"
    >
      <div className="hero-voylla__container" ref={sliderRef}>
        {slides.map((slide, index) => {
          const isActive = index === activeIndex;
          return (
            <div
              key={slide.id || index}
              className={`hero__slide ${isActive ? 'hero__slide--active' : ''}`}
              style={{
                opacity: isActive ? 1 : 0,
                pointerEvents: isActive ? 'auto' : 'none',
                zIndex: isActive ? 2 : 1,
              }}
            >
              <a
                href={slide.link || '#women'}
                className="hero-voylla__link"
                title={`${slide.title || 'Voylla Jewellery'} - ${slide.subtitle || 'Shop Now'}`}
              >
                <img
                  src={slide.image}
                  alt={slide.alt || slide.title || 'Voylla Jewellery Banner'}
                  className="hero-voylla__image"
                  loading={index === 0 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                  decoding={index === 0 ? 'sync' : 'async'}
                />
              </a>
            </div>
          );
        })}
      </div>

      {/* Voylla-Style Navigation Buttons: White Square Buttons */}
      {slides.length > 1 && (
        <>
          <button
            className="hero-voylla__nav-btn hero-voylla__nav-btn--prev"
            onClick={prevSlide}
            aria-label="Previous Banner"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#222" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <button
            className="hero-voylla__nav-btn hero-voylla__nav-btn--next"
            onClick={nextSlide}
            aria-label="Next Banner"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#222" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </>
      )}

      {/* Voylla-Style Dot Indicators: Circular dots */}
      {slides.length > 1 && (
        <div className="hero-voylla__dots" role="tablist">
          {slides.map((slide, i) => (
            <button
              key={slide.id || i}
              role="tab"
              aria-selected={i === activeIndex}
              aria-label={`Slide ${i + 1}`}
              className={`hero-voylla__dot ${i === activeIndex ? 'hero-voylla__dot--active' : ''}`}
              onClick={() => goToSlide(i)}
            />
          ))}
        </div>
      )}

      {/* Floating WhatsApp CTA as seen on Voylla */}
      <a
        href="https://api.whatsapp.com"
        target="_blank"
        rel="noopener noreferrer"
        className="voylla-whatsapp-float"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
      >
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="11" fill="#25D366" />
          <path
            d="M17.5 14.4c-.2-.1-1.3-.6-1.5-.7-.2-.1-.4-.1-.5.1-.2.2-.6.7-.8.9-.1.1-.3.2-.5.1-.2-.1-1-.4-1.8-1.2-.7-.6-1.1-1.4-1.3-1.6-.1-.2 0-.4.1-.5.1-.1.2-.2.3-.4.1-.1.1-.2.2-.3 0-.1 0-.2-.1-.3s-.5-1.3-.7-1.8c-.2-.5-.4-.4-.5-.4h-.4c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.1 0 1.2.9 2.4 1 2.6.1.1 1.7 2.7 4.2 3.8.6.3 1.1.4 1.5.5.6.2 1.2.2 1.7.1.5-.1 1.3-.6 1.5-1.1.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.4-.3z"
            fill="#fff"
          />
        </svg>
      </a>
    </section>
  );
};

export default HeroSlider;
