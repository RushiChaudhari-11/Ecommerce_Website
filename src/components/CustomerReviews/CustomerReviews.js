import React, { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './CustomerReviews.css';
import { customerReviews } from '../../data/homeData';

gsap.registerPlugin(ScrollTrigger);

const CustomerReviews = () => {
  const sectionRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    const cards = sectionRef.current?.querySelectorAll('.voylla-review-card');
    if (!cards || cards.length === 0) return;

    gsap.fromTo(
      cards,
      { y: 30, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 85%',
          once: true,
        },
      }
    );
  }, []);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const offset = direction === 'left' ? -340 : 340;
      scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span
          key={i}
          className={`voylla-star ${i <= rating ? 'voylla-star--filled' : 'voylla-star--empty'}`}
        >
          ★
        </span>
      );
    }
    return stars;
  };

  return (
    <section className="voylla-reviews-section" ref={sectionRef} aria-label="Customer Reviews">
      <div className="voylla-reviews-container">
        {/* Section Header with Flanking Lines */}
        <div className="voylla-reviews__header">
          <span className="voylla-reviews-line" aria-hidden="true" />
          <h2 className="voylla-reviews__title">CUSTOMER REVIEWS</h2>
          <span className="voylla-reviews-line" aria-hidden="true" />
        </div>

        {/* Carousel Wrapper */}
        <div className="voylla-reviews__carousel-wrap">
          {/* Left Arrow Button */}
          <button
            className="voylla-reviews-arrow voylla-reviews-arrow--prev"
            onClick={() => scroll('left')}
            aria-label="Previous customer reviews"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#222"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          {/* Reviews Track */}
          <div className="voylla-reviews__track" ref={scrollRef}>
            {customerReviews.map((rev) => (
              <div key={rev.id} className="voylla-review-card-wrapper">
                {/* Floating Customer Photo (Overlapping Top Border) */}
                <div className="voylla-review-avatar-box">
                  <img
                    src={rev.photo}
                    alt={rev.alt || rev.author}
                    className="voylla-review-avatar"
                    loading="lazy"
                  />
                </div>

                {/* White Review Card Body */}
                <div className="voylla-review-card">
                  <h3 className="voylla-review-card__headline">{rev.title}</h3>
                  <p className="voylla-review-card__comment">{rev.comment}</p>
                  <div className="voylla-review-card__stars" aria-label={`${rev.rating} out of 5 stars`}>
                    {renderStars(rev.rating)}
                  </div>
                  <span className="voylla-review-card__author">{rev.author}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Right Arrow Button */}
          <button
            className="voylla-reviews-arrow voylla-reviews-arrow--next"
            onClick={() => scroll('right')}
            aria-label="Next customer reviews"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#222"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
};

export default CustomerReviews;
