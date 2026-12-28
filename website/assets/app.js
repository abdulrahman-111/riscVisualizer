/* Shared data, synced theme, manual navigation, code copy, and upgraded lightbox */
(() => {
  const q = (s, root = document) => root.querySelector(s);
  const all = (s, root = document) => [...root.querySelectorAll(s)];

  // Single source of truth for Pipeline Lab & Manual trace (cycles 5-7)
  const TRACE_DATA = [
    {
      cycle: 5,
      stages: ['ADDI', 'ADD', 'LW', 'SW', 'ADDI'],
      phase: 'Detect the dependency',
      tag: 'Cycle 5 · Dependency detected',
      signals: [
        { label: 'Program counter (PC)', value: 'Hold PC next cycle', warn: true },
        { label: 'Execute (EX)', value: 'LW computes address', warn: false },
        { label: 'Load data (x3)', value: 'Pending in RAM', warn: true }
      ],
      question: 'Can ADD use x3 yet?',
      observation: 'LW has computed the memory address (0x80000100), not the loaded word. The hazard detector holds IF and ID and schedules a bubble in EX.',
      explain: 'The load computes its address. Hold ADD in Decode for one clock edge.'
    },
    {
      cycle: 6,
      stages: ['ADDI', 'ADD', 'Bubble', 'LW', 'SW'],
      phase: 'Hold ADD for one cycle',
      tag: 'Cycle 6 · ADD stalled',
      signals: [
        { label: 'Program counter (PC)', value: 'Held (pcWrite = 0)', warn: true },
        { label: 'Execute (EX)', value: 'Bubble (empty slot)', warn: true },
        { label: 'Load data (x3)', value: 'RAM → 42 in MEM', warn: false }
      ],
      question: 'Which instruction is waiting?',
      observation: 'ADD stays in Decode for one extra cycle while an empty slot (bubble) enters Execute. Meanwhile LW reads 42 from RAM in Memory.',
      explain: 'The PC holds. The load reads 42 from RAM while Execute holds an empty bubble.'
    },
    {
      cycle: 7,
      stages: ['Next', 'ADDI', 'ADD', 'Bubble', 'LW'],
      phase: 'Forward the loaded value',
      tag: 'Cycle 7 · Forwarded 42 → EX',
      signals: [
        { label: 'Program counter (PC)', value: 'Advance (pcWrite = 1)', warn: false },
        { label: 'Execute (EX)', value: '42 + 42 = 84', warn: false },
        { label: 'Load data (x3)', value: 'WB → EX bypass (42)', warn: false }
      ],
      question: 'Where does 42 come from?',
      observation: 'A WB-to-EX forwarding path supplies 42 directly to the adder (before x3 finishes writing to the register file). Execute produces 84.',
      explain: 'Writeback forwards 42 to Execute. The adder computes 42 + 42 = 84; writeback updates x4 two cycles later.'
    }
  ];

  // Single source of truth for Measured Benchmarks & Projected FPGA timing
  const BENCHMARK_DATA = {
    workloads: [
      { id: 'independent', name: 'Independent ADDI', short: 'Independent', retired: 61, single: 61, pipe: 65, cpi: 1.066, ipc: 0.938, stalls: 0, taken: 0 },
      { id: 'dependent', name: 'Dependent ADDI chain', short: 'Dependent', retired: 61, single: 61, pipe: 65, cpi: 1.066, ipc: 0.938, stalls: 0, taken: 0 },
      { id: 'countdown', name: 'Branch countdown', short: 'Countdown', retired: 514, single: 514, pipe: 1028, cpi: 2.000, ipc: 0.500, stalls: 0, taken: 255 },
      { id: 'immediate', name: 'Immediate sum (load-use)', short: 'Immediate', retired: 1283, single: 1283, pipe: 2053, cpi: 1.600, ipc: 0.625, stalls: 256, taken: 255 },
      { id: 'scheduled', name: 'Scheduled sum (reordered)', short: 'Scheduled', retired: 1283, single: 1283, pipe: 1797, cpi: 1.401, ipc: 0.714, stalls: 0, taken: 255 }
    ],
    presets: [
      { label: 'Equal clock · 25 MHz / 25 MHz', singleMHz: 25, pipeMHz: 25, note: 'Same clock frequency (40.00 ns each). Single-cycle wins because CPI = 1.' },
      { label: 'Fixed 2× clock · 25 MHz / 50 MHz', singleMHz: 25, pipeMHz: 50, note: '40.00 ns vs 20.00 ns. Supported by all three default-router ECP5 seeds with margin.' },
      { label: 'Median routed · 25.93 MHz / 58.44 MHz', singleMHz: 1000 / 38.569, pipeMHz: 1000 / 17.111, note: 'Lattice ECP5-25K (CABGA381-6) static timing medians: 38.569 ns vs 17.111 ns.' }
    ]
  };

  // Search synonyms shared across Lab and Manual
  const SYNONYMS = {
    stall: ['bubble', 'interlock', 'hazard', 'hold', 'wait', 'load-use'],
    bubble: ['stall', 'interlock', 'nop', 'empty'],
    interlock: ['stall', 'bubble', 'hazard'],
    uart: ['serial', 'console', 'terminal', 'tx', 'rx', 'ascii'],
    serial: ['uart', 'console', 'terminal'],
    writeback: ['register write', 'wb', 'commit', 'retire'],
    'register write': ['writeback', 'wb', 'commit'],
    interrupt: ['trap', 'irq', 'timer', 'mret', 'mepc', 'mcause', 'preempt'],
    trap: ['interrupt', 'irq', 'exception', 'mepc', 'mcause'],
    forward: ['bypass', 'forwarding', 'dependency', 'raw'],
    bypass: ['forwarding', 'forward'],
    endian: ['byte', 'little-endian', 'halfword', 'memory', 'sb', 'sh', 'lb', 'lbu'],
    branch: ['flush', 'redirect', 'jump', 'bne', 'beq', 'jal', 'jalr'],
    kernel: ['minios', 'os', 'scheduler', 'task', 'shell']
  };

  function expandTerms(raw) {
    const clean = raw.toLowerCase().trim();
    if (!clean) return [];
    const tokens = clean.split(/\s+/).filter(Boolean);
    const expanded = new Set([clean, ...tokens]);
    for (const [k, list] of Object.entries(SYNONYMS)) {
      if (clean.includes(k) || list.some(s => clean.includes(s))) {
        expanded.add(k);
        list.forEach(s => expanded.add(s));
      }
    }
    return [...expanded];
  }

  // Safe storage wrapper (works even when storage is blocked)
  const memoryStore = new Map();
  let storageAvailable = true;
  try {
    localStorage.setItem('__c7_test__', '1');
    localStorage.removeItem('__c7_test__');
  } catch {
    storageAvailable = false;
  }

  const store = {
    available: storageAvailable,
    get(key, fallback = null) {
      try {
        if (storageAvailable) {
          const val = localStorage.getItem(key);
          return val !== null ? val : fallback;
        }
      } catch {}
      return memoryStore.has(key) ? memoryStore.get(key) : fallback;
    },
    set(key, value) {
      memoryStore.set(key, String(value));
      try { if (storageAvailable) localStorage.setItem(key, String(value)); } catch {}
    },
    remove(key) {
      memoryStore.delete(key);
      try { if (storageAvailable) localStorage.removeItem(key); } catch {}
    }
  };

  // Synced Light / Dark theme across Lab and Manual
  function applyTheme(mode) {
    const isLight = mode === 'light';
    document.documentElement.classList.toggle('light', isLight);
    const courseEl = q('#course');
    if (courseEl) courseEl.classList.toggle('night', !isLight);
    all('#manualTheme, #theme').forEach(btn => {
      btn.textContent = isLight ? '☾' : '☀';
      btn.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
      btn.title = isLight ? 'Switch to dark theme' : 'Switch to light theme';
    });
    store.set('c7theme', isLight ? 'light' : 'night');
  }

  function toggleTheme() {
    applyTheme(document.documentElement.classList.contains('light') ? 'night' : 'light');
  }

  applyTheme(store.get('c7theme', 'night') === 'light' ? 'light' : 'night');
  const manualThemeBtn = q('#manualTheme');
  if (manualThemeBtn) manualThemeBtn.onclick = toggleTheme;

  // Clipboard helper with graceful fallback
  async function copyText(text, btn, doneLabel = 'Copied') {
    const orig = btn.dataset.origLabel || btn.textContent;
    btn.dataset.origLabel = orig;
    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {}
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.cssText = 'position:fixed;opacity:0;left:-9999px';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        ta.remove();
      } catch {}
    }
    btn.textContent = ok ? doneLabel : 'Select & copy';
    btn.classList.toggle('copied', ok);
    clearTimeout(btn._copyTimer);
    btn._copyTimer = setTimeout(() => {
      btn.textContent = orig;
      btn.classList.remove('copied');
    }, 1800);
  }

  // Wrap <pre> blocks in manual with copy buttons
  function enhanceCodeBlocks(root = document) {
    all('pre', root).forEach(pre => {
      if (pre.parentElement && pre.parentElement.classList.contains('code-wrap')) return;
      const wrap = document.createElement('div');
      wrap.className = 'code-wrap';
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-btn';
      btn.textContent = 'Copy';
      btn.setAttribute('aria-label', 'Copy code snippet');
      btn.onclick = () => copyText(pre.textContent.trim(), btn);
      wrap.appendChild(btn);
    });
  }

  // Manual sidebar, search, section return links & pagers
  const side = q('#manual-sidebar');
  const menuBtn = q('#menu');
  const sections = all('main section');
  const navLinks = all('#manual-sidebar nav a');
  const manualSearch = q('#manualSearch');
  const manualClear = q('#manualClear');
  const manualEmpty = q('#manualEmpty');
  const manualReset = q('#manualReset');

  if (menuBtn && side) {
    menuBtn.onclick = () => {
      const open = side.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    };
    side.onclick = e => {
      if (e.target.closest('a')) {
        side.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    };
  }

  function filterManual() {
    if (!manualSearch) return;
    const raw = manualSearch.value.trim();
    if (manualClear) manualClear.hidden = !raw;
    const terms = expandTerms(raw);
    let shown = 0;
    navLinks.forEach((a, i) => {
      const hay = (a.textContent + ' ' + sections[i].textContent).toLowerCase();
      const match = !terms.length || terms.some(t => hay.includes(t));
      a.hidden = !match;
      if (match) shown++;
    });
    if (manualEmpty) manualEmpty.hidden = shown > 0;
  }

  if (manualSearch) {
    manualSearch.oninput = filterManual;
    manualSearch.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (manualSearch.value) {
          manualSearch.value = '';
          filterManual();
        } else if (side) {
          side.classList.remove('open');
          menuBtn?.setAttribute('aria-expanded', 'false');
          manualSearch.blur();
        }
      } else if (e.key === 'Enter') {
        const first = navLinks.find(a => !a.hidden);
        if (first) first.click();
      }
    });
  }
  if (manualClear) {
    manualClear.onclick = () => { manualSearch.value = ''; filterManual(); manualSearch.focus(); };
  }
  if (manualReset) {
    manualReset.onclick = () => { manualSearch.value = ''; filterManual(); manualSearch.focus(); };
  }

  // Return-to-lab URL synced with exact saved lab route or currently visible manual chapter
  function getReturnLabHash(fallbackChapterId) {
    try {
      const saved = sessionStorage.getItem('c7_last_lab_hash');
      if (saved && saved.startsWith('#/')) {
        if (!fallbackChapterId || saved.startsWith('#/' + fallbackChapterId + '/')) return saved;
        return saved;
      }
    } catch {}
    return '#/' + (fallbackChapterId || 'start') + '/1';
  }

  function syncReturnLinks(currentId) {
    const target = getReturnLabHash(currentId);
    const headLab = q('#returnToLab');
    const sideLab = q('#sidebarLab');
    const saved = (() => { try { return sessionStorage.getItem('c7_last_lab_hash'); } catch { return ''; } })();
    if (headLab) {
      headLab.href = saved || ('#/' + (currentId || 'start') + '/1');
      headLab.textContent = saved ? '← Return to lab' : 'Lab';
    }
    if (sideLab) {
      sideLab.href = saved || ('#/' + (currentId || 'start') + '/1');
    }
  }

  // Enhance each manual section with Launch-in-Lab pill, Copy link, heading anchors, and Prev/Next cards
  sections.forEach((sec, idx) => {
    const kicker = sec.querySelector('.kicker');
    if (kicker) {
      const bar = document.createElement('div');
      bar.className = 'section-bar';
      kicker.parentNode.insertBefore(bar, kicker);
      bar.appendChild(kicker);
      const actions = document.createElement('div');
      actions.className = 'section-actions';
      const openLab = document.createElement('a');
      openLab.className = 'lab-launch-pill';
      openLab.href = '#/' + sec.id + '/1';
      openLab.textContent = 'Launch in Interactive Lab ▸';
      const copySec = document.createElement('button');
      copySec.type = 'button';
      copySec.textContent = 'Copy link';
      copySec.onclick = () => {
        const url = location.href.split('#')[0] + '#' + sec.id;
        copyText(url, copySec, 'Link copied');
      };
      actions.append(openLab, copySec);
      bar.appendChild(actions);
    }

    // Assign stable IDs to h3 headings for "On this page" mini-TOC
    all('h3', sec).forEach((h, hIdx) => {
      if (!h.id) h.id = `${sec.id}-h-${hIdx}`;
    });

    // Mark figures, tables, and callouts for subtle scroll reveal
    all('figure, .trace, .abstract', sec).forEach(node => node.classList.add('reveal'));

    // Add Previous / Next chapter navigation cards before footer
    const footer = sec.querySelector('footer');
    if (footer) {
      const pager = document.createElement('div');
      pager.className = 'chapter-pager reveal';
      const prev = idx > 0 ? sections[idx - 1] : null;
      const next = idx < sections.length - 1 ? sections[idx + 1] : null;
      pager.innerHTML =
        (prev ? `<a class="prev-card" href="#${prev.id}"><span class="pager-dir">‹ Previous chapter</span><span class="pager-title">${navLinks[idx - 1].lastChild.textContent}</span></a>` : '<span></span>') +
        (next ? `<a class="next-card" href="#${next.id}"><span class="pager-dir">Next chapter ›</span><span class="pager-title">${navLinks[idx + 1].lastChild.textContent}</span></a>`
              : `<a class="next-card" href="#/quiz/1"><span class="pager-dir">Knowledge check ›</span><span class="pager-title">Take the 5-question quiz</span></a>`);
      sec.insertBefore(pager, footer);
    }
  });

  enhanceCodeBlocks(q('main'));

  // Unified Manual Shell: scroll-spy, reading progress bar, right-side "On this page" TOC & reveal observer
  let manualState = {
    pane: null,
    toc: null,
    progressFill: null,
    backTopBtn: null,
    activeId: sections[0]?.id || 'start',
    onActiveChange: null
  };

  function renderManualToc(sec) {
    if (!manualState.toc || !sec) return;
    const title = sec.querySelector('h1')?.textContent || sec.id;
    const headings = all('h3', sec);
    const linksHtml = headings.length
      ? headings.map(h => `<a href="#${h.id}" data-toc-target="${h.id}">${h.textContent}</a>`).join('')
      : `<a href="#${sec.id}" data-toc-target="${sec.id}">Overview</a>`;
    manualState.toc.innerHTML = `
      <div class="toc-heading">On this page</div>
      <div class="toc-chapter-name">${title}</div>
      <nav class="toc-links" aria-label="On this page">${linksHtml}</nav>
      <div class="toc-actions">
        <a class="toc-lab-btn" href="#/${sec.id}/1">Open in Interactive Lab ▸</a>
        <button type="button" data-scroll-top="1">↑ Back to top</button>
      </div>`;
  }

  function refreshManualScroll() {
    const { pane, progressFill, backTopBtn, onActiveChange } = manualState;
    if (!pane) return;
    const maxScroll = Math.max(1, pane.scrollHeight - pane.clientHeight);
    const ratio = Math.min(1, Math.max(0, pane.scrollTop / maxScroll));
    if (progressFill) progressFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
    if (backTopBtn) backTopBtn.hidden = pane.scrollTop < 320;

    // Determine currently active section inside manual pane
    const paneTop = pane.getBoundingClientRect().top;
    const visibleSections = sections.filter(s => getComputedStyle(s).display !== 'none');
    const current = visibleSections.filter(s => s.getBoundingClientRect().top - paneTop <= 130).pop() || visibleSections[0];
    if (!current) return;

    if (current.id !== manualState.activeId || !manualState.toc?.innerHTML) {
      manualState.activeId = current.id;
      sections.forEach(s => s.classList.toggle('active-chapter', s === current));
      renderManualToc(current);
      if (onActiveChange) onActiveChange(current.id);
    }

    // Highlight active h3 in right-side TOC
    if (manualState.toc) {
      const hs = all('h3', current);
      const activeH = hs.filter(h => h.getBoundingClientRect().top - paneTop <= 150).pop() || hs[0];
      all('.toc-links a', manualState.toc).forEach(a => {
        a.classList.toggle('toc-active', !!activeH && a.dataset.tocTarget === activeH.id);
      });
    }
  }

  function initManualShell(pane, toc, progressFill, backTopBtn, onActiveChange) {
    manualState.pane = pane;
    manualState.toc = toc;
    manualState.progressFill = progressFill;
    manualState.backTopBtn = backTopBtn;
    manualState.onActiveChange = onActiveChange;

    pane.addEventListener('scroll', refreshManualScroll, { passive: true });
    toc.addEventListener('click', e => {
      const topBtn = e.target.closest('[data-scroll-top]');
      if (topBtn) { pane.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      const link = e.target.closest('[data-toc-target]');
      if (link) {
        e.preventDefault();
        const target = document.getElementById(link.dataset.tocTarget);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    if (backTopBtn) {
      backTopBtn.onclick = () => pane.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Scroll reveal observer
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealEls = all('.reveal', pane);
    if (reduceMotion || typeof IntersectionObserver === 'undefined') {
      revealEls.forEach(el => el.classList.add('in-view'));
    } else {
      const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            io.unobserve(entry.target);
          }
        });
      }, { root: pane, threshold: 0.06, rootMargin: '0px 0px -20px 0px' });
      revealEls.forEach(el => io.observe(el));
    }

    refreshManualScroll();
  }

  function scrollToManualSection(sectionId, instant = false) {
    const sec = document.getElementById(sectionId) || sections[0];
    if (!sec) return;
    manualState.activeId = sec.id;
    sections.forEach(s => s.classList.toggle('active-chapter', s === sec));
    all('.reveal', sec).forEach(el => el.classList.add('in-view'));
    renderManualToc(sec);
    const align = smooth => {
      if (manualState.pane) {
        const paneTop = manualState.pane.getBoundingClientRect().top;
        const targetTop = sec.getBoundingClientRect().top - paneTop + manualState.pane.scrollTop - 10;
        manualState.pane.scrollTo({ top: Math.max(0, targetTop), behavior: smooth ? 'smooth' : 'auto' });
        refreshManualScroll();
      } else {
        sec.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
      }
    };
    requestAnimationFrame(() => {
      align(!instant);
      if (instant) requestAnimationFrame(() => align(false));
    });
  }

  function updateManualActive() {
    if (manualState.pane) { refreshManualScroll(); return; }
    if (!document.body.classList.contains('reading')) return;
    const current = sections.filter(s => s.getBoundingClientRect().top <= 145).pop() || sections[0];
    navLinks.forEach(a => a.classList.toggle('active', a.hash === '#' + current.id));
    syncReturnLinks(current.id);
  }
  addEventListener('scroll', updateManualActive, { passive: true });
  updateManualActive();

  // Upgraded Lightbox Dialog with Fit, Actual size, Zoom +/-, Open Original, Error Retry & Focus Return
  const modal = q('#lightbox');
  const photo = q('#dlgImg');
  const dlgCaption = q('#dlgCaption');
  const dlgOriginal = q('#dlgOriginal');
  const dlgError = q('#dlgError');
  const dlgRetry = q('#dlgRetry');
  const dlgFallback = q('#dlgFallback');
  const zoomInBtn = q('#zoomIn');
  const zoomOutBtn = q('#zoomOut');
  const zoomFitBtn = q('#zoomFit');
  const zoomActualBtn = q('#zoomActual');
  let zoomScale = 1;
  let actualMode = false;
  let lastOpener = null;

  function applyZoom() {
    if (!photo) return;
    photo.classList.toggle('actual', actualMode);
    photo.style.transform = actualMode ? `scale(${zoomScale})` : (zoomScale === 1 ? '' : `scale(${zoomScale})`);
    zoomFitBtn?.setAttribute('aria-pressed', String(!actualMode && zoomScale === 1));
    zoomActualBtn?.setAttribute('aria-pressed', String(actualMode));
  }

  function openLightbox(src, alt, opener) {
    if (!modal || !photo) return;
    lastOpener = opener || document.activeElement;
    zoomScale = 1;
    actualMode = false;
    dlgError.hidden = true;
    photo.hidden = false;
    photo.src = src;
    photo.alt = alt || 'Expanded figure';
    dlgCaption.textContent = alt || 'Expanded figure';
    dlgOriginal.href = src;
    dlgFallback.href = src;
    applyZoom();
    if (!modal.open) modal.showModal();
    q('.dlg-stage')?.scrollTo(0, 0);
    q('#close')?.focus();
  }

  if (photo) {
    photo.onerror = () => { photo.hidden = true; dlgError.hidden = false; };
    photo.onload = () => { photo.hidden = false; dlgError.hidden = true; };
    photo.onclick = () => { actualMode = !actualMode; zoomScale = 1; applyZoom(); };
  }
  if (zoomFitBtn) zoomFitBtn.onclick = () => { actualMode = false; zoomScale = 1; applyZoom(); };
  if (zoomActualBtn) zoomActualBtn.onclick = () => { actualMode = true; zoomScale = 1; applyZoom(); };
  if (zoomInBtn) zoomInBtn.onclick = () => { zoomScale = Math.min(3, +(zoomScale + 0.25).toFixed(2)); applyZoom(); };
  if (zoomOutBtn) zoomOutBtn.onclick = () => { zoomScale = Math.max(0.5, +(zoomScale - 0.25).toFixed(2)); applyZoom(); };
  if (dlgRetry) dlgRetry.onclick = () => {
    const s = photo.src;
    photo.src = '';
    photo.hidden = false;
    dlgError.hidden = true;
    photo.src = s;
  };
  q('#close')?.addEventListener('click', () => modal.close());
  modal?.addEventListener('click', e => { if (e.target === modal) modal.close(); });
  modal?.addEventListener('close', () => {
    if (lastOpener && typeof lastOpener.focus === 'function') lastOpener.focus();
  });
  modal?.addEventListener('keydown', e => {
    if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomInBtn?.click(); }
    if (e.key === '-') { e.preventDefault(); zoomOutBtn?.click(); }
    if (e.key === '0') { e.preventDefault(); zoomFitBtn?.click(); }
  });

  // Wire manual .zoom links
  all('main .zoom').forEach(a => {
    a.onclick = e => {
      e.preventDefault();
      e.stopPropagation();
      openLightbox(a.href, a.querySelector('img')?.alt || a.textContent, a);
    };
  });

  // Reading view inline trace widget (Chapter 2.1 in manual)
  function showManualTrace(n) {
    const item = TRACE_DATA.find(t => t.cycle === n) || TRACE_DATA[1];
    const slots = q('#slots');
    const explain = q('#explain');
    if (slots) {
      slots.innerHTML = ['IF', 'ID', 'EX', 'MEM', 'WB']
        .map((x, i) => `<div><b>${x}</b>${item.stages[i]}</div>`).join('');
    }
    if (explain) explain.textContent = `Cycle ${n} — ${item.explain}`;
    all('main [data-cycle]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.cycle === n)));
  }
  all('main [data-cycle]').forEach(b => { b.onclick = () => showManualTrace(+b.dataset.cycle); });
  showManualTrace(6);

  // Ensure all lazy images load and reveals are visible before printing the 24-page PDF
  addEventListener('beforeprint', () => {
    all('img[loading="lazy"]').forEach(img => img.setAttribute('loading', 'eager'));
    all('.reveal').forEach(el => el.classList.add('in-view'));
  });

  // Expose shared helpers for course.js, processor.js, and labs.js
  window.C7 = {
    TRACE_DATA,
    BENCHMARK_DATA,
    SYNONYMS,
    expandTerms,
    store,
    applyTheme,
    toggleTheme,
    copyText,
    enhanceCodeBlocks,
    openLightbox,
    syncReturnLinks,
    updateManualActive,
    initManualShell,
    scrollToManualSection,
    refreshManualScroll,
    getActiveManualId: () => manualState.activeId
  };
})();
