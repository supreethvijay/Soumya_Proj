/**
 * Unified Security — Core Interactions
 * - Accessible mobile navigation drawer
 * - Sticky header scroll state
 * - Expandable service descriptions on Inquiry Services Page
 * - Client-side validation & dispatch request confirmation on quote forms
 * - Progressive-enhancement scroll reveal animations
 */

(() => {
  'use strict';

  document.documentElement.classList.add('js-ready');

  /* ------------------------------------------------------------------
     1. Sticky Header Scroll State
     ------------------------------------------------------------------ */
  const header = document.querySelector('.site-header');
  if (header) {
    const syncHeaderState = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    syncHeaderState();
    window.addEventListener('scroll', syncHeaderState, { passive: true });
  }

  /* ------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------ */
  const navToggle = document.querySelector('[data-nav-toggle]');
  const mobileNav = document.querySelector('[data-mobile-nav]');

  if (navToggle && mobileNav) {
    const closeMenu = () => {
      navToggle.setAttribute('aria-expanded', 'false');
      mobileNav.classList.remove('is-open');
      mobileNav.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('nav-open');
    };

    const openMenu = () => {
      navToggle.setAttribute('aria-expanded', 'true');
      mobileNav.classList.add('is-open');
      mobileNav.setAttribute('aria-hidden', 'false');
      document.body.classList.add('nav-open');
    };

    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileNav.classList.contains('is-open')) {
        closeMenu();
        navToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && mobileNav.classList.contains('is-open')) {
        closeMenu();
      }
    });
  }

  /* ------------------------------------------------------------------
     3. Inquiry Services Page — "Show more" / "Show less" Toggles
     ------------------------------------------------------------------ */
  document.querySelectorAll('[data-expand-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      const card = button.closest('.service-catalog-card');
      if (!card) return;
      const expanded = card.classList.toggle('is-expanded');
      button.setAttribute('aria-expanded', String(expanded));
      button.textContent = expanded ? 'Show less' : 'Show more';
    });
  });

  /* ------------------------------------------------------------------
     4. Dispatch & Guard Coverage Request Forms
     ------------------------------------------------------------------ */
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  document.querySelectorAll('[data-dispatch-form]').forEach((form) => {
    const feedback = form.querySelector('[data-form-feedback]');
    const fields = Array.from(form.querySelectorAll('input, select, textarea'));

    const validateField = (field) => {
      const wrapper = field.closest('.form-field');
      const errorEl = wrapper ? wrapper.querySelector('.form-error') : null;
      const value = field.value.trim();
      let errorMessage = '';

      if (field.hasAttribute('required') && !value) {
        errorMessage = 'This field is required.';
      } else if (field.type === 'email' && value && !emailRegex.test(value)) {
        errorMessage = 'Please enter a valid work email address.';
      }

      if (errorMessage) {
        field.setAttribute('aria-invalid', 'true');
        if (errorEl) {
          errorEl.textContent = errorMessage;
          errorEl.classList.add('is-visible');
        }
        return false;
      }

      field.removeAttribute('aria-invalid');
      if (errorEl) {
        errorEl.textContent = '';
        errorEl.classList.remove('is-visible');
      }
      return true;
    };

    fields.forEach((field) => {
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true') {
          validateField(field);
        }
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      let firstInvalid = null;
      let isValid = true;

      fields.forEach((field) => {
        if (!validateField(field)) {
          isValid = false;
          if (!firstInvalid) firstInvalid = field;
        }
      });

      if (!isValid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const formData = new FormData(form);
      const firstName = (formData.get('firstName') || '').toString().trim();
      const serviceType = (
        formData.get('postType') ||
        formData.get('coverageType') ||
        'Security Dispatch'
      ).toString().trim();
      const refCode = `UNS-${Math.floor(100000 + Math.random() * 900000)}`;

      if (feedback) {
        feedback.innerHTML = '';
        const titleEl = document.createElement('strong');
        titleEl.textContent = `Dispatch Request Logged — Ref #${refCode}`;

        const msgEl = document.createElement('span');
        msgEl.textContent = `Thank you${firstName ? `, ${firstName}` : ''}. Our 24/7 Greater Los Angeles dispatch desk has received your ${serviceType} inquiry and will respond within 15 minutes. For immediate emergency deployment, call (213) 555-0199.`;

        feedback.append(titleEl, msgEl);
        feedback.classList.add('is-visible');
      }

      form.reset();
    });
  });

  /* ------------------------------------------------------------------
     5. Progressive Scroll Reveal
     ------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealEls.length > 0) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
      );

      revealEls.forEach((el) => observer.observe(el));
    }
  }
})();

