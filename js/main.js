/* ==========================================================================
   প্রস্তুতি (Prostuti) — Main Interactive Script (Vanilla ES6+)
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     Helpers: Bengali Digits & Toast
     ------------------------------------------------------------------------ */
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const toBengaliDigits = (value) =>
    String(value).replace(/\d/g, (digit) => bnDigits[Number(digit)]);

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('toast');
    const msgEl = document.getElementById('toastMessage');
    if (!toast || !msgEl) return;

    msgEl.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     1. Lucide Icons
     ------------------------------------------------------------------------ */
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  /* ------------------------------------------------------------------------
     2. Lenis Smooth Scrolling & Anchor Links
     ------------------------------------------------------------------------ */
  let lenis = null;
  if (!prefersReducedMotion && typeof window.Lenis === 'function') {
    lenis = new window.Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  const getNavOffset = () => {
    const nav = document.getElementById('navbar');
    return nav ? -(nav.offsetHeight + 12) : -84;
  };

  function scrollToTarget(targetEl) {
    if (!targetEl) return;
    if (lenis) {
      lenis.scrollTo(targetEl, { offset: getNavOffset(), duration: 1.2 });
    } else {
      const top = targetEl.getBoundingClientRect().top + window.scrollY + getNavOffset();
      window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        scrollToTarget(target);
      }
    });
  });

  /* ------------------------------------------------------------------------
     3. Scroll Progress Bar, Sticky Navbar, Parallax & Scroll-Spy
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById('scrollProgressBar');
  const navbar = document.getElementById('navbar');
  const spyLinks = Array.from(document.querySelectorAll('.nav-link[data-spy]'));
  const spySections = spyLinks
    .map((link) => document.getElementById(link.dataset.spy))
    .filter(Boolean);
  const parallaxItems = Array.from(document.querySelectorAll('[data-parallax]'));

  function updateOnScroll() {
    const scrollY = window.scrollY || window.pageYOffset;

    // Progress bar
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }

    // Sticky navbar blur
    if (navbar) {
      navbar.classList.toggle('scrolled', scrollY > 18);
    }

    // Scroll-spy
    if (spySections.length) {
      const probeY = scrollY + 150;
      let activeId = null;
      for (const sec of spySections) {
        if (probeY >= sec.offsetTop) {
          activeId = sec.id;
        }
      }
      spyLinks.forEach((link) => {
        link.classList.toggle('active', link.dataset.spy === activeId);
      });
    }

    // Hero floating cards subtle parallax
    if (!prefersReducedMotion && parallaxItems.length && scrollY < window.innerHeight * 1.3) {
      parallaxItems.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax || '0');
        const offset = Math.round(scrollY * speed);
        const baseRotate = el.classList.contains('hero-float-left') ? '-2.5deg' : '2deg';
        el.style.transform = `translate3d(0, ${offset}px, 0) rotate(${baseRotate})`;
      });
    }
  }

  window.addEventListener('scroll', updateOnScroll, { passive: true });
  updateOnScroll();

  /* ------------------------------------------------------------------------
     4. Scroll Reveal & Bengali Count-Up Animations
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length && 'IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObs = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  const statNums = document.querySelectorAll('.stat-num[data-count]');
  function animateStat(el) {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || '';
    if (Number.isNaN(target)) return;

    if (prefersReducedMotion) {
      el.textContent = toBengaliDigits(target) + suffix;
      return;
    }

    const duration = 1100;
    const start = performance.now();
    function step(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);
      el.textContent = toBengaliDigits(current) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if (statNums.length && 'IntersectionObserver' in window) {
    const statObs = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateStat(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    statNums.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        animateStat(el);
      } else {
        statObs.observe(el);
      }
    });
  } else {
    statNums.forEach((el) => animateStat(el));
  }

  /* ------------------------------------------------------------------------
     5. Hero Class Chips & AI Tutor Sample Toggle
     ------------------------------------------------------------------------ */
  const classChips = document.querySelectorAll('.class-chip');
  const classPickerNote = document.getElementById('classPickerNote');
  const levelBadges = document.querySelectorAll('.js-level-badge');

  const classDescriptions = {
    'ক্লাস ৮': 'ক্লাস ৮ বাংলা, ইংরেজি ও ICT-এর মূল টপিক দিয়ে ডেমো শুরু করুন।',
    SSC: 'SSC বাংলা, ইংরেজি ও ICT-এর বোর্ড উপযোগী ডেমো শুরু করুন।',
    HSC: 'HSC বাংলা, ইংরেজি ও ICT দিয়ে ডেমো শুরু করুন।',
    অনার্স: 'অনার্স ভাষা ও প্রযুক্তি দক্ষতার নির্বাচিত ডেমো শুরু করুন।',
  };

  classChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const selected = chip.dataset.class;
      classChips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');

      if (classPickerNote && classDescriptions[selected]) {
        classPickerNote.textContent = classDescriptions[selected];
      }

      levelBadges.forEach((badge) => {
        badge.textContent = selected;
      });
    });
  });

  const tutorExamples = [
    {
      q: 'বাইনারিতে ১০ মানে কি দশ?',
      greeting: 'দারুণ প্রশ্ন! একটা সহজ উদাহরণ ভাবুন।',
      answer: 'দশমিক পদ্ধতিতে ভিত্তি ১০, কিন্তু বাইনারিতে ভিত্তি ২। তাই বাইনারি ১০ = (১ × ২¹) + (০ × ২⁰) = ২।',
      source: 'নমুনা পাঠ: সংখ্যা পদ্ধতি',
    },
    {
      q: 'Passive voice চেনার সহজ উপায় কী?',
      greeting: 'খুব সুন্দর প্রশ্ন! মূল সূত্রটা মনে রাখুন।',
      answer: 'বাক্যে Subject নিজে কাজ না করে যখন কাজের ফল গ্রহণ করে এবং be verb + V3 (past participle) থাকে, তখন সেটি Passive voice হয়। যেমন: The book was read by Rina.',
      source: 'নমুনা পাঠ: English Grammar',
    },
  ];

  let currentTutorIdx = 0;
  const toggleTutorBtn = document.getElementById('toggleTutorExample');
  if (toggleTutorBtn) {
    toggleTutorBtn.addEventListener('click', () => {
      currentTutorIdx = (currentTutorIdx + 1) % tutorExamples.length;
      const ex = tutorExamples[currentTutorIdx];
      const qSpan = document.querySelector('#tutorQuestion span');
      const gEl = document.getElementById('tutorGreeting');
      const aEl = document.getElementById('tutorAnswer');
      const sEl = document.getElementById('tutorSource');

      if (qSpan) qSpan.textContent = ex.q;
      if (gEl) gEl.textContent = ex.greeting;
      if (aEl) aEl.textContent = ex.answer;
      if (sEl) sEl.textContent = ex.source;
    });
  }

  /* ------------------------------------------------------------------------
     6. Testimonials Marquee Seamless Duplication
     ------------------------------------------------------------------------ */
  ['marqueeTrack1', 'marqueeTrack2'].forEach((id) => {
    const track = document.getElementById(id);
    if (!track) return;
    const cards = Array.from(track.children);
    cards.forEach((card) => {
      const clone = card.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });
  });

  /* ------------------------------------------------------------------------
     7. Enhanced FAQ Accordion (Single Open + Keyboard Support)
     ------------------------------------------------------------------------ */
  const faqItems = Array.from(document.querySelectorAll('.faq-item'));
  const faqTriggers = faqItems
    .map((item) => item.querySelector('.faq-trigger'))
    .filter(Boolean);

  function setFaqState(targetItem, open) {
    const trigger = targetItem.querySelector('.faq-trigger');
    targetItem.classList.toggle('is-open', open);
    if (trigger) {
      trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
  }

  faqTriggers.forEach((trigger, index) => {
    trigger.addEventListener('click', () => {
      const parent = trigger.closest('.faq-item');
      const isCurrentlyOpen = parent.classList.contains('is-open');

      faqItems.forEach((item) => setFaqState(item, false));
      if (!isCurrentlyOpen) {
        setFaqState(parent, true);
      }
    });

    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        faqTriggers[(index + 1) % faqTriggers.length].focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        faqTriggers[(index - 1 + faqTriggers.length) % faqTriggers.length].focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        faqTriggers[0].focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        faqTriggers[faqTriggers.length - 1].focus();
      }
    });
  });

  /* ------------------------------------------------------------------------
     8. Reusable Custom Dropdown / Select Component
     ------------------------------------------------------------------------ */
  class CustomSelect {
    constructor(root) {
      this.root = root;
      this.trigger = root.querySelector('.custom-select-trigger');
      this.valueText = root.querySelector('.custom-select-text');
      this.panel = root.querySelector('.custom-select-panel');
      this.options = Array.from(root.querySelectorAll('.custom-select-option'));
      this.focusedIndex = Math.max(
        0,
        this.options.findIndex((opt) => opt.classList.contains('is-selected'))
      );

      this.bindEvents();
    }

    isOpen() {
      return this.root.classList.contains('is-open');
    }

    open() {
      // Close other open dropdowns
      document.querySelectorAll('[data-custom-select].is-open').forEach((other) => {
        if (other !== this.root) other.classList.remove('is-open', 'is-flipped-up');
      });

      // Auto-flip upward if insufficient space below
      const rect = this.trigger.getBoundingClientRect();
      const panelHeight = this.panel ? Math.max(this.panel.scrollHeight, 210) : 220;
      const spaceBelow = window.innerHeight - rect.bottom;
      this.root.classList.toggle('is-flipped-up', spaceBelow < panelHeight && rect.top > panelHeight);

      this.root.classList.add('is-open');
      this.trigger.setAttribute('aria-expanded', 'true');
      this.highlightOption(this.focusedIndex);
    }

    close(returnFocus = false) {
      this.root.classList.remove('is-open', 'is-flipped-up');
      this.trigger.setAttribute('aria-expanded', 'false');
      this.options.forEach((opt) => opt.classList.remove('is-focused'));
      if (returnFocus) this.trigger.focus();
    }

    highlightOption(index) {
      this.focusedIndex = (index + this.options.length) % this.options.length;
      this.options.forEach((opt, i) => {
        opt.classList.toggle('is-focused', i === this.focusedIndex);
      });
    }

    selectOption(index) {
      const opt = this.options[index];
      if (!opt) return;

      this.options.forEach((o) => {
        o.classList.remove('is-selected');
        o.setAttribute('aria-selected', 'false');
      });
      opt.classList.add('is-selected');
      opt.setAttribute('aria-selected', 'true');

      const labelSpan = opt.querySelector('.option-left > span');
      if (this.valueText && labelSpan) {
        this.valueText.innerHTML = labelSpan.innerHTML;
      }

      this.focusedIndex = index;
      this.root.dataset.value = opt.dataset.value || '';
      this.close(true);

      this.root.dispatchEvent(
        new CustomEvent('customselect:change', {
          detail: { value: opt.dataset.value, name: this.root.dataset.name },
          bubbles: true,
        })
      );
    }

    bindEvents() {
      this.trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        this.isOpen() ? this.close() : this.open();
      });

      this.options.forEach((opt, idx) => {
        opt.addEventListener('click', (e) => {
          e.stopPropagation();
          this.selectOption(idx);
        });
      });

      this.trigger.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (!this.isOpen()) {
            this.open();
          } else {
            this.highlightOption(this.focusedIndex + 1);
          }
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (!this.isOpen()) {
            this.open();
          } else {
            this.highlightOption(this.focusedIndex - 1);
          }
        } else if (e.key === 'Enter' || e.key === ' ') {
          if (this.isOpen()) {
            e.preventDefault();
            this.selectOption(this.focusedIndex);
          }
        } else if (e.key === 'Escape' && this.isOpen()) {
          e.preventDefault();
          this.close(true);
        }
      });
    }
  }

  document.querySelectorAll('[data-custom-select]').forEach((el) => new CustomSelect(el));

  document.addEventListener('click', (e) => {
    document.querySelectorAll('[data-custom-select].is-open').forEach((el) => {
      if (!el.contains(e.target)) {
        el.classList.remove('is-open');
        const btn = el.querySelector('.custom-select-trigger');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('[data-custom-select].is-open').forEach((el) => {
        el.classList.remove('is-open');
        const btn = el.querySelector('.custom-select-trigger');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
    }
  });

  /* ------------------------------------------------------------------------
     9. Mobile Drawer Menu (Slides in from right + Body Scroll Lock)
     ------------------------------------------------------------------------ */
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerOverlay = document.getElementById('drawerOverlay');
  const drawerCloseBtn = document.getElementById('drawerCloseBtn');
  const drawerLinks = document.querySelectorAll('.drawer-link, .drawer-footer a');

  function openMobileMenu() {
    if (!mobileDrawer || !drawerOverlay || !hamburgerBtn) return;
    mobileDrawer.classList.add('is-open');
    drawerOverlay.classList.add('is-open');
    hamburgerBtn.classList.add('is-open');
    hamburgerBtn.setAttribute('aria-expanded', 'true');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('menu-open');
    if (lenis) lenis.stop();
  }

  function closeMobileMenu() {
    if (!mobileDrawer || !drawerOverlay || !hamburgerBtn) return;
    mobileDrawer.classList.remove('is-open');
    drawerOverlay.classList.remove('is-open');
    hamburgerBtn.classList.remove('is-open');
    hamburgerBtn.setAttribute('aria-expanded', 'false');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('menu-open');
    if (lenis) lenis.start();
  }

  if (hamburgerBtn) {
    hamburgerBtn.addEventListener('click', () => {
      const isOpen = mobileDrawer && mobileDrawer.classList.contains('is-open');
      isOpen ? closeMobileMenu() : openMobileMenu();
    });
  }

  if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeMobileMenu);
  if (drawerOverlay) drawerOverlay.addEventListener('click', closeMobileMenu);

  drawerLinks.forEach((link) => {
    link.addEventListener('click', () => {
      closeMobileMenu();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileDrawer && mobileDrawer.classList.contains('is-open')) {
      closeMobileMenu();
      if (hamburgerBtn) hamburgerBtn.focus();
    }
  });

  /* ------------------------------------------------------------------------
     10. Demo Buttons & Feedback Toast Interactions
     ------------------------------------------------------------------------ */
  /* ------------------------------------------------------------------------
     10. Demo Buttons, Phone Validation, Feedback Modal & PWA
     ------------------------------------------------------------------------ */
  const phoneInput = document.getElementById('phoneInput');
  const phoneFieldWrap = document.getElementById('phoneFieldWrap');
  function validatePhone(triggerShake = false) {
    if (!phoneInput || !phoneFieldWrap) return true;
    const raw = phoneInput.value.replace(/\s+/g, '');
    if (raw === '') {
      phoneFieldWrap.classList.remove('has-error');
      return true;
    }
    const isValid = /^01\d{9}$/.test(raw);
    phoneFieldWrap.classList.toggle('has-error', !isValid);
    if (!isValid && triggerShake) {
      phoneFieldWrap.classList.remove('is-shaking');
      void phoneFieldWrap.offsetWidth;
      phoneFieldWrap.classList.add('is-shaking');
    }
    return isValid;
  }

  if (phoneInput) {
    phoneInput.addEventListener('input', () => {
      phoneInput.value = phoneInput.value.replace(/[^\d]/g, '').slice(0, 11);
      if (/^01\d{9}$/.test(phoneInput.value)) {
        phoneFieldWrap.classList.remove('has-error');
      }
    });
    phoneInput.addEventListener('blur', () => validatePhone(true));
  }

  const feedbackBtn = document.getElementById('feedbackBtn');
  const feedbackModal = document.getElementById('feedbackModal');
  const closeFeedbackBtn = document.getElementById('closeFeedbackBtn');
  const submitFeedbackBtn = document.getElementById('submitFeedbackBtn');
  const feedbackFormWrap = document.getElementById('feedbackFormWrap');
  const feedbackThanks = document.getElementById('feedbackThanks');

  if (feedbackBtn && feedbackModal) {
    feedbackBtn.addEventListener('click', () => {
      if (feedbackFormWrap) feedbackFormWrap.style.display = 'block';
      if (feedbackThanks) feedbackThanks.style.display = 'none';
      feedbackModal.classList.add('is-open');
    });
  }
  if (closeFeedbackBtn && feedbackModal) {
    closeFeedbackBtn.addEventListener('click', () => feedbackModal.classList.remove('is-open'));
  }
  document.querySelectorAll('[data-star]').forEach((starBtn) => {
    starBtn.addEventListener('click', () => {
      const rating = Number(starBtn.dataset.star);
      document.querySelectorAll('[data-star]').forEach((b) => {
        const active = Number(b.dataset.star) <= rating;
        b.style.color = active ? '#f59e0b' : '';
      });
    });
  });
  if (submitFeedbackBtn) {
    submitFeedbackBtn.addEventListener('click', () => {
      if (feedbackFormWrap) feedbackFormWrap.style.display = 'none';
      if (feedbackThanks) feedbackThanks.style.display = 'block';
    });
  }

  document.querySelectorAll('[data-social-soon]').forEach((btn) => {
    btn.addEventListener('click', () => {
      showToast(`${btn.dataset.socialSoon} পেজ শীঘ্রই যুক্ত হচ্ছে।`);
    });
  });

  const demoStartBtn = document.getElementById('demoStartBtn');
  if (demoStartBtn) {
    demoStartBtn.addEventListener('click', () => {
      const selectEl = document.querySelector('[data-name="loginClass"]');
      const chosen = selectEl && selectEl.dataset.value ? selectEl.dataset.value : 'HSC';
      demoStartBtn.classList.add('is-loading');
      demoStartBtn.innerHTML = '<span class="btn-spinner" aria-hidden="true"></span><span>ডেমো প্রস্তুত হচ্ছে...</span>';
      setTimeout(() => {
        window.location.href = `demo.html?class=${encodeURIComponent(chosen)}`;
      }, 420);
    });
  }

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  const googleLoginBtn = document.getElementById('googleLoginBtn');
  if (googleLoginBtn) {
    googleLoginBtn.addEventListener('click', () => {
      showToast('ডেমো পরিবেশে Google সাইন-ইন সংযুক্ত নেই।');
    });
  }

  /* ------------------------------------------------------------------------
     11. Day / Night Sky Theme Toggle
     ------------------------------------------------------------------------ */
  const themeToggles = document.querySelectorAll('[data-theme-toggle]');
  function syncThemeUI(isDark) {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    themeToggles.forEach((btn) => {
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    });
  }

  const initialDark = document.documentElement.getAttribute('data-theme') === 'dark';
  syncThemeUI(initialDark);

  themeToggles.forEach((btn) => {
    btn.addEventListener('click', () => {
      const currentlyDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const nextDark = !currentlyDark;
      syncThemeUI(nextDark);
      try {
        localStorage.setItem('prostuti-theme', nextDark ? 'dark' : 'light');
      } catch (e) {}
    });
  });

  /* ------------------------------------------------------------------------
     12. Demo Dashboard Tabs, URL Params & Interactive Quizzes
     ------------------------------------------------------------------------ */
  const demoTabs = document.querySelectorAll('[data-demo-tab]');
  const demoPanels = document.querySelectorAll('[data-demo-panel]');

  function activateDemoTab(tabName) {
    if (!demoTabs.length || !demoPanels.length) return;
    const valid = Array.from(demoPanels).some((p) => p.dataset.demoPanel === tabName);
    const targetTab = valid ? tabName : 'overview';

    demoTabs.forEach((t) => t.classList.toggle('is-active', t.dataset.demoTab === targetTab));
    demoPanels.forEach((p) => p.classList.toggle('is-active', p.dataset.demoPanel === targetTab));
  }

  if (demoTabs.length) {
    const params = new URLSearchParams(window.location.search);
    const subjectParam = params.get('subject');
    const classParam = params.get('class');
    const hashTab = window.location.hash ? window.location.hash.replace('#', '') : '';

    const classLabel = document.getElementById('demoClassLabel');
    if (classLabel && classParam) {
      classLabel.textContent = classParam;
    }

    if (subjectParam) {
      activateDemoTab(subjectParam);
    } else if (hashTab) {
      activateDemoTab(hashTab);
    }

    demoTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        activateDemoTab(btn.dataset.demoTab);
      });
    });

    document.querySelectorAll('[data-jump-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activateDemoTab(btn.dataset.jumpTab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  document.querySelectorAll('[data-quiz]').forEach((quiz) => {
    const options = quiz.querySelectorAll('.quiz-opt');
    const msgEl = quiz.querySelector('[data-quiz-msg]');
    options.forEach((opt) => {
      opt.addEventListener('click', () => {
        options.forEach((o) => o.classList.remove('is-correct', 'is-wrong'));
        const isRight = opt.dataset.correct === 'true';
        opt.classList.add(isRight ? 'is-correct' : 'is-wrong');
        if (msgEl) {
          msgEl.textContent = isRight
            ? 'চমৎকার! আপনার উত্তরটি সঠিক হয়েছে।'
            : 'আবার চেষ্টা করুন—উপরের নমুনা পাঠটি একবার দেখে নিন।';
        }
      });
    });
  });
})();
