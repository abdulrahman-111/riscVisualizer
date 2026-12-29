/* Shared data, synced theme, font scale, study progress, glossary popovers, interactive Clock & SoC tools, TOC glide, and gallery lightbox */
(() => {
  const q = (s, root = document) => root.querySelector(s);
  const all = (s, root = document) => [...root.querySelectorAll(s)];

  const DATA = window.C7_DATA;
  const PDF_URL = DATA.RELEASE.pdfUrl;
  const TRACE_DATA = DATA.TRACE_FRAMES;

  // Search synonyms shared across sidebar filter and Command Palette (includes personas & hardware signals)
  const SYNONYMS = {
    stall: ['bubble', 'interlock', 'hazard', 'hold', 'wait', 'load-use', 'flushe', 'pcwrite'],
    bubble: ['stall', 'interlock', 'nop', 'empty', 'flushe'],
    interlock: ['stall', 'bubble', 'hazard', 'flushe', 'pcwrite', 'ifidwrite'],
    flushe: ['stall', 'bubble', 'hazard', 'interlock'],
    pcwrite: ['stall', 'hazard', 'interlock', 'hold'],
    uart: ['serial', 'console', 'terminal', 'tx', 'rx', 'ascii', '10000000'],
    serial: ['uart', 'console', 'terminal'],
    writeback: ['register write', 'wb', 'commit', 'retire'],
    'register write': ['writeback', 'wb', 'commit'],
    interrupt: ['trap', 'irq', 'timer', 'mret', 'mepc', 'mcause', 'preempt', 'clint', 'mtime'],
    trap: ['interrupt', 'irq', 'exception', 'mepc', 'mcause', 'mret'],
    mepc: ['timer', 'interrupt', 'trap', 'mret', 'mcause'],
    mcause: ['timer', 'interrupt', 'trap', 'mepc'],
    mtime: ['timer', 'clint', 'mtimecmp', 'interrupt', '0200bff8'],
    forward: ['bypass', 'forwarding', 'dependency', 'raw'],
    bypass: ['forwarding', 'forward'],
    endian: ['byte', 'little-endian', 'halfword', 'memory', 'sb', 'sh', 'lb', 'lbu'],
    branch: ['flush', 'redirect', 'jump', 'bne', 'beq', 'jal', 'jalr'],
    kernel: ['minios', 'os', 'scheduler', 'task', 'shell'],
    student: ['warmup', 'quick start', 'guided', 'lab', 'load-use', 'memory'],
    doctor: ['instructor', 'faculty', 'checkpoint', 'lecture', 'f11', 'pdf', 'rubric', 'clocks'],
    instructor: ['doctor', 'checkpoint', 'controls', 'f11', 'pdf', 'results'],
    engineer: ['verilog', 'rtl', 'benchmark', 'ecp5', 'timing', 'iverilog', 'regression'],
    fpga: ['ecp5', 'timing', 'fmax', 'clock', 'yosys', 'nextpnr']
  };

  // Concise inline hardware glossary definitions for students
  const GLOSSARY = {
    CPI: 'Cycles Per Instruction — total elapsed clock cycles divided by retired instructions (lower is faster).',
    IPC: 'Instructions Per Cycle — average instructions retired each clock edge (reciprocal of CPI).',
    mepc: 'Machine Exception Program Counter — CSR storing the exact instruction address to retry after a trap.',
    mcause: 'Machine Cause CSR — identifies the trap source (0x80000007 marks a machine timer interrupt).',
    flushE: 'Hazard control wire that clears ID/EX valid state to insert a one-cycle NOP bubble into Execute.',
    pcWrite: 'Program Counter write-enable; deasserted (0) to freeze Fetch during a load-use stall.',
    ifIdWrite: 'IF/ID pipeline register write-enable; deasserted (0) to hold the decoded instruction for one cycle.',
    'Little-endian': 'Byte ordering where the least-significant byte is stored at the lowest memory address.',
    Verilator: 'Cycle-accurate open-source simulator that compiles the C7 Verilog RTL into fast native C++.',
    JALR: 'Jump And Link Register — indirect RV32I jump to (rs1 + imm) with bit 0 cleared, saving PC + 4.',
    MRET: 'Machine Return — exits a trap handler, restores mstatus.MIE, and resumes fetching at mepc.',
    CLINT: 'Core-Local Interruptor — memory-mapped 64-bit mtime / mtimecmp timer hardware generating IRQs.'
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

  // Theme management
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

  // Reader Font Scale (single-button cycle: 100% -> 110% -> 122% -> 92% -> 100%)
  const FONT_STEPS = [1, 1.1, 1.22, 0.92];
  let fontStepIdx = Math.max(0, FONT_STEPS.indexOf(parseFloat(store.get('c7fontscale', '1'))));
  if (fontStepIdx < 0) fontStepIdx = 0;

  function applyFontScale(idx = fontStepIdx) {
    fontStepIdx = ((idx % FONT_STEPS.length) + FONT_STEPS.length) % FONT_STEPS.length;
    const scale = FONT_STEPS[fontStepIdx];
    document.documentElement.style.setProperty('--manual-font-scale', String(scale));
    store.set('c7fontscale', String(scale));
    const btn = q('#fontCycleBtn');
    if (btn) {
      const pct = Math.round(scale * 100);
      btn.setAttribute('aria-pressed', String(scale !== 1));
      btn.title = `Text size: ${pct}% (click to cycle)`;
      btn.textContent = scale === 1 ? 'Aa' : `${pct}%`;
    }
  }
  function stepFontScale(delta = 1) {
    applyFontScale(fontStepIdx + delta);
  }
  applyFontScale(fontStepIdx);

  // Study Progress Tracker (persisted set of completed chapter IDs)
  let studiedSet = new Set();
  try {
    const saved = JSON.parse(store.get('c7studied', '[]'));
    if (Array.isArray(saved)) studiedSet = new Set(saved);
  } catch {}
  const studyListeners = new Set();

  function saveStudied() {
    store.set('c7studied', JSON.stringify([...studiedSet]));
    sections.forEach(sec => {
      const done = studiedSet.has(sec.id);
      const btn = sec.querySelector('.done-btn');
      if (btn) {
        btn.setAttribute('aria-pressed', String(done));
        btn.innerHTML = done
          ? '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg><span>Studied</span>'
          : '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg><span>Mark done</span>';
      }
    });
    studyListeners.forEach(fn => fn(studiedSet));
  }

  function toggleStudied(secId) {
    if (studiedSet.has(secId)) studiedSet.delete(secId);
    else studiedSet.add(secId);
    saveStudied();
  }

  function clearStudied() {
    studiedSet.clear();
    saveStudied();
  }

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
      const txt = pre.textContent.trim();
      const lang = /^python\b/.test(txt) ? 'SHELL' : (/^Single\b/.test(txt) ? 'TIMING' : 'RV32I HEX');
      const head = document.createElement('div');
      head.className = 'code-head';
      head.innerHTML = `<span class="code-lang"><i aria-hidden="true"></i>${lang}</span>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-btn';
      btn.textContent = 'Copy';
      btn.setAttribute('aria-label', 'Copy code snippet');
      btn.onclick = () => copyText(txt, btn, 'Copied ✓');
      head.appendChild(btn);
      wrap.appendChild(head);
      wrap.appendChild(pre);
    });
  }

  // Inline Hardware Glossary Popover Enhancer (first occurrence per section inside <p> text nodes only)
  function enhanceGlossary(sectionsList) {
    const terms = Object.keys(GLOSSARY);
    const re = new RegExp(`\\b(${terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`);
    sectionsList.forEach(sec => {
      const seen = new Set();
      all('p', sec).forEach(p => {
        const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, {
          acceptNode(node) {
            if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
            const parent = node.parentElement;
            if (!parent || parent.closest('a, code, pre, button, .gloss-term')) return NodeFilter.FILTER_REJECT;
            return NodeFilter.FILTER_ACCEPT;
          }
        });
        const nodes = [];
        let n;
        while ((n = walker.nextNode())) nodes.push(n);
        nodes.forEach(textNode => {
          const match = re.exec(textNode.nodeValue);
          if (!match) return;
          const term = match[1];
          if (seen.has(term)) return;
          seen.add(term);
          const before = textNode.nodeValue.slice(0, match.index);
          const after = textNode.nodeValue.slice(match.index + term.length);
          const frag = document.createDocumentFragment();
          if (before) frag.appendChild(document.createTextNode(before));
          const span = document.createElement('button');
          span.type = 'button';
          span.className = 'gloss-term';
          span.dataset.gloss = term;
          span.setAttribute('aria-label', `${term}: ${GLOSSARY[term]}`);
          span.textContent = term;
          frag.appendChild(span);
          if (after) frag.appendChild(document.createTextNode(after));
          textNode.parentNode.replaceChild(frag, textNode);
        });
      });
    });

    const tip = document.createElement('div');
    tip.className = 'glossary-tip';
    tip.setAttribute('role', 'tooltip');
    tip.hidden = true;
    document.body.appendChild(tip);

    let activeTermEl = null;
    let pinnedTermEl = null;
    function showTip(target) {
      const term = target.dataset.gloss;
      if (!term || !GLOSSARY[term]) return;
      activeTermEl = target;
      tip.innerHTML = `<strong>${term}</strong><span>${GLOSSARY[term]}</span>`;
      tip.hidden = false;
      const r = target.getBoundingClientRect();
      const tw = Math.min(290, window.innerWidth - 24);
      tip.style.width = `${tw}px`;
      const th = tip.offsetHeight || 72;
      const left = Math.max(12, Math.min(window.innerWidth - tw - 12, r.left + r.width / 2 - tw / 2));
      const top = r.top > th + 16 ? r.top - th - 10 : r.bottom + 10;
      tip.style.left = `${left}px`;
      tip.style.top = `${top}px`;
    }
    function hideTip() {
      activeTermEl = null;
      pinnedTermEl = null;
      tip.hidden = true;
    }

    document.addEventListener('mouseover', e => {
      const t = e.target.closest('.gloss-term');
      if (t) showTip(t);
      else if (activeTermEl && !pinnedTermEl && !e.target.closest('.glossary-tip')) hideTip();
    });
    document.addEventListener('focusin', e => {
      const t = e.target.closest('.gloss-term');
      if (t) showTip(t);
    });
    document.addEventListener('focusout', e => {
      if (e.target.closest('.gloss-term') && !pinnedTermEl) hideTip();
    });
    document.addEventListener('click', e => {
      const t = e.target.closest('.gloss-term');
      if (t) {
        e.stopPropagation();
        if (pinnedTermEl === t) hideTip();
        else { pinnedTermEl = t; showTip(t); }
      } else if (activeTermEl) {
        hideTip();
      }
    });
    document.addEventListener('scroll', hideTip, true);
  }

  // Interactive Chapter 6.4 Clock Period & Speedup Explorer (for Instructors & Engineers)
  function mountClockExplorer() {
    const sec = document.getElementById('clocks');
    if (!sec || sec.querySelector('.clock-lab')) return;
    const timing = DATA.FPGA_TIMING;
    const byId = id => DATA.BENCHMARKS.find(b => b.id === id);
    const WORKLOADS = [
      byId('scheduled'),
      byId('immediate'),
      byId('countdown'),
      byId('dependent')
    ].filter(Boolean);
    const box = document.createElement('div');
    box.className = 'clock-lab reveal';
    box.innerHTML = `
      <div class="clock-lab-head">
        <div>
          <span class="clock-lab-kicker">LIVE CALCULATION · ASSUMED FREQUENCIES · T = CYCLES × PERIOD</span>
          <h4>Compare Single-cycle vs. Pipeline execution time</h4>
        </div>
        <div class="clock-preset-btns">
          <button type="button" class="clock-reset-btn" id="clockSameFreqBtn">Same frequency (${timing.sameFrequencyMhz.toFixed(0)} MHz)</button>
          <button type="button" class="clock-reset-btn" id="clockResetBtn">Reset ECP5 median</button>
        </div>
      </div>
      <div class="clock-wl-row" role="tablist" aria-label="Benchmark workload">
        ${WORKLOADS.map((w, i) => `<button type="button" class="clock-wl-btn ${i === 0 ? 'is-active' : ''}" role="tab" aria-selected="${i === 0}" data-wl="${w.id}">${w.label}</button>`).join('')}
      </div>
      <div class="clock-sliders">
        <label class="clock-slider-item">
          <div class="clock-slider-top"><span>Single-cycle · Assumed clock frequency</span><strong id="scMhzVal">${timing.singleMedianMhz.toFixed(2)} MHz</strong></div>
          <input id="scMhzInput" type="range" min="10" max="60" step="0.01" value="${timing.singleMedianMhz}">
          <small id="scNsVal">Period: ${timing.singleMedianNs.toFixed(2)} ns · ECP5 median Fmax: ${timing.singleMedianMhz.toFixed(2)} MHz</small>
        </label>
        <label class="clock-slider-item">
          <div class="clock-slider-top"><span>Pipeline · Assumed clock frequency</span><strong id="plMhzVal">${timing.pipeMedianMhz.toFixed(2)} MHz</strong></div>
          <input id="plMhzInput" type="range" min="20" max="120" step="0.01" value="${timing.pipeMedianMhz}">
          <small id="plNsVal">Period: ${timing.pipeMedianNs.toFixed(2)} ns · ECP5 median Fmax: ${timing.pipeMedianMhz.toFixed(2)} MHz</small>
        </label>
      </div>
      <div class="clock-results" aria-live="polite">
        <div class="clock-res-row">
          <div class="clock-res-meta"><span>Single-cycle (<b id="scCycLbl">1,283</b> measured clocks)</span><strong id="scUsVal">49.48 µs</strong></div>
          <div class="clock-bar-track"><i id="scBarFill" style="width:100%"></i></div>
        </div>
        <div class="clock-res-row">
          <div class="clock-res-meta"><span>Pipelined (<b id="plCycLbl">1,797</b> measured clocks)</span><strong id="plUsVal">30.75 µs</strong></div>
          <div class="clock-bar-track"><i id="plBarFill" class="is-lime" style="width:62.1%"></i></div>
        </div>
      </div>
      <div class="clock-verdict">
        <span class="clock-speedup-pill" id="clockSpeedup">1.61× faster (Pipeline)</span>
        <span class="clock-breakeven" id="clockBreakeven">Break-even frequency ratio: 1.40×</span>
      </div>`;

    const codePre = sec.querySelector('.code-wrap') || sec.querySelector('pre');
    if (codePre) codePre.after(box);
    else sec.appendChild(box);

    let activeWl = WORKLOADS[0];
    const scIn = box.querySelector('#scMhzInput');
    const plIn = box.querySelector('#plMhzInput');

    function update() {
      const scMhz = parseFloat(scIn.value);
      const plMhz = parseFloat(plIn.value);
      const res = DATA.computeClockComparison(activeWl, scMhz, plMhz);
      const maxUs = Math.max(res.scUs, res.plUs, 0.01);

      box.querySelector('#scMhzVal').textContent = `${scMhz.toFixed(2)} MHz`;
      box.querySelector('#plMhzVal').textContent = `${plMhz.toFixed(2)} MHz`;
      box.querySelector('#scNsVal').textContent = `Period: ${res.scNs.toFixed(2)} ns · Ref. ECP5 Fmax: ${timing.singleMedianMhz.toFixed(2)} MHz`;
      box.querySelector('#plNsVal').textContent = `Period: ${res.plNs.toFixed(2)} ns · Ref. ECP5 Fmax: ${timing.pipeMedianMhz.toFixed(2)} MHz`;
      box.querySelector('#scCycLbl').textContent = activeWl.singleCycles.toLocaleString();
      box.querySelector('#plCycLbl').textContent = activeWl.pipeCycles.toLocaleString();
      box.querySelector('#scUsVal').textContent = `${res.scUs.toFixed(2)} µs`;
      box.querySelector('#plUsVal').textContent = `${res.plUs.toFixed(2)} µs`;
      box.querySelector('#scBarFill').style.width = `${(res.scUs / maxUs) * 100}%`;
      box.querySelector('#plBarFill').style.width = `${(res.plUs / maxUs) * 100}%`;

      const pill = box.querySelector('#clockSpeedup');
      if (Math.abs(res.speedup - 1) < 0.015) {
        pill.textContent = '1.00× — Tie';
        pill.className = 'clock-speedup-pill is-tie';
      } else if (res.speedup > 1) {
        pill.textContent = `${res.speedup.toFixed(2)}× faster (Pipeline wins)`;
        pill.className = 'clock-speedup-pill is-lime';
      } else {
        pill.textContent = `${(1 / res.speedup).toFixed(2)}× faster (Single-cycle wins)`;
        pill.className = 'clock-speedup-pill is-warn';
      }
      box.querySelector('#clockBreakeven').textContent = `Break-even frequency ratio: ${res.breakEven.toFixed(2)}× (assumed: ${res.freqRatio.toFixed(2)}×)`;
    }

    scIn.addEventListener('input', update);
    plIn.addEventListener('input', update);
    box.addEventListener('click', e => {
      const wBtn = e.target.closest('[data-wl]');
      if (wBtn) {
        activeWl = WORKLOADS.find(w => w.id === wBtn.dataset.wl) || WORKLOADS[0];
        box.querySelectorAll('[data-wl]').forEach(b => {
          const act = b.dataset.wl === activeWl.id;
          b.classList.toggle('is-active', act);
          b.setAttribute('aria-selected', String(act));
        });
        update();
        return;
      }
      if (e.target.closest('#clockSameFreqBtn')) {
        const same = timing.sameFrequencyMhz.toFixed(2);
        scIn.value = same;
        plIn.value = same;
        update();
        return;
      }
      if (e.target.closest('#clockResetBtn')) {
        scIn.value = String(timing.singleMedianMhz);
        plIn.value = String(timing.pipeMedianMhz);
        update();
      }
    });
    update();
  }

  // Mobile-friendly view toggle & scroll hint for Chapter 6.2 8-column results table
  function mountResultsTableControls() {
    const tools = q('#resultsTableTools');
    const wrap = q('#resultsTableWrap');
    const table = wrap?.querySelector('.results-table');
    const hint = q('#resultsScrollHint');
    if (!tools || !wrap || !table) return;
    tools.hidden = false;
    function setMode(mode) {
      const isCompact = mode === 'compact';
      table.classList.toggle('is-compact-mobile', isCompact);
      all('[data-res-view]', tools).forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.resView === mode));
      });
      if (hint) {
        hint.textContent = isCompact
          ? 'Showing key columns on narrow screens · Switch to All 8 columns for Retired, CPI, IPC & branches'
          : 'Workload column stays pinned · Scroll horizontally to inspect IPC, stalls & branches →';
      }
    }
    tools.addEventListener('click', e => {
      const btn = e.target.closest('[data-res-view]');
      if (btn) setMode(btn.dataset.resView);
    });
    setMode('compact');
  }

  // Interactive Chapter 5.1 Linked SoC Bus Diagram <-> Address Map Table
  function mountSocMapLink() {
    const sec = document.getElementById('soc');
    if (!sec) return;
    const svg = sec.querySelector('figure svg');
    const table = sec.querySelector('table');
    if (!svg || !table) return;

    const devices = ['RAM', 'UART', 'GPIO', 'Timer'];
    const svgGroups = new Map();
    all('g', svg).forEach(g => {
      const title = g.querySelector('text')?.textContent?.trim();
      if (devices.includes(title)) {
        g.dataset.socDev = title;
        g.classList.add('soc-node');
        g.setAttribute('tabindex', '0');
        g.setAttribute('role', 'button');
        g.setAttribute('aria-label', `Highlight ${title} memory-map rows`);
        svgGroups.set(title, g);
      }
    });

    const rows = all('tr', table).slice(1);
    rows.forEach(tr => {
      const devCell = tr.children[1]?.textContent?.trim() || '';
      const key = devCell === 'mtimecmp' || devCell === 'mtime' ? 'Timer' : devCell;
      if (devices.includes(key)) {
        tr.dataset.socDev = key;
        tr.classList.add('soc-row');
      }
    });

    const figcap = sec.querySelector('figure figcaption');
    if (figcap && !figcap.querySelector('.soc-hint')) {
      const hint = document.createElement('span');
      hint.className = 'soc-hint';
      hint.textContent = ' · Hover or click any device block to highlight its address range below';
      figcap.appendChild(hint);
    }

    let pinnedDev = null;
    function highlight(dev) {
      svgGroups.forEach((g, k) => g.classList.toggle('is-soc-hi', k === dev));
      rows.forEach(tr => tr.classList.toggle('is-soc-hi', tr.dataset.socDev === dev));
    }

    svg.addEventListener('mouseover', e => {
      const g = e.target.closest('[data-soc-dev]');
      if (g) highlight(g.dataset.socDev);
    });
    svg.addEventListener('mouseleave', () => highlight(pinnedDev));
    svg.addEventListener('click', e => {
      const g = e.target.closest('[data-soc-dev]');
      if (!g) return;
      pinnedDev = pinnedDev === g.dataset.socDev ? null : g.dataset.socDev;
      highlight(pinnedDev);
    });
    svg.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const g = e.target.closest('[data-soc-dev]');
      if (!g) return;
      e.preventDefault();
      pinnedDev = pinnedDev === g.dataset.socDev ? null : g.dataset.socDev;
      highlight(pinnedDev);
    });
    table.addEventListener('mouseover', e => {
      const tr = e.target.closest('tr[data-soc-dev]');
      if (tr) highlight(tr.dataset.socDev);
    });
    table.addEventListener('mouseleave', () => highlight(pinnedDev));
    table.addEventListener('click', e => {
      const tr = e.target.closest('tr[data-soc-dev]');
      if (!tr) return;
      pinnedDev = pinnedDev === tr.dataset.socDev ? null : tr.dataset.socDev;
      highlight(pinnedDev);
    });
  }

  const sections = all('main section');
  const navLinks = all('#manual-sidebar nav a');

  // Enhance each manual section with reading time, Mark done, Copy link, figure inspect pill, h3 IDs, scroll reveal, and Prev/Next cards
  sections.forEach((sec, idx) => {
    const kicker = sec.querySelector('.kicker');
    if (kicker) {
      const bar = document.createElement('div');
      bar.className = 'section-bar';
      kicker.parentNode.insertBefore(bar, kicker);
      const left = document.createElement('div');
      left.className = 'section-bar-left';
      left.appendChild(kicker);
      const words = (sec.textContent || '').trim().split(/\s+/).length;
      const mins = Math.max(1, Math.round(words / 180));
      const rt = document.createElement('span');
      rt.className = 'read-time-pill';
      rt.textContent = `${mins} min read`;
      left.appendChild(rt);
      bar.appendChild(left);

      const actions = document.createElement('div');
      actions.className = 'section-actions';

      const doneBtn = document.createElement('button');
      doneBtn.type = 'button';
      doneBtn.className = 'done-btn';
      doneBtn.setAttribute('aria-pressed', 'false');
      doneBtn.onclick = () => toggleStudied(sec.id);
      actions.append(doneBtn);

      const copySec = document.createElement('button');
      copySec.type = 'button';
      copySec.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg><span>Copy link</span>';
      copySec.onclick = () => {
        const url = location.href.split('#')[0] + '#' + sec.id;
        copyText(url, copySec.querySelector('span') || copySec, 'Copied ✓');
      };
      actions.append(copySec);
      bar.appendChild(actions);
    }

    all('h3', sec).forEach((h, hIdx) => {
      if (!h.id) h.id = `${sec.id}-h-${hIdx}`;
    });

    all('figure .zoom', sec).forEach(z => {
      if (!z.querySelector('.zoom-hint')) {
        const hint = document.createElement('span');
        hint.className = 'zoom-hint';
        hint.setAttribute('aria-hidden', 'true');
        hint.textContent = 'Inspect ⤢';
        z.appendChild(hint);
      }
    });

    all('figure, .trace, .abstract', sec).forEach(node => node.classList.add('reveal'));

    const footer = sec.querySelector('footer');
    if (footer) {
      const pager = document.createElement('div');
      pager.className = 'chapter-pager reveal';
      const prev = idx > 0 ? sections[idx - 1] : null;
      const next = idx < sections.length - 1 ? sections[idx + 1] : null;
      const prevNum = idx > 0 ? (navLinks[idx - 1]?.querySelector('small')?.textContent || '') : '';
      const nextNum = idx < sections.length - 1 ? (navLinks[idx + 1]?.querySelector('small')?.textContent || '') : '1.1';
      pager.innerHTML =
        (prev ? `<a class="prev-card cx-spotlight" href="#${prev.id}"><span class="pager-dir">← Previous · ${prevNum}</span><span class="pager-title">${navLinks[idx - 1].lastChild.textContent}</span></a>` : '<span></span>') +
        (next ? `<a class="next-card cx-spotlight" href="#${next.id}"><span class="pager-dir">${nextNum} · Next →</span><span class="pager-title">${navLinks[idx + 1].lastChild.textContent}</span></a>`
              : `<a class="next-card cx-spotlight" href="#start"><span class="pager-dir">${nextNum} · Restart →</span><span class="pager-title">Introduction</span></a>`);
      sec.insertBefore(pager, footer);
    }
  });

  enhanceCodeBlocks(q('main'));
  enhanceGlossary(sections);
  mountClockExplorer();
  mountResultsTableControls();
  mountSocMapLink();
  saveStudied();

  // Manual scroll-spy, reading progress bar, right-side "On this page" TOC with glide + mobile TOC & reveal observer
  const manualState = {
    pane: null,
    toc: null,
    mobileToc: null,
    progressFill: null,
    backTopBtn: null,
    activeId: sections[0]?.id || 'start',
    lockedUntil: 0,
    onActiveChange: null
  };

  function moveTocGlide(activeLink) {
    if (!manualState.toc) return;
    const rail = manualState.toc.querySelector('.toc-links');
    const glide = manualState.toc.querySelector('.toc-glide');
    if (!rail || !glide || !activeLink) return;
    glide.style.height = `${activeLink.offsetHeight}px`;
    glide.style.transform = `translateY(${activeLink.offsetTop}px)`;
    glide.style.opacity = '1';
  }

  function renderManualToc(sec) {
    if (!sec) return;
    const secIdx = sections.indexOf(sec);
    const num = secIdx >= 0 ? navLinks[secIdx]?.querySelector('small')?.textContent || '' : '';
    const title = sec.querySelector('h1')?.textContent || sec.id;
    const headings = all('h3', sec);
    const pdfUrl = PDF_URL;
    const pct = Math.round(((secIdx + 1) / Math.max(1, sections.length)) * 100);
    const linksHtml = headings.length
      ? headings.map(h => `<a href="#${h.id}" data-toc-target="${h.id}">${h.textContent}</a>`).join('')
      : `<a href="#${sec.id}" data-toc-target="${sec.id}">Overview</a>`;

    if (manualState.toc) {
      manualState.toc.innerHTML = `
        <div class="toc-top-row">
          <span class="toc-heading">On this page</span>
          <span class="toc-counter">Chapter ${secIdx + 1} of ${sections.length}</span>
        </div>
        <div class="toc-meter" aria-hidden="true"><i style="width:${pct}%"></i></div>
        <div class="toc-chapter-name">${num ? `<span class="toc-num">${num}</span>` : ''}${title}</div>
        <nav class="toc-links" aria-label="On this page"><span class="toc-glide" aria-hidden="true"></span>${linksHtml}</nav>
        <div class="toc-shortcuts" aria-hidden="true">
          <span><kbd>[</kbd> <kbd>]</kbd> Prev / Next</span>
          <span><kbd>Ctrl K</kbd> Search</span>
        </div>
        <div class="toc-actions">
          <a class="toc-lab-btn" href="${pdfUrl}">↓ PDF manual (24 pp.)</a>
          <a href="#home">← Back to overview</a>
          <button type="button" data-scroll-top="1">↑ Top of manual</button>
        </div>`;
    }
    if (manualState.mobileToc) {
      manualState.mobileToc.innerHTML = `
        <div class="mtoc-head"><span>On this page</span><small>Chapter ${secIdx + 1} of ${sections.length}</small></div>
        <nav aria-label="On this page">${linksHtml}</nav>
        <div class="mtoc-foot"><a href="${pdfUrl}">↓ PDF (24 pp.)</a><a href="#home">← Overview</a></div>`;
    }
  }

  function refreshManualScroll() {
    const { pane, progressFill, backTopBtn, onActiveChange } = manualState;
    if (!pane) return;
    const scrollable = pane.scrollHeight - pane.clientHeight;
    const ratio = scrollable <= 4 ? 1 : Math.min(1, Math.max(0, pane.scrollTop / scrollable));
    if (progressFill) progressFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
    if (backTopBtn) backTopBtn.hidden = pane.scrollTop < 320;

    const paneTop = pane.getBoundingClientRect().top;
    const visibleSections = sections.filter(s => getComputedStyle(s).display !== 'none');
    if (!visibleSections.length) return;

    let current;
    if (visibleSections.length === 1) {
      current = visibleSections[0];
    } else if (Date.now() < manualState.lockedUntil) {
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
      const activeH = hs.filter(h => h.getBoundingClientRect().top - paneTop <= 165).pop() || hs[0];
      let activeLink = null;
      all('.toc-links a', manualState.toc).forEach(a => {
        const isAct = !!activeH && a.dataset.tocTarget === activeH.id;
        a.classList.toggle('toc-active', isAct);
        if (isAct) activeLink = a;
      });
      if (!activeLink) activeLink = manualState.toc.querySelector('.toc-links a');
      moveTocGlide(activeLink);
    }
  }

  function handleTocClick(e) {
    const topBtn = e.target.closest('[data-scroll-top]');
    if (topBtn && manualState.pane) { manualState.pane.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const link = e.target.closest('[data-toc-target]');
    if (link) {
      e.preventDefault();
      const target = document.getElementById(link.dataset.tocTarget);
      if (target && manualState.pane) {
        const paneTop = manualState.pane.getBoundingClientRect().top;
        const subH = manualState.pane.querySelector('.manual-subbar')?.offsetHeight || 0;
        const y = target.getBoundingClientRect().top - paneTop + manualState.pane.scrollTop - (subH + 26);
        manualState.pane.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
      if (manualState.mobileToc) {
        manualState.mobileToc.hidden = true;
        q('#mobileTocBtn')?.setAttribute('aria-expanded', 'false');
      }
    }
  }

  function initManualShell(pane, toc, progressFill, backTopBtn, onActiveChange, mobileToc = null) {
    manualState.pane = pane;
    manualState.toc = toc;
    manualState.mobileToc = mobileToc;
    manualState.progressFill = progressFill;
    manualState.backTopBtn = backTopBtn;
    manualState.onActiveChange = onActiveChange;

    pane.addEventListener('scroll', refreshManualScroll, { passive: true });
    toc?.addEventListener('click', handleTocClick);
    mobileToc?.addEventListener('click', handleTocClick);
    if (backTopBtn) backTopBtn.onclick = () => pane.scrollTo({ top: 0, behavior: 'smooth' });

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

  function scrollToManualSection(sectionId, instant = false, subTargetId = null) {
    const sec = document.getElementById(sectionId) || sections[0];
    if (!sec) return;
    manualState.activeId = sec.id;
    manualState.lockedUntil = Date.now() + (instant ? 260 : 750);
    sections.forEach(s => s.classList.toggle('active-chapter', s === sec));
    // Re-trigger smooth chapter entrance animation in single-chapter focus mode
    sec.style.animation = 'none';
    void sec.offsetWidth;
    sec.style.animation = '';
    all('.reveal', sec).forEach(el => el.classList.add('in-view'));
    renderManualToc(sec);
    const align = smooth => {
      if (manualState.pane) {
        const isSingle = document.getElementById('course')?.classList.contains('manual-focus-chapter');
        const subEl = subTargetId ? document.getElementById(subTargetId) : null;
        if (subEl) {
          const paneTop = manualState.pane.getBoundingClientRect().top;
          const subH = manualState.pane.querySelector('.manual-subbar')?.offsetHeight || 0;
          const y = subEl.getBoundingClientRect().top - paneTop + manualState.pane.scrollTop - (subH + 28);
          manualState.pane.scrollTo({ top: Math.max(0, y), behavior: smooth ? 'smooth' : 'auto' });
          if (subEl.hasAttribute('tabindex')) {
            try { subEl.focus({ preventScroll: true }); } catch {}
          }
        } else if (isSingle || sec === sections[0]) {
          manualState.pane.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
        } else {
          const paneTop = manualState.pane.getBoundingClientRect().top;
          const subH = manualState.pane.querySelector('.manual-subbar')?.offsetHeight || 0;
          const targetTop = sec.getBoundingClientRect().top - paneTop + manualState.pane.scrollTop - (subH + 22);
          manualState.pane.scrollTo({ top: Math.max(0, targetTop), behavior: smooth ? 'smooth' : 'auto' });
        }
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

  // Lightbox Image Viewer with Gallery Prev/Next navigation
  const modal = q('#lightbox');
  const photo = q('#dlgImg');
  const dlgCaption = q('#dlgCaption');
  const dlgOriginal = q('#dlgOriginal');
  const dlgError = q('#dlgError');
  const dlgRetry = q('#dlgRetry');
  const dlgFallback = q('#dlgFallback');
  const dlgPrev = q('#dlgPrev');
  const dlgNext = q('#dlgNext');
  const dlgIndex = q('#dlgIndex');
  const zoomInBtn = q('#zoomIn');
  const zoomOutBtn = q('#zoomOut');
  const zoomFitBtn = q('#zoomFit');
  const zoomActualBtn = q('#zoomActual');
  let zoomScale = 1;
  let actualMode = false;
  let lastOpener = null;
  let galleryItems = [];
  let galleryIdx = -1;

  function applyZoom() {
    if (!photo) return;
    photo.classList.toggle('actual', actualMode);
    photo.style.transform = actualMode ? `scale(${zoomScale})` : (zoomScale === 1 ? '' : `scale(${zoomScale})`);
    zoomFitBtn?.setAttribute('aria-pressed', String(!actualMode && zoomScale === 1));
    zoomActualBtn?.setAttribute('aria-pressed', String(actualMode));
  }

  function showLightboxItem(src, alt) {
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
    q('.dlg-stage')?.scrollTo(0, 0);

    const hasGallery = galleryItems.length > 1 && galleryIdx >= 0;
    if (dlgPrev) dlgPrev.hidden = !hasGallery;
    if (dlgNext) dlgNext.hidden = !hasGallery;
    if (dlgIndex) {
      dlgIndex.hidden = !hasGallery;
      if (hasGallery) dlgIndex.textContent = `${galleryIdx + 1} / ${galleryItems.length}`;
    }
  }

  function openLightbox(src, alt, opener, items = null, idx = -1) {
    if (!modal || !photo) return;
    lastOpener = opener || document.activeElement;
    galleryItems = Array.isArray(items) ? items : [];
    galleryIdx = idx;
    showLightboxItem(src, alt);
    if (!modal.open) modal.showModal();
    q('#close')?.focus();
  }

  function stepGallery(delta) {
    if (galleryItems.length < 2 || galleryIdx < 0) return;
    galleryIdx = (galleryIdx + delta + galleryItems.length) % galleryItems.length;
    const it = galleryItems[galleryIdx];
    showLightboxItem(it.src, it.alt);
  }

  if (photo) {
    photo.onerror = () => { photo.hidden = true; dlgError.hidden = false; };
    photo.onload = () => { photo.hidden = false; dlgError.hidden = true; };
    photo.onclick = () => { actualMode = !actualMode; zoomScale = 1; applyZoom(); };
  }
  if (dlgPrev) dlgPrev.onclick = () => stepGallery(-1);
  if (dlgNext) dlgNext.onclick = () => stepGallery(1);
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
    if (e.key === 'ArrowLeft') { e.preventDefault(); stepGallery(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); stepGallery(1); }
  });

  const zoomLinks = all('main .zoom');
  const manualGallery = zoomLinks.map(a => ({ src: a.href, alt: a.querySelector('img')?.alt || a.textContent.trim() }));
  zoomLinks.forEach((a, idx) => {
    a.onclick = e => {
      e.preventDefault();
      e.stopPropagation();
      openLightbox(a.href, a.querySelector('img')?.alt || a.textContent.trim(), a, manualGallery, idx);
    };
  });

  // Inline trace widget in Chapter 2.1 (synced with trace table & shareable deep links)
  let activeManualTraceCycle = 6;
  function showManualTrace(n, syncUrl = false) {
    const valid = DATA.parseTraceCycle(n) || 6;
    activeManualTraceCycle = valid;
    const item = TRACE_DATA.find(t => t.cycle === valid) || TRACE_DATA[1];
    const slots = q('#slots');
    const promptEl = q('#tracePrompt');
    const explain = q('#explain');
    const selLbl = q('#traceSelectedLbl');
    if (slots) {
      slots.innerHTML = item.stages
        .map((st, i) => {
          const val = item.manualStages[i];
          const cls = val === 'Bubble'
            ? 'is-bubble'
            : ((valid === 7 && (st.code === 'EX' || st.code === 'WB')) || (valid === 5 && st.code === 'EX') ? 'is-active-stage' : '');
          return `<div class="${cls}"><b>${st.num} · ${st.code}</b><span class="slot-ins">${val}</span><small class="slot-val">${st.value}</small></div>`;
        }).join('');
    }
    if (selLbl) selLbl.textContent = `Cycle ${valid} · Selected`;
    if (promptEl) promptEl.textContent = item.prompt;
    if (explain) explain.textContent = `Cycle ${valid} — ${item.evidence}`;
    all('main [data-cycle]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.cycle === valid)));

    // Highlight matching row in Chapter 2.1 trace table with both visual outline and explicit text label
    all('#architecture .trace-table tbody tr[data-trace-row]').forEach(tr => {
      const isMatch = +tr.dataset.traceRow === valid;
      tr.classList.toggle('is-selected-row', isMatch);
      tr.setAttribute('aria-current', isMatch ? 'true' : 'false');
      const headCell = tr.querySelector('th[scope="row"]');
      if (headCell) {
        const cyc = tr.dataset.traceRow;
        headCell.innerHTML = isMatch
          ? `${cyc} <span class="row-sel-badge">Selected</span>`
          : cyc;
      }
    });

    if (syncUrl && location.hash.startsWith('#architecture')) {
      try {
        history.replaceState(null, '', `#architecture/trace/${valid}`);
      } catch {}
    }
  }
  all('main [data-cycle]').forEach(b => { b.onclick = () => showManualTrace(+b.dataset.cycle, true); });
  const copyTraceBtn = q('#copyTraceLinkBtn');
  if (copyTraceBtn) {
    copyTraceBtn.onclick = () => {
      const url = location.href.split('#')[0] + `#architecture/trace/${activeManualTraceCycle}`;
      copyText(url, copyTraceBtn, 'Copied ✓');
    };
  }
  showManualTrace(6, false);

  // Ensure all lazy images load and reveals are visible before printing the 24-page PDF
  addEventListener('beforeprint', () => {
    all('img[loading="lazy"]').forEach(img => img.setAttribute('loading', 'eager'));
    all('.reveal').forEach(el => el.classList.add('in-view'));
  });

  window.C7 = {
    TRACE_DATA,
    SYNONYMS,
    GLOSSARY,
    expandTerms,
    store,
    applyTheme,
    toggleTheme,
    applyFontScale,
    stepFontScale,
    studied: {
      get: () => studiedSet,
      has: id => studiedSet.has(id),
      toggle: toggleStudied,
      clear: clearStudied,
      subscribe: fn => studyListeners.add(fn)
    },
    copyText,
    enhanceCodeBlocks,
    openLightbox,
    initManualShell,
    scrollToManualSection,
    refreshManualScroll,
    showManualTrace,
    getActiveManualId: () => manualState.activeId
  };
})();
