/* ==========================================================================
   প্রস্তুতি (Prostuti) — Study Cockpit Interactive Logic
   ========================================================================== */

(() => {
  'use strict';

  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const toBn = (val) => String(val).replace(/\d/g, (d) => bnDigits[Number(d)]);

  const safeGet = (key, fallback = null) => {
    try {
      const v = localStorage.getItem(key);
      return v !== null ? v : fallback;
    } catch (e) {
      return fallback;
    }
  };

  const safeSet = (key, val) => {
    try {
      localStorage.setItem(key, val);
    } catch (e) {}
  };

  /* ------------------------------------------------------------------------
     1. Skeleton Orchestration (~600ms)
     ------------------------------------------------------------------------ */
  const cockpitMain = document.getElementById('cockpitMain');
  if (cockpitMain) {
    setTimeout(() => {
      cockpitMain.classList.remove('is-skeleton');
      cockpitMain.classList.add('cockpit-ready');
    }, 580);
  }

  /* ------------------------------------------------------------------------
     2. Time-Aware Bengali Greeting
     ------------------------------------------------------------------------ */
  const greetingEl = document.getElementById('greetingTitle');
  if (greetingEl) {
    const hr = new Date().getHours();
    let greet = 'শুভ সন্ধ্যা';
    if (hr >= 5 && hr < 12) greet = 'সুপ্রভাত';
    else if (hr >= 12 && hr < 17) greet = 'শুভ দুপুর';
    greetingEl.textContent = `${greet}, অনিক!`;
  }

  /* ------------------------------------------------------------------------
     3. Sidebar Collapse (Persisted) & View Switching
     ------------------------------------------------------------------------ */
  const sidebar = document.getElementById('cockpitSidebar');
  const collapseBtn = document.getElementById('sidebarCollapseBtn');
  const expandBtn = document.getElementById('topbarExpandBtn');

  function applySidebarState(collapsed) {
    if (!sidebar) return;
    sidebar.classList.toggle('is-collapsed', collapsed);
    safeSet('prostuti-sidebar-collapsed', collapsed ? '1' : '0');
  }

  if (safeGet('prostuti-sidebar-collapsed') === '1') {
    applySidebarState(true);
  }

  if (collapseBtn) collapseBtn.addEventListener('click', () => applySidebarState(true));
  if (expandBtn) expandBtn.addEventListener('click', () => applySidebarState(false));

  // Mobile Left Sidebar Drawer
  const mobileSidebarBtn = document.getElementById('mobileSidebarBtn');
  const sidebarMobileClose = document.getElementById('sidebarMobileClose');
  const sidebarMobileOverlay = document.getElementById('sidebarMobileOverlay');

  function openMobileSidebar() {
    if (!sidebar || !sidebarMobileOverlay) return;
    sidebar.classList.add('is-mobile-open');
    sidebarMobileOverlay.classList.add('is-open');
    document.body.classList.add('menu-open');
  }

  function closeMobileSidebar() {
    if (!sidebar || !sidebarMobileOverlay) return;
    sidebar.classList.remove('is-mobile-open');
    sidebarMobileOverlay.classList.remove('is-open');
    document.body.classList.remove('menu-open');
  }

  if (mobileSidebarBtn) mobileSidebarBtn.addEventListener('click', openMobileSidebar);
  if (sidebarMobileClose) sidebarMobileClose.addEventListener('click', closeMobileSidebar);
  if (sidebarMobileOverlay) sidebarMobileOverlay.addEventListener('click', closeMobileSidebar);

  const viewTriggers = document.querySelectorAll('[data-view-target]');
  const views = document.querySelectorAll('[data-cockpit-view]');

  function switchView(target) {
    const exists = Array.from(views).some((v) => v.dataset.cockpitView === target);
    const chosen = exists ? target : 'dashboard';

    views.forEach((v) => v.classList.toggle('is-active', v.dataset.cockpitView === chosen));
    viewTriggers.forEach((btn) => {
      const isMatch = btn.dataset.viewTarget === chosen;
      btn.classList.toggle('is-active', isMatch);
      if (btn.getAttribute('role') === 'tab') {
        btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
      }
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  viewTriggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      switchView(btn.dataset.viewTarget);
      closeMobileSidebar();
    });
  });

  // URL ?subject= or #hash routing
  const urlParams = new URLSearchParams(window.location.search);
  const subj = urlParams.get('subject');
  const cls = urlParams.get('class');
  if (cls) safeSet('prostuti-demo-class', cls);
  if (subj) switchView(subj);
  else if (window.location.hash === '#tutor') switchView('tutor');
  else if (window.location.hash === '#books') switchView('library');

  /* ------------------------------------------------------------------------
     4. Dismissible Slim Demo Banner
     ------------------------------------------------------------------------ */
  const slimBanner = document.getElementById('demoSlimBanner');
  const slimClose = document.getElementById('demoSlimClose');
  if (slimBanner && safeGet('prostuti-banner-dismissed') === '1') {
    slimBanner.classList.add('is-hidden');
  }
  if (slimClose && slimBanner) {
    slimClose.addEventListener('click', () => {
      slimBanner.classList.add('is-hidden');
      safeSet('prostuti-banner-dismissed', '1');
    });
  }

  /* ------------------------------------------------------------------------
     5. Interactive Task List + Ring + Weekly Chart + Drag-to-Reorder
     ------------------------------------------------------------------------ */
  const defaultTasks = [
    { id: 't1', title: 'সংখ্যা পদ্ধতির বেসিক', subject: 'ICT', tagClass: 'ict', type: 'পড়া', duration: 20, done: true, view: 'ict' },
    { id: 't2', title: 'আজকের ফ্ল্যাশ কার্ড রিভিউ', subject: 'ইংরেজি', tagClass: 'en-tag', type: 'রিভিশন', duration: 15, done: false, view: 'english' },
    { id: 't3', title: 'সমাস ও উচ্চারণ অনুশীলন', subject: 'বাংলা', tagClass: 'bn-tag', type: 'পরীক্ষা', duration: 15, done: false, view: 'bangla' },
  ];

  let tasks = defaultTasks;
  try {
    const saved = JSON.parse(safeGet('prostuti-demo-tasks', 'null'));
    if (Array.isArray(saved) && saved.length) tasks = saved;
  } catch (e) {}

  const taskListEl = document.getElementById('taskList');
  const ringFg = document.getElementById('heroRingFg');
  const ringPct = document.getElementById('heroRingPct');
  const missionFill = document.getElementById('heroMissionFill');
  const missionText = document.getElementById('heroMissionText');
  const heroCongrats = document.getElementById('heroCongrats');
  const streakChip = document.getElementById('streakChip');
  const streakCountEl = document.getElementById('streakCount');
  const todayMinutesEl = document.getElementById('todayMinutesVal');

  let baseMinutes = 25;
  let celebrated = false;

  function renderWeeklyChart(extraMinutes) {
    const chart = document.getElementById('weeklyChart');
    if (!chart) return;
    const days = [
      { label: 'শনি', mins: 30 },
      { label: 'রবি', mins: 45 },
      { label: 'সোম', mins: 20 },
      { label: 'মঙ্গল', mins: 50 },
      { label: 'বুধ', mins: 35 },
      { label: 'বৃহঃ', mins: 40 },
      { label: 'শুক্র', mins: Math.min(90, 20 + extraMinutes), today: true },
    ];
    const maxMins = 70;
    chart.innerHTML = days
      .map(
        (d) => `
      <div class="chart-col ${d.today ? 'is-today' : ''}">
        <span class="chart-tooltip">${toBn(d.mins)} মি.</span>
        <div class="chart-bar-track">
          <div class="chart-bar-fill" style="height: ${Math.min(100, Math.round((d.mins / maxMins) * 100))}%"></div>
        </div>
        <span class="chart-col-label">${d.label}</span>
      </div>`
      )
      .join('');
  }

  function burstConfetti() {
    const card = document.getElementById('heroGoalCard');
    if (!card || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < 18; i++) {
      const dot = document.createElement('span');
      dot.style.cssText = `
        position:absolute; width:8px; height:8px; border-radius:2px; z-index:5; pointer-events:none;
        left:${20 + Math.random() * 60}%; top:${20 + Math.random() * 50}%;
        background:${['#fbbf24', '#38bdf8', '#34d399', '#f472b6', '#ffffff'][i % 5]};
        transition: transform 850ms cubic-bezier(0.22,1,0.36,1), opacity 850ms ease;
      `;
      card.appendChild(dot);
      requestAnimationFrame(() => {
        dot.style.transform = `translate(${(Math.random() - 0.5) * 180}px, ${(Math.random() - 0.7) * 140}px) rotate(${Math.random() * 360}deg)`;
        dot.style.opacity = '0';
      });
      setTimeout(() => dot.remove(), 900);
    }
  }

  function updateProgressUI() {
    const doneCount = tasks.filter((t) => t.done).length;
    const total = tasks.length || 1;
    const pct = Math.round((doneCount / total) * 100);
    const doneMins = tasks.filter((t) => t.done).reduce((s, t) => s + t.duration, 0);

    if (ringFg) {
      const circ = 301.6;
      ringFg.style.strokeDashoffset = String(circ - (circ * pct) / 100);
    }
    if (ringPct) ringPct.textContent = `${toBn(pct)}%`;
    if (missionFill) missionFill.style.width = `${pct}%`;
    if (missionText) missionText.textContent = `${toBn(doneCount)}/${toBn(total)}টি ধাপ সম্পন্ন`;
    if (todayMinutesEl) todayMinutesEl.textContent = `${toBn(baseMinutes + doneMins)} মি.`;

    renderWeeklyChart(doneMins);

    if (pct === 100) {
      if (heroCongrats) heroCongrats.classList.add('is-visible');
      if (!celebrated) {
        celebrated = true;
        burstConfetti();
        if (streakChip && streakCountEl) {
          streakCountEl.textContent = '৬ দিন পড়ছেন';
          streakChip.classList.add('is-popping');
          setTimeout(() => streakChip.classList.remove('is-popping'), 500);
        }
      }
    } else {
      celebrated = false;
      if (heroCongrats) heroCongrats.classList.remove('is-visible');
      if (streakCountEl) streakCountEl.textContent = '৫ দিন পড়ছেন';
    }
  }

  let dragSrcIndex = null;

  function renderTasks() {
    if (!taskListEl) return;
    taskListEl.innerHTML = '';
    tasks.forEach((t, idx) => {
      const row = document.createElement('div');
      row.className = `task-row ${t.done ? 'is-done' : ''}`;
      row.draggable = true;
      row.dataset.index = String(idx);
      row.innerHTML = `
        <button type="button" class="task-check-btn" aria-label="${t.title} সম্পন্ন চিহ্নিত করুন">
          <i data-lucide="check"></i>
        </button>
        <div class="task-row-body">
          <div class="task-row-title">${t.title}</div>
          <div class="task-row-meta">
            <span class="subj-tag ${t.tagClass}">${t.subject}</span>
            <span>${t.type} · ${toBn(t.duration)} মি.</span>
          </div>
        </div>
        <button type="button" class="btn btn-outline btn-sm" data-start-task="${t.view}">শুরু করি</button>
      `;

      row.querySelector('.task-check-btn').addEventListener('click', () => {
        tasks[idx].done = !tasks[idx].done;
        safeSet('prostuti-demo-tasks', JSON.stringify(tasks));
        renderTasks();
        updateProgressUI();
      });

      row.querySelector('[data-start-task]').addEventListener('click', () => {
        switchView(t.view);
      });

      row.addEventListener('dragstart', () => {
        dragSrcIndex = idx;
        row.classList.add('is-dragging');
      });
      row.addEventListener('dragend', () => row.classList.remove('is-dragging'));
      row.addEventListener('dragover', (e) => e.preventDefault());
      row.addEventListener('drop', (e) => {
        e.preventDefault();
        if (dragSrcIndex === null || dragSrcIndex === idx) return;
        const [moved] = tasks.splice(dragSrcIndex, 1);
        tasks.splice(idx, 0, moved);
        dragSrcIndex = null;
        safeSet('prostuti-demo-tasks', JSON.stringify(tasks));
        renderTasks();
      });

      taskListEl.appendChild(row);
    });
    if (window.lucide) window.lucide.createIcons();
  }

  renderTasks();
  updateProgressUI();

  /* ------------------------------------------------------------------------
     6. Hero Card Subtle Mouse Parallax
     ------------------------------------------------------------------------ */
  const heroGoalCard = document.getElementById('heroGoalCard');
  if (heroGoalCard && window.matchMedia('(pointer: fine)').matches) {
    heroGoalCard.addEventListener('mousemove', (e) => {
      const r = heroGoalCard.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - 0.5;
      const dy = (e.clientY - r.top) / r.height - 0.5;
      heroGoalCard.querySelectorAll('.hero-goal-shape').forEach((sh, i) => {
        const mult = i === 0 ? 14 : -10;
        sh.style.transform = `translate(${dx * mult}px, ${dy * mult}px)`;
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Exam Countdown & Custom Date Picker Modal
     ------------------------------------------------------------------------ */
  const examDaysEl = document.getElementById('examDaysNum');
  const examDateTextEl = document.getElementById('examDateText');
  const openDateBtn = document.getElementById('openExamDateModal');
  const dateModal = document.getElementById('examDateModal');
  const dateInput = document.getElementById('examDateInput');
  const saveDateBtn = document.getElementById('saveExamDateBtn');
  const closeDateBtn = document.getElementById('closeExamDateBtn');

  function updateExamCountdown(isoDate) {
    if (!examDaysEl || !examDateTextEl) return;
    const target = new Date(isoDate);
    const now = new Date();
    const diffDays = Math.max(1, Math.ceil((target - now) / (1000 * 60 * 60 * 24)));
    examDaysEl.textContent = `${toBn(diffDays)} দিন বাকি`;
    examDateTextEl.textContent = `সম্ভাব্য তারিখ: ${toBn(target.toLocaleDateString('en-GB'))}`;
  }

  const savedExamDate = safeGet('prostuti-exam-date', '2027-04-01');
  if (dateInput) dateInput.value = savedExamDate;
  updateExamCountdown(savedExamDate);

  if (openDateBtn && dateModal) {
    openDateBtn.addEventListener('click', () => dateModal.classList.add('is-open'));
  }
  if (closeDateBtn && dateModal) {
    closeDateBtn.addEventListener('click', () => dateModal.classList.remove('is-open'));
  }
  if (saveDateBtn && dateModal && dateInput) {
    saveDateBtn.addEventListener('click', () => {
      if (dateInput.value) {
        safeSet('prostuti-exam-date', dateInput.value);
        updateExamCountdown(dateInput.value);
      }
      dateModal.classList.remove('is-open');
    });
  }

  /* ------------------------------------------------------------------------
     8. Rotating Tips & 8-Week Heatmap
     ------------------------------------------------------------------------ */
  const tips = [
    'একটানা ২ ঘণ্টা না পড়ে ২৫ মিনিট পড়ে ৫ মিনিট বিরতি নিন—মনে থাকবে বেশি।',
    'ঘুমানোর আগে আজকের পড়া ফ্ল্যাশ কার্ডগুলো একবার দেখে নিলে স্মৃতিতে স্থায়ী হয়।',
    'মুখস্থ করার আগে “কেন” প্রশ্নটি করলে কঠিন টপিকও সহজ হয়ে যায়।',
  ];
  let tipIdx = 0;
  const tipTextEl = document.getElementById('dailyTipText');
  const nextTipBtn = document.getElementById('nextTipBtn');
  if (nextTipBtn && tipTextEl) {
    nextTipBtn.addEventListener('click', () => {
      tipIdx = (tipIdx + 1) % tips.length;
      tipTextEl.style.opacity = '0';
      setTimeout(() => {
        tipTextEl.textContent = tips[tipIdx];
        tipTextEl.style.opacity = '1';
      }, 180);
    });
  }

  const heatmapGrid = document.getElementById('studyHeatmap');
  if (heatmapGrid) {
    const levels = [0, 1, 2, 1, 3, 2, 0, 1, 2, 3, 2, 1, 3, 2, 1, 0, 2, 3, 1, 2, 3, 2, 1, 2, 3, 1, 2, 3, 2, 1, 2, 3];
    for (let i = 0; i < 40; i++) {
      const cell = document.createElement('span');
      const lv = levels[i % levels.length];
      cell.className = `heat-cell ${lv ? 'l' + lv : ''}`;
      cell.title = `${toBn(lv * 15)} মিনিট পড়াশোনা`;
      heatmapGrid.appendChild(cell);
    }
  }

  /* ------------------------------------------------------------------------
     9. Topbar Popovers (Notification Bell & Avatar Menu)
     ------------------------------------------------------------------------ */
  function setupPopover(btnId, panelId) {
    const btn = document.getElementById(btnId);
    const panel = document.getElementById(panelId);
    if (!btn || !panel) return;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !panel.classList.contains('is-open');
      document.querySelectorAll('.popover-panel.is-open').forEach((p) => p.classList.remove('is-open'));
      if (willOpen) panel.classList.add('is-open');
    });
  }
  setupPopover('notifBtn', 'notifPanel');
  setupPopover('avatarBtn', 'avatarPanel');
  document.addEventListener('click', () => {
    document.querySelectorAll('.popover-panel.is-open').forEach((p) => p.classList.remove('is-open'));
  });

  /* ------------------------------------------------------------------------
     10. Command Palette (Ctrl/Cmd + K)
     ------------------------------------------------------------------------ */
  const cmdOpenBtn = document.getElementById('cmdSearchBtn');
  const cmdModal = document.getElementById('cmdPaletteModal');
  const cmdInput = document.getElementById('cmdPaletteInput');
  const cmdResults = document.getElementById('cmdResults');

  const cmdItems = [
    { group: 'পাঠ', label: 'বাংলা: সমাস ও উচ্চারণ', view: 'bangla' },
    { group: 'পাঠ', label: 'ইংরেজি: Grammar Essentials', view: 'english' },
    { group: 'পাঠ', label: 'ICT: সংখ্যা পদ্ধতি ও লজিক গেট', view: 'ict' },
    { group: 'ফ্ল্যাশ কার্ড', label: 'ফ্ল্যাশ কার্ড রিভিউ শুরু করুন', view: 'flashcards' },
    { group: 'প্রশ্ন', label: 'ভুলের খাতা ও বোর্ড প্রশ্ন', view: 'mistakes' },
    { group: 'পেজ', label: 'AI টিউটর চ্যাট', view: 'tutor' },
    { group: 'পেজ', label: 'ওয়ান শট লাইব্রেরি', view: 'library' },
  ];

  function renderCmdResults(query = '') {
    if (!cmdResults) return;
    const q = query.trim().toLowerCase();
    const filtered = cmdItems.filter((it) => it.label.toLowerCase().includes(q) || it.group.toLowerCase().includes(q));
    if (!filtered.length) {
      cmdResults.innerHTML = `<div class="cmd-group-label">কোনো ফলাফল পাওয়া যায়নি</div>`;
      return;
    }
    const groups = [...new Set(filtered.map((f) => f.group))];
    cmdResults.innerHTML = groups
      .map((g) => {
        const rows = filtered
          .filter((f) => f.group === g)
          .map(
            (r) =>
              `<button type="button" class="cmd-result-item" data-cmd-view="${r.view}"><span>${r.label}</span><span class="cmd-kbd">যান</span></button>`
          )
          .join('');
        return `<div class="cmd-group-label">${g}</div>${rows}`;
      })
      .join('');

    cmdResults.querySelectorAll('[data-cmd-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchView(btn.dataset.cmdView);
        cmdModal.classList.remove('is-open');
      });
    });
  }

  function openCmd() {
    if (!cmdModal) return;
    cmdModal.classList.add('is-open');
    renderCmdResults('');
    if (cmdInput) {
      cmdInput.value = '';
      setTimeout(() => cmdInput.focus(), 60);
    }
  }

  if (cmdOpenBtn) cmdOpenBtn.addEventListener('click', openCmd);
  if (cmdInput) cmdInput.addEventListener('input', () => renderCmdResults(cmdInput.value));
  if (cmdModal) {
    cmdModal.addEventListener('click', (e) => {
      if (e.target === cmdModal) cmdModal.classList.remove('is-open');
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCmd();
    } else if (e.key === 'Escape') {
      if (cmdModal) cmdModal.classList.remove('is-open');
      if (dateModal) dateModal.classList.remove('is-open');
      if (aiDrawer) aiDrawer.classList.remove('is-open');
    }
  });

  /* ------------------------------------------------------------------------
     11. Floating AI Tutor Slide-in Drawer
     ------------------------------------------------------------------------ */
  const fabAi = document.getElementById('fabAiBtn');
  const aiDrawer = document.getElementById('aiDrawer');
  const aiDrawerClose = document.getElementById('aiDrawerClose');
  const aiDrawerBody = document.getElementById('aiDrawerBody');

  if (fabAi && aiDrawer) {
    fabAi.addEventListener('click', () => aiDrawer.classList.add('is-open'));
  }
  if (aiDrawerClose && aiDrawer) {
    aiDrawerClose.addEventListener('click', () => aiDrawer.classList.remove('is-open'));
  }

  document.querySelectorAll('[data-ai-prompt]').forEach((chip) => {
    chip.addEventListener('click', () => {
      if (!aiDrawerBody) return;
      const q = chip.textContent;
      const userDiv = document.createElement('div');
      userDiv.className = 'chat-bubble-user';
      userDiv.textContent = q;
      aiDrawerBody.appendChild(userDiv);

      const typing = document.createElement('div');
      typing.className = 'ai-typing';
      typing.innerHTML = '<span></span><span></span><span></span>';
      aiDrawerBody.appendChild(typing);
      aiDrawerBody.scrollTop = aiDrawerBody.scrollHeight;

      setTimeout(() => {
        typing.remove();
        const ans = document.createElement('div');
        ans.className = 'chat-bubble-ai';
        ans.innerHTML = `<div class="ai-resp-head"><i data-lucide="sparkles"></i><span>নমুনা ব্যাখ্যা</span></div><p class="ai-resp-text">“${q}” — ডেমো মোডে এই প্রশ্নের ধাপে ধাপে সমাধান এবং সংশ্লিষ্ট পাঠের লিংক দেখানো হচ্ছে। লাইভ AI সংযোগে আপনার ব্যক্তিগতকৃত উত্তর পাবেন।</p>`;
        aiDrawerBody.appendChild(ans);
        if (window.lucide) window.lucide.createIcons();
        aiDrawerBody.scrollTop = aiDrawerBody.scrollHeight;
      }, 750);
    });
  });

  /* ------------------------------------------------------------------------
     12. Sub-pages: Flashcards, Board Filters, Translator, AI View, Settings
     ------------------------------------------------------------------------ */
  const subDateBtn = document.getElementById('subCountdownDateBtn');
  if (subDateBtn && dateModal) {
    subDateBtn.addEventListener('click', () => dateModal.classList.add('is-open'));
  }

  const flashcards = [
    { topic: 'ICT · সংখ্যা পদ্ধতি', q: 'বাইনারি সংখ্যা পদ্ধতির ভিত্তি (Base) কত?', a: 'ভিত্তি ২ (অঙ্ক দুটি হলো ০ এবং ১)', hint: 'যেমন: (১০)₂ = দশমিক ২' },
    { topic: 'বাংলা · ব্যাকরণ', q: 'দ্বন্দ্ব সমাসে কোন পদের অর্থ প্রধান হয়?', a: 'উভয় পদের অর্থই প্রাধান্য পায়', hint: 'যেমন: মা ও বাবা = মা-বাবা' },
    { topic: 'ইংরেজি · Grammar', q: 'Passive voice-এ মূল Verb-এর কোন রূপ বসে?', a: 'Past Participle (V3)', hint: 'যেমন: The letter was written.' },
    { topic: 'ICT · লজিক গেট', q: 'কোন দুটি গেটকে সার্বজনীন গেট বলে?', a: 'NAND এবং NOR গেট', hint: 'এদের দিয়ে সব মৌলিক গেট তৈরি করা যায়' },
  ];
  let fcIdx = 0;
  const fcCard = document.getElementById('flashcardCard');
  const fcTopic = document.getElementById('fcTopic');
  const fcQ = document.getElementById('fcQuestion');
  const fcA = document.getElementById('fcAnswer');
  const fcHint = document.getElementById('fcHint');
  const fcCounter = document.getElementById('fcCounter');

  function renderFlashcard() {
    if (!fcCard || !flashcards[fcIdx]) return;
    fcCard.classList.remove('is-flipped');
    const item = flashcards[fcIdx];
    if (fcTopic) fcTopic.textContent = item.topic;
    if (fcQ) fcQ.textContent = item.q;
    if (fcA) fcA.textContent = item.a;
    if (fcHint) fcHint.textContent = item.hint;
    if (fcCounter) fcCounter.textContent = `${toBn(fcIdx + 1)} / ${toBn(flashcards.length)}`;
  }

  if (fcCard) {
    fcCard.addEventListener('click', () => fcCard.classList.toggle('is-flipped'));
    fcCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fcCard.classList.toggle('is-flipped');
      }
    });
  }
  const fcFlipBtn = document.getElementById('fcFlipBtn');
  const fcPrevBtn = document.getElementById('fcPrevBtn');
  const fcNextBtn = document.getElementById('fcNextBtn');
  if (fcFlipBtn && fcCard) fcFlipBtn.addEventListener('click', () => fcCard.classList.toggle('is-flipped'));
  if (fcPrevBtn) fcPrevBtn.addEventListener('click', () => { fcIdx = (fcIdx - 1 + flashcards.length) % flashcards.length; renderFlashcard(); });
  if (fcNextBtn) fcNextBtn.addEventListener('click', () => { fcIdx = (fcIdx + 1) % flashcards.length; renderFlashcard(); });

  // Board Question Filters
  document.querySelectorAll('#boardFilters [data-board]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const target = chip.dataset.board;
      document.querySelectorAll('#boardFilters [data-board]').forEach((c) => c.classList.remove('is-selected'));
      chip.classList.add('is-selected');
      document.querySelectorAll('[data-board-item]').forEach((item) => {
        item.style.display = target === 'all' || item.dataset.boardItem === target ? 'block' : 'none';
      });
    });
  });

  // AI Tutor Workspace Send
  const tutorSendBtn = document.getElementById('tutorViewSendBtn');
  const tutorInput = document.getElementById('tutorViewInput');
  const tutorMsgs = document.getElementById('tutorViewMessages');
  if (tutorSendBtn && tutorInput && tutorMsgs) {
    tutorSendBtn.addEventListener('click', () => {
      const q = tutorInput.value.trim();
      if (!q) return;
      tutorInput.value = '';
      const u = document.createElement('div');
      u.className = 'chat-bubble-user';
      u.textContent = q;
      const a = document.createElement('div');
      a.className = 'chat-bubble-ai';
      a.innerHTML = `<div class="ai-resp-head"><i data-lucide="sparkles"></i><span>নমুনা ব্যাখ্যা</span></div><p class="ai-resp-text">“${q}” — ডেমো মোডে এই প্রশ্নের ধাপে ধাপে ব্যাখ্যা দেখানো হচ্ছে। লাইভ AI সংযোগে পূর্ণ সমাধান পাবেন।</p>`;
      tutorMsgs.append(u, a);
      if (window.lucide) window.lucide.createIcons();
    });
  }

  // Voice Translator
  const trBtn = document.getElementById('translateRunBtn');
  const trSpeakBtn = document.getElementById('translateSpeakBtn');
  const trIn = document.getElementById('translatorInput');
  const trOut = document.getElementById('translatorOutput');
  const sampleDict = {
    'education is the backbone of a nation.': 'শিক্ষা একটি জাতির মেরুদণ্ড।',
    'practice makes a student confident.': 'নিয়মিত অনুশীলন শিক্ষার্থীকে আত্মবিশ্বাসী করে তোলে।',
  };
  if (trBtn && trIn && trOut) {
    trBtn.addEventListener('click', () => {
      const txt = trIn.value.trim();
      const lower = txt.toLowerCase();
      trOut.textContent = sampleDict[lower] || `নমুনা অনুবাদ: “${txt}” — সহজ বাংলায় মূল ভাব এখানে দেখানো হলো।`;
    });
  }
  if (trSpeakBtn && trIn) {
    trSpeakBtn.addEventListener('click', () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(trIn.value.trim() || 'Education is the backbone of a nation.');
        u.lang = 'en-US';
        window.speechSynthesis.speak(u);
      }
    });
  }

  // Settings Save & Reset
  const savedName = safeGet('prostuti-student-name', 'অনিক');
  const nameInput = document.getElementById('settingNameInput');
  if (nameInput) nameInput.value = savedName;
  if (greetingEl) {
    const hr = new Date().getHours();
    let greet = 'শুভ সন্ধ্যা';
    if (hr >= 5 && hr < 12) greet = 'সুপ্রভাত';
    else if (hr >= 12 && hr < 17) greet = 'শুভ দুপুর';
    greetingEl.textContent = `${greet}, ${savedName}!`;
  }

  const saveSettingsBtn = document.getElementById('saveSettingsBtn');
  if (saveSettingsBtn && nameInput) {
    saveSettingsBtn.addEventListener('click', () => {
      const newName = nameInput.value.trim() || 'অনিক';
      safeSet('prostuti-student-name', newName);
      if (greetingEl) greetingEl.textContent = `স্বাগতম, ${newName}!`;
      saveSettingsBtn.textContent = 'সংরক্ষিত হয়েছে';
      setTimeout(() => { saveSettingsBtn.textContent = 'সংরক্ষণ করুন'; }, 1600);
    });
  }

  const resetDemoBtn = document.getElementById('resetDemoBtn');
  if (resetDemoBtn) {
    resetDemoBtn.addEventListener('click', () => {
      try {
        localStorage.removeItem('prostuti-demo-tasks');
        localStorage.removeItem('prostuti-student-name');
        localStorage.removeItem('prostuti-banner-dismissed');
      } catch (e) {}
      window.location.reload();
    });
  }
})();
