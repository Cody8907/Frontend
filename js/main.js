/**
 * main.js
 * Core UI Logic, Preloader, and Bento-to-Accordion (Feature 2) Interaction Engine.
 */

(function () {
  'use strict';

  // State
  let activeFeatureIndex = 0; // Default to first card
  let isMobileView = window.innerWidth <= 768;

  // DOM Elements
  const preloader = document.getElementById('preloader');
  const bentoCards = document.querySelectorAll('.bento-card');
  const primaryCtaBtn = document.getElementById('primary-cta-btn');

  /* ==========================================================================
     1. Preloader Orchestration & Entry Animations
     ========================================================================== */
  function initPreloader() {
    if (!preloader) return;

    // Minimum display time for branding, then fade out
    setTimeout(() => {
      // Fade out preloader overlay
      preloader.style.opacity = '0';
      preloader.style.visibility = 'hidden';
      document.body.classList.remove('loading');

      // Orchestrate page entry animations
      triggerEntryAnimations();
    }, 280); // Fades out well within the 500ms time-to-interactive limit
  }

  function triggerEntryAnimations() {
    // Select hero elements for sequential hardware-accelerated animations using WAAPI
    const heroBadge = document.querySelector('.hero-badge');
    const heroTitle = document.querySelector('.hero-title');
    const heroSubtitle = document.querySelector('.hero-subtitle');
    const heroCtas = document.querySelector('.hero-ctas');
    const heroVisual = document.querySelector('.hero-visual-panel');

    const elementsToAnimate = [heroBadge, heroTitle, heroSubtitle, heroCtas, heroVisual].filter(Boolean);

    elementsToAnimate.forEach((element, index) => {
      // Set initial state
      element.style.opacity = '0';
      element.style.transform = 'translateY(16px)';

      // Animate in sequence (staggered)
      element.animate([
        { opacity: 0, transform: 'translateY(16px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], {
        duration: 350,
        delay: index * 60,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)', // ease-out curve
        fill: 'forwards'
      });
    });
  }

  /* ==========================================================================
     2. Bento-to-Accordion Component (Feature 2)
     ========================================================================== */
  
  /**
   * Smoothly animates the height and opacity of an element using the Web Animations API (WAAPI).
   */
  function animateAccordionHeight(element, startHeight, endHeight, duration = 300) {
    // Cancel any ongoing animations on this element to prevent conflicts
    element.getAnimations().forEach(animation => animation.cancel());

    const isCollapsing = endHeight === 0;

    return element.animate([
      { 
        height: `${startHeight}px`, 
        opacity: isCollapsing ? 1 : 0 
      },
      { 
        height: `${endHeight}px`, 
        opacity: isCollapsing ? 0 : 1 
      }
    ], {
      duration: duration,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)', // ease-in-out curve for structural reflows
      fill: 'both'
    });
  }

  /**
   * Set up desktop hover states and mobile click triggers
   */
  function setupBentoAccordion() {
    bentoCards.forEach((card, index) => {
      const header = card.querySelector('.bento-card-header');
      const body = card.querySelector('.bento-card-body');
      
      // Desktop: hover transition
      card.addEventListener('mouseenter', () => {
        if (window.innerWidth > 768) {
          if (activeFeatureIndex !== index) {
            updateActiveFeature(index, false); // Update index context without accordion animations
          }
        }
      });

      // Mobile: Accordion header click transition
      if (header) {
        header.addEventListener('click', (e) => {
          if (window.innerWidth <= 768) {
            e.preventDefault();
            if (activeFeatureIndex !== index) {
              updateActiveFeature(index, true); // Update with WAAPI smooth animation
            }
          }
        });
      }
    });
  }

  /**
   * Core state transition logic
   */
  function updateActiveFeature(newIndex, animate = true) {
    const prevIndex = activeFeatureIndex;
    activeFeatureIndex = newIndex;

    const prevCard = document.getElementById(`bento-card-${prevIndex}`);
    const newCard = document.getElementById(`bento-card-${newIndex}`);

    if (window.innerWidth <= 768) {
      // Mobile Accordion state and heights animation
      bentoCards.forEach((card, index) => {
        const body = card.querySelector('.bento-card-body');
        const headerBtn = card.querySelector('.bento-card-header');

        if (index === newIndex) {
          card.classList.add('active');
          if (headerBtn) headerBtn.setAttribute('aria-expanded', 'true');

          if (animate && body) {
            // Animate opening
            const targetHeight = body.scrollHeight;
            animateAccordionHeight(body, 0, targetHeight);
          } else if (body) {
            body.style.height = 'auto';
            body.style.opacity = '1';
          }
        } else if (index === prevIndex) {
          card.classList.remove('active');
          if (headerBtn) headerBtn.setAttribute('aria-expanded', 'false');

          if (animate && body) {
            // Animate collapsing
            const currentHeight = body.clientHeight;
            animateAccordionHeight(body, currentHeight, 0).onfinish = () => {
              body.style.height = '0';
            };
          } else if (body) {
            body.style.height = '0';
            body.style.opacity = '0';
          }
        } else {
          // Force others to close state
          card.classList.remove('active');
          if (headerBtn) headerBtn.setAttribute('aria-expanded', 'false');
          if (body) {
            body.style.height = '0';
            body.style.opacity = '0';
          }
        }
      });
    } else {
      // Desktop Bento Grid hover state sync
      bentoCards.forEach((card, index) => {
        const body = card.querySelector('.bento-card-body');
        const headerBtn = card.querySelector('.bento-card-header');

        // Reset inline styles set by mobile animations
        if (body) {
          body.style.height = '';
          body.style.opacity = '';
        }

        if (index === newIndex) {
          card.classList.add('active');
          if (headerBtn) headerBtn.setAttribute('aria-expanded', 'true');
        } else {
          card.classList.remove('active');
          if (headerBtn) headerBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  /* ==========================================================================
     3. Context Lock / Layout Resize Handler
     ========================================================================== */
  function handleResize() {
    const isMobileNow = window.innerWidth <= 768;
    
    // Check if we crossed the breakpoint
    if (isMobileNow !== isMobileView) {
      isMobileView = isMobileNow;

      // Programmatically transfer the active context index smoothly
      updateActiveFeature(activeFeatureIndex, false);
    }
  }

  // Optimize resize handling with requestAnimationFrame
  let resizeTimeout;
  window.addEventListener('resize', () => {
    if (resizeTimeout) {
      window.cancelAnimationFrame(resizeTimeout);
    }
    resizeTimeout = window.requestAnimationFrame(handleResize);
  });

  /* ==========================================================================
     4. Helper & Asset Interaction
     ========================================================================== */
  function setupAssetDriveAction() {
    if (primaryCtaBtn) {
      primaryCtaBtn.addEventListener('click', (e) => {
        e.preventDefault();
        alert('Navigating to the Competition Asset Drive folder: C:/Users/arulk/.gemini/antigravity/scratch/frontend-battle-assets/Frontend Battle Phase 1');
      });
    }
  }

  /* ==========================================================================
     Initialization
     ========================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initPreloader();
    setupBentoAccordion();
    setupAssetDriveAction();
    
    // Run initial state setup based on viewport
    updateActiveFeature(activeFeatureIndex, false);
  });

})();
