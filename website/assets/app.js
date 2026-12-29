/* Shared data, synced theme, manual navigation, code copy, scroll-spy, and lightbox */
(() => {
  const q = (s, root = document) => root.querySelector(s);
  const all = (s, root = document) => [...root.querySelectorAll(s)];

  // Cycle 5-7 trace data for Chapter 2.1 inline trace widget
  const TRACE_DATA = [
    {
      cycle: 5,
      stages: ['ADDI', 'ADD', 'LW', 'SW', 'ADDI'],
      explain: 'The load computes its address. Hold ADD in Decode for one clock edge.'
    },
    {
      cycle: 6,
      stages: ['ADDI', 'ADD', 'Bubble', 'LW', 'SW'],
      explain: 'The PC holds. The load reads 42 from RAM while Execute holds an empty bubble.'
    },
    {
      cycle: 7,
      stages: ['Next', 'ADDI', 'ADD', 'Bubble', 'LW'],
      explain: 'Writeback forwards 42 to Execute. The adder computes 42 + 42 = 84; writeback updates x4 two cycles later.'
    }
  ];

  // Search synonyms shared across sidebar filter and Command Palette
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

  // Safe storage wrapper (works even when localStorage is blocked)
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

  function applyTheme(mode) {
    const isLight = mode === 'light';
    document.documentElement.classList.toggle('light', isLight);
    const courseEl = q('#course');
    if (courseEl) courseEl.classList.toggle('night', !isLight);
    all('#manualTheme, #theme').forEach(btn => {
      if (btn.dataset.iconBtn === 'theme') {
        btn.innerHTML = isLight
          ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
          : '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
      } else {
        btn.textContent = isLight ? '☾' : '☀';
      }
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

  const sections = all('main section');
  const navLinks = all('#manual-sidebar nav a');

  // Enhance each manual section with Copy link, h3 anchor IDs, scroll reveal, and Prev/Next cards
  sections.forEach((sec, idx) => {
    const kicker = sec.querySelector('.kicker');
    if (kicker) {
      const bar = document.createElement('div');
      bar.className = 'section-bar';
      kicker.parentNode.insertBefore(bar, kicker);
      bar.appendChild(kicker);
      const actions = document.createElement('div');
      actions.className = 'section-actions';
      const copySec = document.createElement('button');
      copySec.type = 'button';
      copySec.textContent = 'Copy section link';
      copySec.onclick = () => {
        const url = location.href.split('#')[0] + '#' + sec.id;
        copyText(url, copySec, 'Link copied');
      };
      actions.append(copySec);
      bar.appendChild(actions);
    }

    all('h3', sec).forEach((h, hIdx) => {
      if (!h.id) h.id = `${sec.id}-h-${hIdx}`;
    });

    all('figure, .trace, .abstract', sec).forEach(node => node.classList.add('reveal'));

    const footer = sec.querySelector('footer');
    if (footer) {
      const pager = document.createElement('div');
      pager.className = 'chapter-pager reveal';
      const prev = idx > 0 ? sections[idx - 1] : null;
      const next = idx < sections.length - 1 ? sections[idx + 1] : null;
      pager.innerHTML =
        (prev ? `<a class="prev-card" href="#${prev.id}"><span class="pager-dir">‹ Previous chapter</span><span class="pager-title">${navLinks[idx - 1].lastChild.textContent}</span></a>` : '<span></span>') +
        (next ? `<a class="next-card" href="#${next.id}"><span class="pager-dir">Next chapter ›</span><span class="pager-title">${navLinks[idx + 1].lastChild.textContent}</span></a>`
              : `<a class="next-card" href="#start"><span class="pager-dir">Back to top ›</span><span class="pager-title">1.1 Introduction</span></a>`);
      sec.insertBefore(pager, footer);
    }
  });

  enhanceCodeBlocks(q('main'));

  // Manual scroll-spy, reading progress bar, right-side "On this page" TOC & reveal observer
  const manualState = {
    pane: null,
    toc: null,
    progressFill: null,
    backTopBtn: null,
    activeId: sections[0]?.id || 'start',
    lockedUntil: 0,
    onActiveChange: null
  };

  function renderManualToc(sec) {
    if (!manualState.toc || !sec) return;
    const secIdx = sections.indexOf(sec);
    const num = secIdx >= 0 ? navLinks[secIdx]?.querySelector('small')?.textContent || '' : '';
    const title = sec.querySelector('h1')?.textContent || sec.id;
    const headings = all('h3', sec);
    const pdfUrl = window.C7_PDF_URL || '../docs/riscVisualizer.pdf';
    const linksHtml = headings.length
      ? headings.map(h => `<a href="#${h.id}" data-toc-target="${h.id}">${h.textContent}</a>`).join('')
      : `<a href="#${sec.id}" data-toc-target="${sec.id}">Overview</a>`;
    manualState.toc.innerHTML = `
      <div class="toc-top-row">
        <span class="toc-heading">On this page</span>
        <span class="toc-counter">${secIdx + 1} / ${sections.length}</span>
      </div>
      <div class="toc-chapter-name">${num ? `<span class="toc-num">${num}</span>` : ''}${title}</div>
      <nav class="toc-links" aria-label="On this page">${linksHtml}</nav>
      <div class="toc-actions">
        <a class="toc-lab-btn" href="${pdfUrl}">↓ PDF manual (24 pp.)</a>
        <a href="#home">← Back to overview</a>
        <button type="button" data-scroll-top="1">↑ Top of manual</button>
      </div>`;
  }

  function refreshManualScroll() {
    const { pane, progressFill, backTopBtn, onActiveChange } = manualState;
    if (!pane) return;
    const maxScroll = Math.max(1, pane.scrollHeight - pane.clientHeight);
    const ratio = Math.min(1, Math.max(0, pane.scrollTop / maxScroll));
    if (progressFill) progressFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
    if (backTopBtn) backTopBtn.hidden = pane.scrollTop < 320;

    const paneTop = pane.getBoundingClientRect().top;
    const visibleSections = sections.filter(s => getComputedStyle(s).display !== 'none');
    if (!visibleSections.length) return;

    let current;
    if (Date.now() < manualState.lockedUntil) {
      current = visibleSections.find(s => s.id === manualState.activeId) || visibleSections[0];
    } else if (pane.scrollTop + pane.clientHeight >= pane.scrollHeight - 20) {
      current = visibleSections[visibleSections.length - 1];
    } else {
      current = visibleSections.filter(s => s.getBoundingClientRect().top - paneTop <= 140).pop() || visibleSections[0];
    }
    if (!current) return;

    if (current.id !== manualState.activeId || !manualState.toc?.innerHTML) {
      manualState.activeId = current.id;
      sections.forEach(s => s.classList.toggle('active-chapter', s === current));
      renderManualToc(current);
      if (onActiveChange) onActiveChange(current.id);
    }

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
    manualState.lockedUntil = Date.now() + (instant ? 260 : 750);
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

  // Lightbox Image Viewer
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

  all('main .zoom').forEach(a => {
    a.onclick = e => {
      e.preventDefault();
      e.stopPropagation();
      openLightbox(a.href, a.querySelector('img')?.alt || a.textContent, a);
    };
  });

  // Inline trace widget in Chapter 2.1
  function showManualTrace(n) {
    const item = TRACE_DATA.find(t => t.cycle === n) || TRACE_DATA[1];
    const slots = q('#slots');
    const explain = q('#explain');
    if (slots) {
      slots.innerHTML = ['IF', 'ID', 'EX', 'MEM', 'WB']
        .map((x, i) => {
          const val = item.stages[i];
          const cls = val === 'Bubble' ? 'is-bubble' : ((n === 7 && (x === 'EX' || x === 'WB')) || (n === 5 && x === 'EX') ? 'is-active-stage' : '');
          return `<div class="${cls}"><b>${x}</b>${val}</div>`;
        }).join('');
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

  window.C7 = {
    TRACE_DATA,
    SYNONYMS,
    expandTerms,
    store,
    applyTheme,
    toggleTheme,
    copyText,
    enhanceCodeBlocks,
    openLightbox,
    initManualShell,
    scrollToManualSection,
    refreshManualScroll,
    getActiveManualId: () => manualState.activeId
  };
})();
