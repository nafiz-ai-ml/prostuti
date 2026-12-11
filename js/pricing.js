/* ==========================================================================
   প্রস্তুতি (Prostuti) — Pricing Page Logic
   ========================================================================== */

(() => {
  'use strict';

  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const toBn = (v) => String(v).replace(/\d/g, (d) => bnDigits[Number(d)]);

  /* 1. Monthly / Yearly Gliding Pill Toggle + Dynamic Price Animation */
  const toggleWrap = document.getElementById('billingToggle');
  const pillBg = toggleWrap ? toggleWrap.querySelector('.billing-pill-bg') : null;
  const billingBtns = document.querySelectorAll('[data-billing]');
  const billingNoteEls = document.querySelectorAll('[data-billing-note]');
  const priceEls = document.querySelectorAll('[data-price-monthly]');
  const periodEls = document.querySelectorAll('[data-period-label]');

  function positionBillingPill(activeBtn) {
    if (!pillBg || !activeBtn) return;
    pillBg.style.width = `${activeBtn.offsetWidth}px`;
    pillBg.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
  }

  function animatePrice(el, targetNum) {
    const startNum = parseInt(el.dataset.currentVal || targetNum, 10);
    el.dataset.currentVal = String(targetNum);
    if (startNum === targetNum || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = `৳${toBn(targetNum)}`;
      return;
    }
    const dur = 360;
    const t0 = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = Math.round(startNum + (targetNum - startNum) * eased);
      el.textContent = `৳${toBn(val)}`;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const initialActiveBtn = document.querySelector('[data-billing].is-active');
  if (initialActiveBtn) {
    requestAnimationFrame(() => positionBillingPill(initialActiveBtn));
    window.addEventListener('resize', () => {
      const cur = document.querySelector('[data-billing].is-active');
      if (cur) positionBillingPill(cur);
    });
  }

  billingBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.billing;
      const isYearly = mode === 'yearly';
      if (toggleWrap) toggleWrap.classList.toggle('is-yearly', isYearly);

      billingBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      positionBillingPill(btn);

      priceEls.forEach((el) => {
        const target = parseInt(isYearly ? el.dataset.priceYearly : el.dataset.priceMonthly, 10);
        if (!Number.isNaN(target)) animatePrice(el, target);
      });

      periodEls.forEach((el) => {
        el.textContent = isYearly ? '/বছর' : '/মাস';
      });

      billingNoteEls.forEach((el) => {
        el.textContent = isYearly ? el.dataset.yearlyText : el.dataset.monthlyText;
      });
    });
  });

  /* 2. Mobile Feature Expander */
  document.querySelectorAll('[data-expand-features]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.plan-card');
      if (!card) return;
      const collapsed = card.classList.toggle('is-collapsed');
      btn.textContent = collapsed ? 'সব দেখুন' : 'কম দেখুন';
    });
  });

  /* 3. Waitlist Modal ("আমাকে জানান") */
  const waitlistModal = document.getElementById('waitlistModal');
  const waitlistPlanName = document.getElementById('waitlistPlanName');
  const waitlistInput = document.getElementById('waitlistInput');
  const waitlistError = document.getElementById('waitlistError');
  const waitlistSuccess = document.getElementById('waitlistSuccess');
  const waitlistForm = document.getElementById('waitlistForm');

  document.querySelectorAll('[data-open-waitlist]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (waitlistPlanName) waitlistPlanName.textContent = btn.dataset.openWaitlist;
      if (waitlistSuccess) waitlistSuccess.style.display = 'none';
      if (waitlistForm) waitlistForm.style.display = 'block';
      if (waitlistError) waitlistError.textContent = '';
      if (waitlistModal) waitlistModal.classList.add('is-open');
    });
  });

  const closeWaitlist = document.getElementById('closeWaitlistBtn');
  if (closeWaitlist && waitlistModal) {
    closeWaitlist.addEventListener('click', () => waitlistModal.classList.remove('is-open'));
  }

  if (waitlistForm) {
    waitlistForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = (waitlistInput ? waitlistInput.value : '').trim();
      const isPhone = /^01\d{9}$/.test(val);
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      if (!isPhone && !isEmail) {
        if (waitlistError) waitlistError.textContent = 'সঠিক ইমেইল অথবা ১১ সংখ্যার মোবাইল নম্বর দিন।';
        return;
      }
      if (waitlistError) waitlistError.textContent = '';
      waitlistForm.style.display = 'none';
      if (waitlistSuccess) waitlistSuccess.style.display = 'block';
    });
  }

  /* 4. Plan Recommender Quiz */
  const selections = { goal: 'regular', ai: 'sometimes', time: '30' };
  const recPlanTitle = document.getElementById('recPlanTitle');
  const recPlanBtn = document.getElementById('recPlanScroll');

  function updateRecommendation() {
    let plan = 'standard';
    let label = 'স্ট্যান্ডার্ড প্ল্যান — নিয়মিত অনুশীলনের জন্য সেরা';
    if (selections.goal === 'explore' && selections.ai === 'no') {
      plan = 'free';
      label = 'ফ্রি ডেমো প্ল্যান — ঘুরে দেখার জন্য উপযুক্ত';
    } else if (selections.ai === 'daily' || selections.time === '60') {
      plan = 'premium';
      label = 'প্রিমিয়াম প্ল্যান — সম্পূর্ণ গাইডেন্স ও লাইভ AI';
    }
    if (recPlanTitle) recPlanTitle.textContent = label;
    document.querySelectorAll('.plan-card').forEach((c) => {
      c.classList.toggle('is-recommended', c.dataset.plan === plan);
    });
    if (recPlanBtn) recPlanBtn.dataset.targetPlan = plan;
  }

  document.querySelectorAll('[data-rec-group]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const grp = chip.dataset.recGroup;
      document.querySelectorAll(`[data-rec-group="${grp}"]`).forEach((c) => c.classList.remove('is-selected'));
      chip.classList.add('is-selected');
      selections[grp] = chip.dataset.recVal;
      updateRecommendation();
    });
  });

  if (recPlanBtn) {
    recPlanBtn.addEventListener('click', () => {
      const target = document.querySelector(`.plan-card[data-plan="${recPlanBtn.dataset.targetPlan || 'standard'}"]`);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  /* 5. Mobile Sticky CTA Visibility */
  const stickyCta = document.getElementById('pricingMobileSticky');
  const cardsSection = document.getElementById('pricingCardsSection');
  if (stickyCta && cardsSection) {
    window.addEventListener(
      'scroll',
      () => {
        const rect = cardsSection.getBoundingClientRect();
        stickyCta.classList.toggle('is-visible', rect.bottom < 120);
      },
      { passive: true }
    );
  }
})();
