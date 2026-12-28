/* riscVisualizer unified single-shell workspace: Lab + Manual switcher, Command Palette, Pipeline Lab & Quiz */
(() => {
  const C7 = window.C7;
  const LABS = window.C7_LABS;
  const PROJECT = 'https://github.com/abdulrahman-111/riscVisualizer';
  const PDF_URL = '../docs/riscVisualizer.pdf';
  window.C7_PDF_URL = PDF_URL;

  const mainEl = document.getElementById('main-content');
  const chapters = [...document.querySelectorAll('main section')];
  const labels = Array.from(document.querySelectorAll('#manual-sidebar nav a'), a => a.lastChild.textContent);
  const groups = [
    ['Getting started', 0, 3],
    ['CPU architecture', 3, 6],
    ['Verilog RTL', 6, 9],
    ['Pipeline & memory', 9, 11],
    ['System on chip', 11, 15],
    ['Benchmarks', 15, 19],
    ['Reference & team', 19, 21]
  ];

  // Dynamic steps for Chapter 1.1 derived from active operands
  function getStartSteps(opA, opB) {
    const sum = (opA + opB) | 0;
    return [
      ['Fetch the instruction',
        `The program counter (PC) supplies the address of the next instruction. Instruction memory returns the machine word for <code>add x3, x1, x2</code>.`,
        'The processor adds four to the PC because every RV32I instruction occupies four bytes.', 'Why it matters'],
      ['Decode the operands',
        `Decode identifies ADD and reads the two source registers: <code>x1 = ${opA}</code> and <code>x2 = ${opB}</code>. The destination register is <code>x3</code>.`,
        'Register numbers tell the CPU where to look; the numbers stored inside those registers are the operands.', 'Why it matters'],
      ['Add the values',
        `The arithmetic logic unit (ALU) receives <code>${opA}</code> and <code>${opB}</code> and produces the 32-bit sum <code>${sum}</code> for the EX/MEM register.`,
        'A following instruction can use this result on the next clock via forwarding before x3 is written.', 'Why it matters'],
      ['Pass through Memory',
        `ADD does not access RAM. The Memory stage passes the ALU sum <code>${sum}</code> and destination <code>x3</code> straight through to Writeback.`,
        'Only loads and stores use Memory for bus traffic; arithmetic instructions leave RAM untouched.', 'Common mistake'],
      ['Write back to x3',
        `Writeback selects the arithmetic result. On the rising clock edge, the register file writes <code>${sum}</code> into <code>x3</code> and the instruction retires.`,
        `Check your result: x3 now holds ${sum}. Five independent instructions finish in 9 cycles because stages overlap.`, 'Check your result']
    ];
  }

  const QUIZ = [
    {
      q: 'Which register receives 19 in add x3, x1, x2?',
      options: ['x1', 'x2', 'x3'],
      answer: 2,
      explain: 'In RISC-V assembly, ADD writes its first operand (destination rd = x3) using sources x1 and x2.',
      hint: 'In RISC-V assembly the destination comes before the two sources.',
      lesson: '#/start/2',
      lessonName: '1.1 Introduction · Decode'
    },
    {
      q: 'What is the byte address of the next sequential RV32I instruction?',
      options: ['PC + 1', 'PC + 4', 'PC + 8'],
      answer: 1,
      explain: 'Each RV32I instruction is 32 bits (4 bytes) wide, so sequential fetch advances by PC + 4.',
      hint: 'Convert the 32-bit instruction width to bytes (32 ÷ 8).',
      lesson: '#/start/1',
      lessonName: '1.1 Introduction · Fetch'
    },
    {
      q: 'Which stage holds the waiting ADD instruction at cycle 6 of Load-use stall?',
      options: ['Decode (ID)', 'Memory (MEM)', 'Writeback (WB)'],
      answer: 0,
      explain: 'Decode holds ADD for one extra cycle while an empty bubble enters Execute and LW reads RAM in Memory.',
      hint: 'Look one stage behind the Execute bubble at cycle 6.',
      lesson: '#/architecture/3?cycle=6',
      lessonName: 'Pipeline lab · Cycle 6'
    },
    {
      q: 'What is the final value of x4 in Load-use stall?',
      options: ['42', '84', '256'],
      answer: 1,
      explain: 'LW loads 42 into x3, then Writeback forwards 42 to Execute where ADD computes 42 + 42 = 84.',
      hint: 'Both inputs to the adder hold the stored value 42.',
      lesson: '#/stall/1',
      lessonName: '4.1 Load-use stall'
    },
    {
      q: 'Which change saves 256 clocks in the sum loop while retiring the same 1,283 instructions?',
      options: ['A larger instruction ROM', 'A faster clock frequency', 'Moving the independent decrement between load and add'],
      answer: 2,
      explain: 'Placing addi x1, x1, -1 between lw and add fills the one-cycle load delay slot and eliminates all 256 stalls.',
      hint: 'Look for independent work that can run while the load fetches data.',
      lesson: '#/bench/1',
      lessonName: '6.3 Instruction scheduling'
    }
  ];

  // Versioned progress state (keyed by stable chapter IDs)
  const PROG_KEY = 'c7_progress_v3';
  const defaultProgress = () => ({ v: 3, visited: {}, completed: [], lastHash: '' });

  function loadProgress() {
    try {
      const raw = C7.store.get(PROG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.v === 3) return parsed;
      }
      const legacy = C7.store.get('c7edition2');
      if (legacy) {
        const arr = JSON.parse(legacy);
        const migrated = defaultProgress();
        if (Array.isArray(arr)) migrated.completed = arr.map(i => chapters[i]?.id).filter(Boolean);
        return migrated;
      }
    } catch {}
    return defaultProgress();
  }

  let progress = loadProgress();
  function saveProgress() { C7.store.set(PROG_KEY, JSON.stringify(progress)); }
  function isChapterCompleted(id) { return progress.completed.includes(id); }
  function isStepVisited(id, st) { return (progress.visited[id] || []).includes(st); }
  function isChapterVisited(id) { return (progress.visited[id] || []).length > 0; }
  function markStepVisited(id, st) {
    if (!id) return;
    const arr = progress.visited[id] || [];
    if (!arr.includes(st)) {
      arr.push(st);
      progress.visited[id] = arr;
      saveProgress();
    }
  }
  function setChapterCompleted(id, done) {
    if (!id) return;
    const set = new Set(progress.completed);
    if (done) set.add(id); else set.delete(id);
    progress.completed = [...set];
    saveProgress();
  }

  // Session quiz state
  const quizState = {
    firstAttempt: Array(QUIZ.length).fill(null),
    current: Array(QUIZ.length).fill(null),
    reviewWarning: false
  };

  // Interactive workspace state
  let ix = 0, step = 0, steps = [], mode = 'chapter'; // 'chapter' | 'quiz' | 'quiz-review' | 'not-found' | 'manual'
  let opA = 12, opB = 7, hideIntroResult = false;
  let currentCycle = 5, playback = null, followAdd = false;
  let clockState = { w: 4, p: 2 };
  let openGroups = new Set([0]);
  let treeScrollTop = 0;
  let resumeDismissed = false;
  let manualChapterId = 'start';
  let manualFocusChapter = false;

  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || '');
  const kbdHint = isMac ? '⌘K' : 'Ctrl K';

  // Build unified single-shell workspace
  document.body.classList.add('js-unified');
  const ui = document.createElement('div');
  ui.id = 'course';
  ui.className = document.documentElement.classList.contains('light') ? '' : 'night';
  ui.innerHTML = `
    <div class="mast" role="banner">
      <button id="drawer" type="button" aria-label="Toggle chapter menu" aria-expanded="false">☰</button>
      <a class="logo" href="#/start/1" aria-label="riscVisualizer home"><img src="assets/c7.svg" alt=""><span>riscVisualizer</span></a>
      <div class="mode-switch" role="group" aria-label="View mode">
        <span class="mode-thumb" aria-hidden="true"></span>
        <button type="button" id="modeLab" data-mode="lab" aria-pressed="true"><span class="m-full">Interactive Lab</span><span class="m-short">Lab</span></button>
        <button type="button" id="modeManual" data-mode="manual" aria-pressed="false"><span class="m-full">Full Manual</span><span class="m-short">Manual</span></button>
      </div>
      <nav class="topLinks" aria-label="Primary">
        <a id="navPdf" href="${PDF_URL}">PDF</a>
        <a id="navTeam" href="#/people/1">Team</a>
      </nav>
      <a class="starLink" href="${PROJECT}" aria-label="Star riscVisualizer on GitHub">☆ Star on GitHub</a>
      <a class="download" href="${LABS.EXE_URL}" aria-label="Download riscVisualizer for Windows x64">↓ <span class="dl-full">Download for Windows · x64</span><span class="dl-short">Windows</span></a>
    </div>
    <div class="tools" role="navigation" aria-label="Workspace tools">
      <a class="lab-only" href="#/start/1">Lessons</a>
      <a class="lab-only" href="#/architecture/3">Pipeline lab</a>
      <a class="lab-only" href="#/quiz/1">Quiz</a>
      <a class="lab-only" href="#/results/1">Benchmarks</a>
      <button type="button" id="manualFocusBtn" class="tool-btn manual-only" aria-pressed="false" title="Show only the active chapter or scroll all 21 chapters">Focus chapter</button>
      <a class="manual-only" href="#/architecture/3">Pipeline lab ▸</a>
      <a class="manual-only" href="#/quiz/1">Quiz ▸</a>
      <a class="manual-only" href="${PDF_URL}">PDF (24 pp.)</a>
      <button type="button" id="openPalette" class="palette-trigger" aria-label="Open command search">
        <span>⌕ Search chapters…</span>
        <kbd>${kbdHint}</kbd>
      </button>
      <button id="focusBtn" type="button" class="tool-btn focus-btn" aria-pressed="false" title="Hide sidebar to focus on content">Focus</button>
      <button id="theme" type="button" class="tool-btn" aria-label="Switch theme">☀</button>
    </div>
    <div id="resumeBar" class="resume-bar" hidden></div>
    <div class="work">
      <aside class="outline" aria-label="Course and manual chapters">
        <div class="count">Contents <span>21 chapters</span></div>
        <div class="side-filter">
          <input id="courseSearch" type="search" placeholder="Filter sidebar…" aria-label="Filter chapter list">
          <button id="courseClear" type="button" class="clear-btn" aria-label="Clear sidebar filter" hidden>×</button>
        </div>
        <div class="mobileLinks">
          <a href="#/results/1">Benchmarks</a>
          <a href="${PDF_URL}">PDF (24 pp.)</a>
          <a href="#/people/1">Team</a>
          <a href="${PROJECT}">☆ Star</a>
        </div>
        <div id="tree" tabindex="-1"></div>
        <div class="progress-box">
          <div class="progress-row">
            <strong>Progress</strong>
            <progress max="21" value="0" aria-label="Completed chapters"></progress>
            <span id="progCount" style="font-family:var(--font-mono)">0/21</span>
          </div>
          <div class="progress-meta">
            <span>${C7.store.available ? 'Saved in this browser' : 'Session only (storage blocked)'}</span>
            <button type="button" id="resetProg">Reset progress</button>
          </div>
          <div class="credit-foot">Made by <a href="#/people/1">C7 Team</a> · Thanks to <a href="https://github.com/abdulrahman-111" target="_blank" rel="noopener">AG</a> &amp; <a href="https://github.com/Ziad-7" target="_blank" rel="noopener">Z7</a></div>
        </div>
      </aside>
      <div class="workspace-host">
        <div class="center">
          <div class="stage" id="stageArea" tabindex="-1"></div>
          <div class="rightCol">
            <article id="lesson" aria-label="Lesson guidance"></article>
            <div id="goals" aria-label="Steps in this chapter"></div>
          </div>
          <div class="transport" role="navigation" aria-label="Lesson navigation">
            <div id="position"></div>
            <div id="steps"></div>
            <button id="prev" type="button" aria-label="Previous lesson step">‹ Back</button>
            <button id="next" type="button">Next ›</button>
          </div>
        </div>
        <div class="manual-host" id="manualHost" aria-label="Full technical manual">
          <div class="read-progress" aria-hidden="true"><div class="read-progress-fill" id="readProgressFill"></div></div>
          <div class="manual-pane" id="manualPane" tabindex="-1"></div>
          <aside class="manual-toc" id="manualToc" aria-label="On this page"></aside>
          <button type="button" class="back-to-top" id="backToTop" hidden>↑ Top</button>
        </div>
      </div>
    </div>`;
  document.body.prepend(ui);

  // Slot <main id="main-content"> cleanly into .manual-pane (print CSS uses display: contents!)
  const manualPane = ui.querySelector('#manualPane');
  if (mainEl && manualPane) manualPane.appendChild(mainEl);

  const el = sel => ui.querySelector(sel);
  const search = el('#courseSearch');
  const clearSearchBtn = el('#courseClear');
  const treeEl = el('#tree');

  C7.applyTheme(C7.store.get('c7theme', 'night') === 'light' ? 'light' : 'night');

  // Wire Manual scroll-spy, reading progress bar, right-side TOC & reveal animations
  C7.initManualShell(
    manualPane,
    el('#manualToc'),
    el('#readProgressFill'),
    el('#backToTop'),
    activeId => {
      manualChapterId = activeId;
      if (mode === 'manual') {
        const idx = chapters.findIndex(c => c.id === activeId);
        if (idx >= 0) {
          ix = idx;
          const grpIdx = groups.findIndex(([, a, b]) => idx >= a && idx < b);
          if (grpIdx >= 0) openGroups.add(grpIdx);
          renderOutline();
        }
      }
    }
  );

  // Parse hash: #/<route>/<step>?cycle=6&w=4&p=2 or #<chapterId>
  function parseHash(h = location.hash) {
    if (!h) return { reading: false, route: 'start', stepNum: 1, query: {}, explicit: false };
    if (!h.startsWith('#/')) return { reading: true, anchor: h.slice(1) || 'start', query: {}, explicit: true };
    const [pathPart, queryPart] = h.slice(2).split('?');
    const parts = pathPart.split('/').filter(Boolean);
    const query = {};
    if (queryPart) {
      new URLSearchParams(queryPart).forEach((v, k) => {
        const n = Number(v);
        query[k] = Number.isNaN(n) ? v : n;
      });
    }
    return {
      reading: false,
      route: parts[0] || 'start',
      stepParam: parts[1] || '1',
      stepNum: Math.max(1, parseInt(parts[1], 10) || 1),
      query,
      explicit: true
    };
  }

  function buildHash(route, stepNum = 1, query = {}) {
    const qs = new URLSearchParams();
    Object.entries(query).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') qs.set(k, String(v)); });
    const qStr = qs.toString();
    return `#/${route}/${stepNum}${qStr ? '?' + qStr : ''}`;
  }

  function goto(i, n = 0, query = {}) {
    if (i === 'quiz-review') { location.hash = '#/quiz/review'; return; }
    const route = i === 21 ? 'quiz' : chapters[i].id;
    location.hash = buildHash(route, n + 1, query);
  }

  function switchToManual() {
    const targetId = (mode === 'chapter' && chapters[ix]) ? chapters[ix].id : manualChapterId || 'start';
    location.hash = `#${targetId}`;
  }

  function switchToLab() {
    const activeManual = C7.getActiveManualId() || manualChapterId || 'start';
    let saved = '';
    try { saved = sessionStorage.getItem('c7_last_lab_hash') || ''; } catch {}
    if (saved && saved.startsWith('#/')) {
      const sp = parseHash(saved);
      if (sp.route === activeManual || sp.route === 'quiz') {
        location.hash = saved;
        return;
      }
    }
    location.hash = `#/${activeManual}/1`;
  }

  function findExcerpt(text, terms) {
    const low = text.toLowerCase();
    for (const t of terms) {
      const pos = low.indexOf(t);
      if (pos !== -1) {
        const start = Math.max(0, pos - 28);
        const end = Math.min(text.length, pos + t.length + 46);
        const raw = (start > 0 ? '…' : '') + text.slice(start, end).replace(/\s+/g, ' ') + (end < text.length ? '…' : '');
        const safe = raw.replace(/[&<>]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[ch]));
        const re = new RegExp(`(${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'i');
        return safe.replace(re, '<mark>$1</mark>');
      }
    }
    return '';
  }

  function renderOutline() {
    treeScrollTop = treeEl.scrollTop;
    const rawTerm = search.value.trim();
    clearSearchBtn.hidden = !rawTerm;
    const terms = C7.expandTerms(rawTerm);
    const inManual = mode === 'manual';

    const html = groups.map(([title, a, b], j) => {
      const ids = labels.map((_, i) => i).slice(a, b).filter(i => {
        if (!terms.length) return true;
        const hay = (labels[i] + ' ' + chapters[i].textContent).toLowerCase();
        return terms.some(t => hay.includes(t));
      });
      if (!ids.length) return '';
      const doneInGroup = labels.map((_, i) => i).slice(a, b).filter(i => isChapterCompleted(chapters[i].id)).length;
      const isOpen = !!rawTerm || openGroups.has(j) || ids.includes(ix);
      return `<details data-grp="${j}" ${isOpen ? 'open' : ''}>
        <summary><span>0${j + 1}. ${title}</span><span class="grp-count">${doneInGroup}/${b - a}</span></summary>
        ${ids.map(i => {
          const cid = chapters[i].id;
          const done = isChapterCompleted(cid);
          const vis = isChapterVisited(cid);
          const isCur = (mode === 'chapter' || inManual) && i === ix;
          const icon = done ? '✓' : isCur ? '◉' : vis ? '◐' : '○';
          const cls = [isCur ? 'selected' : '', done ? 'is-done' : vis ? 'is-visited' : ''].filter(Boolean).join(' ');
          const excerpt = rawTerm ? findExcerpt(chapters[i].textContent, terms) : '';
          const href = inManual ? `#${cid}` : `#/${cid}/1`;
          return `<a class="${cls}" href="${href}" aria-current="${isCur ? 'location' : 'false'}">
            <span class="ch-status" aria-hidden="true">${icon}</span>${labels[i]}
            ${excerpt ? `<span class="match-excerpt">${excerpt}</span>` : ''}
          </a>`;
        }).join('')}
      </details>`;
    }).join('');

    treeEl.innerHTML = html || `<div class="tree-empty">
      No chapters match “${rawTerm.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}”.
      <div class="suggest-row">
        <button type="button" data-try="load">Try ‘load’</button>
        <button type="button" data-try="timer">‘timer’</button>
        <button type="button" data-try="UART">‘UART’</button>
      </div>
      <button type="button" id="showAllCh">Show all chapters</button>
    </div>`;

    treeEl.querySelectorAll('details[data-grp]').forEach(d => {
      d.addEventListener('toggle', () => {
        const g = +d.dataset.grp;
        if (d.open) openGroups.add(g); else openGroups.delete(g);
      });
    });

    el('progress').value = progress.completed.length;
    el('#progCount').textContent = `${progress.completed.length}/21`;
    treeEl.scrollTop = treeScrollTop;
    const activeLink = treeEl.querySelector('a.selected');
    if (activeLink && !rawTerm) activeLink.scrollIntoView({ block: 'nearest' });
  }

  // Command Palette (Ctrl K / ⌘ K)
  const palette = document.getElementById('cmdPalette');
  const cmdInput = document.getElementById('cmdInput');
  const cmdList = document.getElementById('cmdList');
  const cmdClear = document.getElementById('cmdClear');
  const cmdClose = document.getElementById('cmdClose');
  let cmdIndex = 0;
  let cmdResults = [];
  let paletteOpener = null;

  const extraPaletteItems = [
    { id: 'pipe-lab', title: 'Pipeline lab · Cycle 5–7 load-use trace', group: 'Interactive', labHash: '#/architecture/3', manualHash: '#architecture', text: 'stall bubble load-use cycle 5 6 7 follow add pipeline trace' },
    { id: 'quiz-cmd', title: 'Knowledge check · 5-question quiz', group: 'Practice', labHash: '#/quiz/1', manualHash: '#/quiz/1', text: 'quiz test questions review answers score' }
  ];

  function renderPalette() {
    const raw = cmdInput.value.trim();
    cmdClear.hidden = !raw;
    const terms = C7.expandTerms(raw);
    const items = [
      ...chapters.map((sec, i) => {
        const grp = groups.find(([, a, b]) => i >= a && i < b)?.[0] || '';
        return {
          id: sec.id,
          title: labels[i],
          group: grp,
          labHash: `#/${sec.id}/1`,
          manualHash: `#${sec.id}`,
          text: labels[i] + ' ' + sec.textContent
        };
      }),
      ...extraPaletteItems
    ];

    cmdResults = !terms.length ? items : items.filter(it => {
      const hay = it.text.toLowerCase();
      return terms.some(t => hay.includes(t));
    });
    cmdIndex = Math.min(cmdIndex, Math.max(0, cmdResults.length - 1));

    if (!cmdResults.length) {
      cmdList.innerHTML = `<div class="tree-empty">
        No matches for “${raw.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}”.
        <div class="suggest-row">
          <button type="button" data-cmd-try="load">load</button>
          <button type="button" data-cmd-try="serial">serial / UART</button>
          <button type="button" data-cmd-try="timer">timer</button>
          <button type="button" data-cmd-try="bubble">bubble / stall</button>
        </div>
      </div>`;
      return;
    }

    const inManual = mode === 'manual';
    cmdList.innerHTML = cmdResults.map((it, i) => {
      const snippet = raw ? findExcerpt(it.text, terms) : '';
      return `<div class="cmd-item ${i === cmdIndex ? 'is-active' : ''}" role="option" aria-selected="${i === cmdIndex}" data-cmd-idx="${i}">
        <div class="cmd-info">
          <div class="cmd-title">${it.title}<span class="cmd-group">${it.group}</span></div>
          ${snippet ? `<div class="cmd-snippet">${snippet}</div>` : ''}
        </div>
        <div class="cmd-btns">
          <button type="button" class="${!inManual ? 'cmd-primary' : ''}" data-cmd-open="lab" data-cmd-idx="${i}">Lab</button>
          <button type="button" class="${inManual ? 'cmd-primary' : ''}" data-cmd-open="manual" data-cmd-idx="${i}">Manual</button>
        </div>
      </div>`;
    }).join('');
    cmdList.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' });
  }

  function openPalette(opener) {
    if (!palette) return;
    paletteOpener = opener || document.activeElement;
    cmdIndex = 0;
    cmdInput.value = '';
    renderPalette();
    if (!palette.open) palette.showModal();
    cmdInput.focus();
  }

  function openPaletteResult(idx, targetMode) {
    const item = cmdResults[idx];
    if (!item) return;
    const useManual = targetMode ? targetMode === 'manual' : mode === 'manual';
    palette.close();
    location.hash = useManual ? item.manualHash : item.labHash;
  }

  if (palette) {
    cmdInput.oninput = () => { cmdIndex = 0; renderPalette(); };
    cmdClear.onclick = () => { cmdInput.value = ''; cmdIndex = 0; renderPalette(); cmdInput.focus(); };
    cmdClose.onclick = () => palette.close();
    palette.addEventListener('click', e => {
      if (e.target === palette) { palette.close(); return; }
      const tryBtn = e.target.closest('[data-cmd-try]');
      if (tryBtn) { cmdInput.value = tryBtn.dataset.cmdTry; cmdIndex = 0; renderPalette(); cmdInput.focus(); return; }
      const openBtn = e.target.closest('[data-cmd-open]');
      if (openBtn) { openPaletteResult(+openBtn.dataset.cmdIdx, openBtn.dataset.cmdOpen); return; }
      const row = e.target.closest('[data-cmd-idx]');
      if (row) openPaletteResult(+row.dataset.cmdIdx);
    });
    palette.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        palette.close();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (cmdResults.length) { cmdIndex = (cmdIndex + 1) % cmdResults.length; renderPalette(); }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (cmdResults.length) { cmdIndex = (cmdIndex - 1 + cmdResults.length) % cmdResults.length; renderPalette(); }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const alt = e.shiftKey ? (mode === 'manual' ? 'lab' : 'manual') : null;
        openPaletteResult(cmdIndex, alt);
      }
    });
    palette.addEventListener('close', () => {
      if (paletteOpener && typeof paletteOpener.focus === 'function') paletteOpener.focus();
    });
  }

  function stopPlayback() {
    if (playback) { clearInterval(playback); playback = null; }
    const playBtn = el('#play');
    if (playBtn) {
      playBtn.textContent = currentCycle === 7 ? 'Replay' : 'Play';
      playBtn.setAttribute('aria-pressed', 'false');
    }
  }

  function pipelineView() {
    const stageNames = [['IF', 'Fetch'], ['ID', 'Decode'], ['EX', 'Execute'], ['MEM', 'Memory'], ['WB', 'Writeback']];
    return `<div class="pipeline ${followAdd ? 'follow-add' : ''}" role="region" aria-label="Guided browser pipeline trace, cycles 5 to 7" tabindex="0">
      <div class="pipe-head">
        <span id="pipeTag" class="pipe-tag">Cycle 5 of this trace · 5–7</span>
        <span style="font-size:12px;color:var(--muted)">Guided browser trace · Load-use stall</span>
      </div>
      <div class="cycleNav" role="toolbar" aria-label="CPU clock cycle controls">
        <button type="button" id="cycPrev" aria-label="Previous CPU cycle">‹ Prev cycle</button>
        <button type="button" id="play" aria-pressed="false">Play</button>
        <button type="button" id="cycNext" aria-label="Next CPU cycle">Next cycle ›</button>
        <button type="button" id="cycReset">Reset trace</button>
        <span class="sep" aria-hidden="true"></span>
        ${C7.TRACE_DATA.map(t => `<button type="button" data-cycle="${t.cycle}" title="${t.phase}">Cycle ${t.cycle}</button>`).join('')}
        <button type="button" id="followAddBtn" aria-pressed="${followAdd}" style="margin-left:auto">Follow ADD</button>
      </div>
      <table aria-label="Pipeline snapshot for cycles 5 to 7">
        <thead><tr><th scope="col">Cycle</th>${stageNames.map(([s, f]) => `<th scope="col">${s}<small>${f}</small></th>`).join('')}</tr></thead>
        <tbody>${C7.TRACE_DATA.map((row, idx) => `<tr><th scope="row">${row.cycle}</th>${row.stages.map(v => {
          const track = v === 'ADD' ? (idx === 0 ? '① waits' : idx === 1 ? '② held' : '③ 42+42') : '';
          const display = v === 'Bubble' ? 'Bubble<small style="display:block;font-size:9px;font-weight:600">empty slot</small>' : v;
          return `<td class="${v}" ${track ? `data-track="${track}"` : ''}>${display}</td>`;
        }).join('')}</tr>`).join('')}</tbody>
      </table>
      <div class="signals"><span></span><span></span><span></span></div>
      <div class="cycleNote" role="status" aria-live="polite"></div>
      <div class="pipe-foot">
        <span>PC = program counter · Forwarded value bypasses the register file into EX.</span>
        <a href="#/guide/1">Try this in the Windows app · Load-use stall ›</a>
      </div>
    </div>`;
  }

  function setCycle(n, playing = false) {
    currentCycle = Math.min(7, Math.max(5, n));
    if (!playing || currentCycle === 7) stopPlayback();
    const index = currentCycle - 5;
    const item = C7.TRACE_DATA[index];
    const tag = el('#pipeTag');
    if (tag) tag.textContent = `Cycle ${currentCycle} of this trace · 5–7  —  ${item.tag.split('· ')[1] || item.phase}`;
    ui.querySelectorAll('.pipeline tbody tr').forEach((row, i) => row.classList.toggle('active', i === index));
    ui.querySelectorAll('.signals span').forEach((span, i) => {
      const sig = item.signals[i];
      span.classList.toggle('sig-warn', !!sig.warn);
      span.innerHTML = `${sig.label}<strong>${sig.value}</strong>`;
    });
    const note = el('.cycleNote');
    if (note) note.innerHTML = `<b>${item.phase}</b>${item.observation}<div class="cycle-q"><strong>Ask yourself:</strong> ${item.question}</div>`;
    ui.querySelectorAll('.pipeline [data-cycle]').forEach(b => {
      const on = +b.dataset.cycle === currentCycle;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    const prevB = el('#cycPrev');
    const nextB = el('#cycNext');
    if (prevB) prevB.disabled = currentCycle <= 5;
    if (nextB) nextB.disabled = currentCycle >= 7;
    try { sessionStorage.setItem('c7_last_lab_hash', buildHash('architecture', 3, { cycle: currentCycle })); } catch {}
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playback) stopPlayback();
  });

  function renderQuizQuestion() {
    const q = QUIZ[step];
    const answeredCount = quizState.current.filter(v => v !== null).length;
    const chosen = quizState.current[step];
    const isRight = chosen === q.answer;
    const feedback = chosen === null
      ? 'Select an option for immediate feedback, or skip ahead and review all answers at the end.'
      : isRight ? `Correct. ${q.explain}` : `Not quite — try again. Hint: ${q.hint}`;
    const fbClass = chosen === null ? '' : isRight ? 'ok' : 'retry';
    const unanswered = QUIZ.length - answeredCount;
    const warnHtml = quizState.reviewWarning && unanswered > 0
      ? `<div class="insight caution" role="alert"><b>${unanswered} unanswered question${unanswered > 1 ? 's' : ''}</b>
          You can return to unanswered items or open your answer recap now.
          <div class="quiz-actions" style="margin-top:8px">
            <button type="button" id="jumpUnanswered">Return to unanswered</button>
            <button type="button" id="forceReview" style="background:var(--accent);color:var(--accent-ink);border-color:var(--accent)">Review answers anyway</button>
          </div>
        </div>` : '';

    return `<div class="questions">
      <div class="quiz-meta">
        <span>Question ${step + 1} of ${QUIZ.length}</span>
        <span>${answeredCount} of ${QUIZ.length} answered</span>
      </div>
      <h2>${q.q}</h2>
      ${q.options.map((opt, i) => {
        const pressed = chosen === i;
        const corr = i === q.answer;
        return `<button type="button" class="choice-btn" data-answer="${i}" aria-pressed="${pressed}" ${pressed ? `data-correct="${corr}"` : ''}>
          <span style="font-family:var(--font-mono);color:var(--muted)">${String.fromCharCode(65 + i)}.</span> ${opt}
        </button>`;
      }).join('')}
      <div class="quiz-feedback ${fbClass}" role="status" aria-live="polite">${feedback}</div>
      <div class="quiz-actions">
        ${step < QUIZ.length - 1 ? '<button type="button" id="skipQ">Skip question ›</button>' : ''}
        <button type="button" id="goReview">Review answers</button>
      </div>
      ${warnHtml}
    </div>`;
  }

  function renderQuizReview() {
    const firstRight = QUIZ.filter((q, i) => quizState.firstAttempt[i] === q.answer).length;
    const nowRight = QUIZ.filter((q, i) => quizState.current[i] === q.answer).length;
    const skipped = quizState.current.filter(v => v === null).length;
    const missedIdx = QUIZ.map((q, i) => quizState.current[i] !== q.answer ? i : -1).filter(i => i >= 0);

    return `<div class="quiz-recap">
      <div class="lab-grid">
        <div class="stat-tile highlight"><span>First-attempt score</span><strong>${firstRight} / ${QUIZ.length}</strong></div>
        <div class="stat-tile"><span>Current correct</span><strong>${nowRight} / ${QUIZ.length}</strong></div>
        <div class="stat-tile"><span>Unanswered</span><strong>${skipped}</strong></div>
      </div>
      <div class="quiz-actions">
        ${missedIdx.length ? `<button type="button" id="retryMissed" style="background:var(--accent);color:var(--accent-ink);border-color:var(--accent)">Retry missed / skipped (${missedIdx.length})</button>` : ''}
        <button type="button" id="restartQuiz">Start quiz fresh</button>
        <a class="pdf" href="#/start/1" style="padding:7px 12px;font-size:13px">Back to lessons</a>
      </div>
      ${QUIZ.map((q, i) => {
        const cur = quizState.current[i];
        const first = quizState.firstAttempt[i];
        const cls = cur === null ? 'is-skip' : cur === q.answer ? 'is-right' : 'is-wrong';
        const status = cur === null ? 'Unanswered'
          : cur === q.answer ? (first === q.answer ? 'Correct on first try' : `Corrected (first try: ${q.options[first]})`)
          : `Incorrect (${q.options[cur]})`;
        return `<div class="recap-item ${cls}">
          <h4>Q${i + 1}. ${q.q}</h4>
          <p><strong>Status:</strong> ${status} · <strong>Expected:</strong> ${q.options[q.answer]}</p>
          <p>${q.explain}</p>
          <div class="recap-links">
            <button type="button" data-reopen-q="${i}">Reopen Q${i + 1}</button>
            <a class="btn-link" href="${q.lesson}">Review ${q.lessonName} ›</a>
          </div>
        </div>`;
      }).join('')}
    </div>`;
  }

  function updateResumeBanner(parsed) {
    const bar = el('#resumeBar');
    if (!bar) return;
    if (resumeDismissed || parsed.explicit || !progress.lastHash || progress.lastHash === '#/start/1') {
      bar.hidden = true;
      return;
    }
    const saved = parseHash(progress.lastHash);
    const chIdx = chapters.findIndex(c => c.id === saved.route);
    if (chIdx < 0) { bar.hidden = true; return; }
    bar.hidden = false;
    bar.innerHTML = `<span>Welcome back.</span>
      <a class="resume-go" href="${progress.lastHash}">Resume · ${labels[chIdx]}, step ${saved.stepNum}</a>
      <button type="button" class="resume-fresh" id="startBeginning">Start from the beginning</button>
      <button type="button" class="resume-dismiss" id="dismissResume" aria-label="Dismiss resume banner">×</button>`;
  }

  function move(offset) {
    if (mode === 'manual') return;
    if (mode === 'quiz-review') {
      if (offset < 0) goto(21, QUIZ.length - 1);
      else goto(0, 0);
      return;
    }
    if (mode === 'quiz') {
      if (step + offset < 0) return;
      if (step + offset < QUIZ.length) { goto(21, step + offset); return; }
      const unanswered = quizState.current.filter(v => v === null).length;
      if (unanswered > 0 && !quizState.reviewWarning) {
        quizState.reviewWarning = true;
        renderCourse(false);
        return;
      }
      quizState.reviewWarning = false;
      goto('quiz-review');
      return;
    }
    if (mode === 'not-found') { goto(0, 0); return; }
    if (step + offset < 0) {
      if (ix > 0) {
        const prevCh = chapters[ix - 1];
        const prevLast = ix === 1 ? 4 : prevCh.querySelectorAll('h3').length;
        goto(ix - 1, prevLast);
      }
      return;
    }
    if (step + offset < steps.length) {
      goto(ix, step + offset);
      return;
    }
    setChapterCompleted(chapters[ix].id, true);
    goto(ix >= chapters.length - 1 ? 0 : ix + 1, 0);
  }

  function bindStartControls() {
    const aIn = el('#opA');
    const bIn = el('#opB');
    const resetBtn = el('#resetOps');
    const checkBtn = el('#checkPredict');
    const predIn = el('#predictX3');
    const predMsg = el('#predictMsg');

    const updateOperands = () => {
      const nextA = parseInt(aIn.value, 10);
      const nextB = parseInt(bIn.value, 10);
      opA = Number.isFinite(nextA) ? Math.max(-999, Math.min(999, nextA)) : 12;
      opB = Number.isFinite(nextB) ? Math.max(-999, Math.min(999, nextB)) : 7;
      hideIntroResult = step < 4;
      renderCourse(false);
    };
    if (aIn) aIn.onchange = updateOperands;
    if (bIn) bIn.onchange = updateOperands;
    if (resetBtn) resetBtn.onclick = () => { opA = 12; opB = 7; hideIntroResult = false; renderCourse(false); };
    if (checkBtn && predIn && predMsg) {
      const check = () => {
        const guess = parseInt(predIn.value, 10);
        const expected = (opA + opB) | 0;
        if (!Number.isFinite(guess)) {
          predMsg.textContent = 'Enter a whole number for x3.';
          predMsg.className = 'predict-msg warn';
          return;
        }
        if (guess === expected) {
          hideIntroResult = false;
          predMsg.textContent = `Spot on! ${opA} + ${opB} = ${expected} will be written to x3.`;
          predMsg.className = 'predict-msg';
        } else {
          predMsg.textContent = `Try again — add source registers x1 (${opA}) and x2 (${opB}).`;
          predMsg.className = 'predict-msg warn';
        }
      };
      checkBtn.onclick = check;
      predIn.onkeydown = e => { if (e.key === 'Enter') check(); };
    }
  }

  function syncModeSwitcher(isManual) {
    ui.classList.toggle('mode-manual', isManual);
    el('#modeLab').setAttribute('aria-pressed', String(!isManual));
    el('#modeManual').setAttribute('aria-pressed', String(isManual));
    document.body.classList.toggle('reading', isManual);
  }

  function renderCourse(moveFocus = false) {
    stopPlayback();
    const parsed = parseHash(location.hash);

    // Unified Manual Mode (inside the exact same shell!)
    if (parsed.reading) {
      const wasManual = mode === 'manual';
      mode = 'manual';
      syncModeSwitcher(true);
      ui.classList.remove('browse');
      el('#drawer')?.setAttribute('aria-expanded', 'false');
      el('#resumeBar').hidden = true;

      const anchor = parsed.anchor || 'start';
      const secIdx = chapters.findIndex(c => c.id === anchor);
      const targetId = secIdx >= 0 ? chapters[secIdx].id : (document.getElementById(anchor)?.closest('section')?.id || 'start');
      manualChapterId = targetId;
      ix = Math.max(0, chapters.findIndex(c => c.id === targetId));
      const grpIdx = groups.findIndex(([, a, b]) => ix >= a && ix < b);
      if (grpIdx >= 0) openGroups.add(grpIdx);
      el('#navTeam').setAttribute('aria-current', targetId === 'people' ? 'page' : 'false');
      renderOutline();
      // Use instant exact jump when entering Manual from Lab so layout aligns on target immediately
      C7.scrollToManualSection(targetId, !wasManual || !moveFocus);
      const heading = chapters[ix]?.querySelector('h1')?.textContent || 'Technical manual';
      document.title = `${heading} · Manual · riscVisualizer`;
      return;
    }

    syncModeSwitcher(false);
    const focusedNodeIdx = document.activeElement?.matches?.('#course .chip .node')
      ? +document.activeElement.dataset.go : null;

    scrollTo(0, 0);
    ui.classList.remove('browse');
    el('#drawer')?.setAttribute('aria-expanded', 'false');

    if (parsed.route === 'quiz') {
      mode = parsed.stepParam === 'review' ? 'quiz-review' : 'quiz';
      ix = 21;
    } else {
      const found = chapters.findIndex(c => c.id === parsed.route);
      if (found === -1 && parsed.explicit) {
        mode = 'not-found';
        ix = -1;
      } else {
        mode = 'chapter';
        ix = Math.max(0, found);
      }
    }

    updateResumeBanner(parsed);

    if (mode === 'not-found') {
      el('#stageArea').innerHTML = `<div class="route-error stage-enter">
        <div class="stage-kicker">Route not found</div>
        <h1>We couldn’t find chapter “${parsed.route.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}”</h1>
        <p>Check the link or choose a valid destination below. Your saved progress has not been changed.</p>
        <div class="buttons" style="margin-top:16px">
          <a class="cta" href="#/start/1">Open 1.1 Introduction</a>
          <a class="pdf" href="#/architecture/3">Open Pipeline lab</a>
          <a class="pdf" href="#start">Open Full Manual</a>
        </div>
      </div>`;
      el('#lesson').innerHTML = `<h2>Need a chapter?</h2><p>Press <strong>${kbdHint}</strong> or click <strong>Search chapters</strong> in the toolbar to jump directly to any of the 21 chapters.</p>`;
      el('#goals').hidden = true;
      el('#goals').innerHTML = '';
      el('#position').innerHTML = 'Unknown route<b>Recovery</b>';
      el('#steps').innerHTML = '';
      el('#prev').disabled = true;
      el('#next').textContent = 'Go to 1.1 Introduction ›';
      ui.querySelectorAll('.tools a').forEach(a => { a.classList.remove('on'); a.setAttribute('aria-current', 'false'); });
      renderOutline();
      document.title = 'Route not found · riscVisualizer';
      return;
    }
    el('#goals').hidden = false;

    const c = mode === 'chapter' ? chapters[ix] : chapters[0];
    const cid = c.id;
    const isIntro = mode === 'chapter' && ix === 0;
    const lead = c.querySelector('.lead').innerHTML;
    const figure = c.querySelector('figure');

    if (isIntro) {
      steps = getStartSteps(opA, opB);
    } else if (mode === 'quiz' || mode === 'quiz-review') {
      steps = QUIZ.map((item, i) => [`Question ${i + 1}`, item.q, item.explain, 'Why it matters']);
    } else {
      const meta = LABS.CHAPTER_META[cid] || {};
      steps = [
        ['Overview', lead, figure?.querySelector('figcaption')?.innerText || '', meta.calloutLabel || 'Why it matters'],
        ...[...c.querySelectorAll('h3')].map(h => {
          let s = '', n = h.nextSibling;
          while (n && !(n.matches?.('h3,footer,.toc,.buttons,.trace,table,.chapter-pager,.section-bar'))) {
            s += n.outerHTML || n.textContent;
            n = n.nextSibling;
          }
          return [h.textContent, s, '', meta.calloutLabel || 'Check your result'];
        })
      ];
    }

    step = mode === 'quiz-review' ? QUIZ.length - 1 : Math.min(steps.length - 1, Math.max(0, parsed.stepNum - 1));
    const isPipeLab = mode === 'chapter' && cid === 'architecture' && step === 2;
    if (mode === 'chapter') {
      manualChapterId = cid;
      markStepVisited(cid, step);
      const grpIdx = groups.findIndex(([, a, b]) => ix >= a && ix < b);
      if (grpIdx >= 0) openGroups.add(grpIdx);
    }

    // Save exact return hash for seamless Lab ↔ Manual switching
    const canonicalHash = mode === 'quiz-review' ? '#/quiz/review'
      : mode === 'quiz' ? `#/quiz/${step + 1}`
      : buildHash(cid, step + 1, isPipeLab ? { cycle: parsed.query.cycle || currentCycle }
        : cid === 'clocks' && parsed.query.w !== undefined ? { w: parsed.query.w, p: parsed.query.p ?? 2 } : {});
    try { sessionStorage.setItem('c7_last_lab_hash', canonicalHash); } catch {}
    if (mode === 'chapter') {
      progress.lastHash = canonicalHash;
      saveProgress();
    }

    el('#navTeam').setAttribute('aria-current', mode === 'chapter' && cid === 'people' ? 'page' : 'false');

    let [stepTitle, stepCopy, stepInsight, calloutTitle] = steps[step];
    if (isPipeLab) {
      stepTitle = 'Read the load-use trace';
      stepCopy = 'Each row shows one clock cycle. Follow <code>ADD</code> across Decode and Execute, and inspect why a bubble appears at cycle 6.<p><b>IF</b> Fetch · <b>ID</b> Decode · <b>EX</b> Execute · <b>MEM</b> Memory · <b>WB</b> Writeback</p>';
      stepInsight = 'Use the CPU cycle controls directly above the table. Arrow keys step cycles while the trace has focus.';
      calloutTitle = 'Why it matters';
    }

    const heading = isPipeLab ? 'Why does ADD wait for a load?'
      : mode === 'quiz-review' ? 'Quiz answer review'
      : mode === 'quiz' ? 'Check your understanding'
      : isIntro ? `How does ADD produce ${(opA + opB) | 0}?`
      : c.querySelector('h1').textContent;

    const kicker = isIntro ? 'Interactive RISC-V lab · Chapter 1.1'
      : isPipeLab ? 'Interactive Pipeline lab · Chapter 2.1'
      : mode === 'quiz' || mode === 'quiz-review' ? 'Knowledge check · 5 questions'
      : c.querySelector('.kicker')?.textContent || '';

    const subtitle = isIntro
      ? 'Explore the C7 processor in your browser. The Windows app includes ten offline lessons.'
      : isPipeLab
      ? 'LW loads 42 into x3. The next instruction, ADD x4, x3, x2, needs that value immediately.'
      : mode === 'quiz-review'
      ? 'Review your first-attempt results, explanations, and links back to each lesson.'
      : mode === 'quiz'
      ? 'Test your intuition on RV32I execution, load-use stalls, and instruction scheduling.'
      : step ? '' : 'Explore the interactive control below, then check the expected values.';

    let mediaHtml = '';
    if (isIntro) {
      mediaHtml = window.processor(step, opA, opB, hideIntroResult);
    } else if (mode === 'quiz') {
      mediaHtml = renderQuizQuestion();
    } else if (mode === 'quiz-review') {
      mediaHtml = renderQuizReview();
    } else if (isPipeLab) {
      mediaHtml = pipelineView();
    } else if (cid === 'results' || cid === 'people') {
      mediaHtml = '';
    } else if (figure) {
      mediaHtml = figure.outerHTML;
    }

    el('#stageArea').innerHTML = `<div class="stage-enter">
      <div class="stage-top">
        <div>
          <div class="stage-kicker">${kicker}</div>
          <h1 id="stageHeading" tabindex="-1">${heading}</h1>
          ${subtitle ? `<div class="desc">${subtitle}</div>` : ''}
        </div>
        <div class="stage-actions">
          <button type="button" id="copyLessonLink">Copy link</button>
          ${mode === 'chapter' ? `<a class="btn-link" href="#${cid}">Open in manual</a>` : ''}
        </div>
      </div>
      <div class="art" id="artBox">${mediaHtml}</div>
    </div>`;

    if (mode === 'chapter' && !isIntro && !isPipeLab) {
      LABS.renderChapterWidget(cid, step, el('#artBox'), {
        query: parsed.query,
        onClockChange: (w, p) => {
          clockState = { w, p };
          try { sessionStorage.setItem('c7_last_lab_hash', buildHash('clocks', step + 1, clockState)); } catch {}
        }
      });
    }

    const meta = LABS.CHAPTER_META[cid];
    const done = mode === 'chapter' && isChapterCompleted(cid);
    const actionBlock = mode === 'chapter' && meta
      ? `<div class="action-box"><span class="box-label">Try &amp; verify</span><div>${meta.prompt}</div><div style="margin-top:4px;color:var(--mint)"><strong>Expected:</strong> ${meta.check}</div></div>`
      : '';

    el('#lesson').innerHTML = `<div class="count">
        <span>${mode === 'quiz-review' ? 'Summary' : `Step ${step + 1} of ${steps.length}`}</span>
        <span class="badge">${mode.startsWith('quiz') ? 'Practice' : isIntro ? 'Concept' : isPipeLab ? 'Cycle trace' : 'Guided lab'}</span>
      </div>
      <h2>${mode === 'quiz-review' ? 'Targeted review' : stepTitle}</h2>
      ${actionBlock}
      ${mode === 'quiz' ? '<p>Select an answer to see immediate feedback. You can skip items and review all answers at the end.</p>'
        : mode === 'quiz-review' ? '<p>Reopen any question from the recap or jump straight to the matching chapter to revisit the hardware signal.</p>'
        : stepCopy}
      ${stepInsight && !mode.startsWith('quiz') ? `<div class="insight ${calloutTitle === 'Common mistake' ? 'caution' : ''}"><b>${calloutTitle || 'Why it matters'}</b>${stepInsight}</div>` : ''}
      ${mode === 'chapter' ? `<div class="lesson-foot">
        <a href="#${cid}">Open in manual</a>
        <button type="button" id="toggleDone" class="complete-toggle" aria-pressed="${done}">${done ? '✓ Chapter completed' : 'Mark chapter complete'}</button>
      </div>` : ''}`;

    el('#goals').innerHTML = mode === 'quiz-review'
      ? `<div class="count">Quiz questions <span>${QUIZ.length}/${QUIZ.length}</span></div>` +
        QUIZ.map((q, i) => `<button type="button" data-reopen-q="${i}">${quizState.current[i] === q.answer ? '✓' : quizState.current[i] === null ? '○' : '!'} &nbsp; Q${i + 1} · ${q.options[q.answer]}</button>`).join('')
      : `<div class="count"><span>Lesson steps</span><span>${step + 1}/${steps.length}</span></div>` +
        steps.map(([t], i) => {
          const isCur = i === step;
          const visited = mode === 'quiz' ? quizState.current[i] !== null : isStepVisited(cid, i);
          const mark = isCur ? '◉' : visited ? '◐' : '○';
          const cls = isCur ? 'current' : visited ? 'visited' : '';
          return `<button type="button" data-go="${i}" class="${cls}" aria-current="${isCur ? 'step' : 'false'}"><span style="font-family:var(--font-mono)">${mark}</span> ${t}</button>`;
        }).join('');

    el('#position').innerHTML = (mode.startsWith('quiz') ? 'Knowledge check' : `Chapter ${ix + 1} of 21`) +
      `<b>${mode.startsWith('quiz') ? '5-question quiz' : labels[ix]}</b>`;
    el('#steps').innerHTML = mode === 'quiz-review' ? ''
      : steps.map(([t], i) => `<button type="button" data-go="${i}" title="${t}" class="${i === step ? 'on' : ''}" aria-label="Step ${i + 1}: ${t}">${i + 1}<span> &nbsp;${t}</span></button>`).join('');

    const prevBtn = el('#prev');
    const nextBtn = el('#next');
    prevBtn.disabled = (mode === 'chapter' && ix === 0 && step === 0) || (mode === 'quiz' && step === 0);
    prevBtn.textContent = isPipeLab ? '‹ Previous lesson step' : '‹ Back';

    if (mode === 'quiz-review') {
      nextBtn.textContent = 'Back to Introduction ›';
      nextBtn.setAttribute('aria-label', 'Return to 1.1 Introduction');
    } else if (mode === 'quiz') {
      const label = step < QUIZ.length - 1 ? 'Next question ›' : 'Review answers ›';
      nextBtn.textContent = label;
      nextBtn.setAttribute('aria-label', label);
    } else if (step < steps.length - 1) {
      const nextStepName = steps[step + 1][0];
      const short = window.innerWidth < 720 ? 'Next ›' : `Next step · ${nextStepName.slice(0, 22)} ›`;
      nextBtn.textContent = short;
      nextBtn.setAttribute('aria-label', `Next step: ${nextStepName}`);
    } else if (ix < chapters.length - 1) {
      const nextChName = labels[ix + 1];
      const short = window.innerWidth < 720 ? 'Next chapter ›' : `Next chapter · ${nextChName} ›`;
      nextBtn.textContent = short;
      nextBtn.setAttribute('aria-label', `Next chapter: ${nextChName}`);
    } else {
      nextBtn.textContent = 'Take the quiz ›';
      nextBtn.setAttribute('aria-label', 'Go to the 5-question quiz');
    }

    ui.querySelectorAll('.tools a.lab-only').forEach((a, i) => {
      const active = i === (mode.startsWith('quiz') ? 2 : isPipeLab ? 1 : (mode === 'chapter' && ix >= 15 && ix <= 18) ? 3 : 0);
      a.classList.toggle('on', active);
      a.setAttribute('aria-current', active ? 'page' : 'false');
    });

    if (isIntro) bindStartControls();
    if (isPipeLab) setCycle(parsed.query.cycle || 5);
    C7.enhanceCodeBlocks(el('#lesson'));
    C7.enhanceCodeBlocks(el('#artBox'));
    renderOutline();

    el('#stageArea').scrollTop = 0;
    el('#lesson').scrollTop = 0;
    document.title = `${heading} · riscVisualizer`;

    if (focusedNodeIdx !== null && isIntro) {
      el(`.chip .node[data-go="${focusedNodeIdx}"]`)?.focus();
    } else if (moveFocus) {
      el('#stageHeading')?.focus({ preventScroll: true });
    }
  }

  // Event delegation across the unified workspace
  ui.onclick = e => {
    const a = e.target.closest('button, a, .node');
    if (!a) return;

    if (a.id === 'modeLab') { switchToLab(); return; }
    if (a.id === 'modeManual') { switchToManual(); return; }
    if (a.id === 'openPalette') { openPalette(a); return; }
    if (a.id === 'manualFocusBtn') {
      manualFocusChapter = !manualFocusChapter;
      ui.classList.toggle('manual-focus-chapter', manualFocusChapter);
      a.setAttribute('aria-pressed', String(manualFocusChapter));
      a.textContent = manualFocusChapter ? 'All 21 chapters' : 'Focus chapter';
      C7.scrollToManualSection(manualChapterId, true);
      return;
    }

    if (a.matches('.zoom')) {
      e.preventDefault();
      C7.openLightbox(a.href, a.querySelector('img')?.alt || a.textContent, a);
      return;
    }
    if (a.matches('[data-go]')) {
      goto(mode === 'quiz' ? 21 : ix, +a.dataset.go);
      return;
    }
    if (a.matches('[data-cycle]')) { setCycle(+a.dataset.cycle); return; }
    if (a.id === 'cycPrev') { setCycle(currentCycle - 1); return; }
    if (a.id === 'cycNext') { setCycle(currentCycle + 1); return; }
    if (a.id === 'cycReset') { stopPlayback(); setCycle(5); return; }
    if (a.id === 'followAddBtn') {
      followAdd = !followAdd;
      a.setAttribute('aria-pressed', String(followAdd));
      el('.pipeline')?.classList.toggle('follow-add', followAdd);
      return;
    }
    if (a.id === 'play') {
      if (playback) { stopPlayback(); return; }
      if (currentCycle === 7) setCycle(5);
      a.textContent = 'Pause';
      a.setAttribute('aria-pressed', 'true');
      playback = setInterval(() => setCycle(currentCycle + 1, true), 2200);
      return;
    }
    if (a.matches('[data-answer]')) {
      const choice = +a.dataset.answer;
      if (quizState.firstAttempt[step] === null) quizState.firstAttempt[step] = choice;
      quizState.current[step] = choice;
      quizState.reviewWarning = false;
      renderCourse(false);
      return;
    }
    if (a.id === 'skipQ') { goto(21, Math.min(QUIZ.length - 1, step + 1)); return; }
    if (a.id === 'goReview') {
      const unanswered = quizState.current.filter(v => v === null).length;
      if (unanswered > 0 && !quizState.reviewWarning) {
        quizState.reviewWarning = true;
        renderCourse(false);
      } else {
        quizState.reviewWarning = false;
        goto('quiz-review');
      }
      return;
    }
    if (a.id === 'forceReview') { quizState.reviewWarning = false; goto('quiz-review'); return; }
    if (a.id === 'jumpUnanswered') {
      quizState.reviewWarning = false;
      const firstSkip = quizState.current.findIndex(v => v === null);
      goto(21, firstSkip >= 0 ? firstSkip : 0);
      return;
    }
    if (a.matches('[data-reopen-q]')) { goto(21, +a.dataset.reopenQ); return; }
    if (a.id === 'retryMissed') {
      const idx = QUIZ.findIndex((q, i) => quizState.current[i] !== q.answer);
      goto(21, idx >= 0 ? idx : 0);
      return;
    }
    if (a.id === 'restartQuiz') {
      quizState.firstAttempt.fill(null);
      quizState.current.fill(null);
      quizState.reviewWarning = false;
      goto(21, 0);
      return;
    }
    if (a.id === 'toggleDone') {
      const cid = chapters[ix]?.id;
      if (cid) {
        setChapterCompleted(cid, !isChapterCompleted(cid));
        renderCourse(false);
      }
      return;
    }
    if (a.id === 'copyLessonLink') {
      const cid = chapters[ix]?.id;
      const isPipeLab = mode === 'chapter' && cid === 'architecture' && step === 2;
      const hash = mode === 'quiz-review' ? '#/quiz/review'
        : mode === 'quiz' ? `#/quiz/${step + 1}`
        : buildHash(cid, step + 1, isPipeLab ? { cycle: currentCycle } : cid === 'clocks' ? clockState : {});
      C7.copyText(location.href.split('#')[0] + hash, a, 'Link copied');
      return;
    }
    if (a.id === 'next') {
      if (mode === 'chapter' && ix === chapters.length - 1 && step === steps.length - 1) {
        setChapterCompleted(chapters[ix].id, true);
        goto(21, 0);
      } else {
        move(1);
      }
      return;
    }
    if (a.id === 'prev') { move(-1); return; }
    if (a.id === 'drawer') {
      const open = ui.classList.toggle('browse');
      a.setAttribute('aria-expanded', String(open));
      if (open) search.focus();
      return;
    }
    if (a.id === 'focusBtn') {
      const focused = ui.classList.toggle('focus-mode');
      a.setAttribute('aria-pressed', String(focused));
      a.textContent = focused ? 'Show contents' : 'Focus';
      return;
    }
    if (a.id === 'theme') { C7.toggleTheme(); return; }
    if (a.id === 'courseClear' || a.id === 'showAllCh') {
      search.value = '';
      renderOutline();
      search.focus();
      return;
    }
    if (a.matches('[data-try]')) {
      search.value = a.dataset.try;
      renderOutline();
      search.focus();
      return;
    }
    if (a.id === 'resetProg') {
      if (confirm('Reset all visited steps and completed chapters in this browser?')) {
        progress = defaultProgress();
        saveProgress();
        renderCourse(false);
      }
      return;
    }
    if (a.id === 'startBeginning') {
      resumeDismissed = true;
      el('#resumeBar').hidden = true;
      goto(0, 0);
      return;
    }
    if (a.id === 'dismissResume') {
      resumeDismissed = true;
      el('#resumeBar').hidden = true;
      return;
    }
    if (a.closest('#tree') && a.matches('a')) {
      ui.classList.remove('browse');
      el('#drawer')?.setAttribute('aria-expanded', 'false');
    }
  };

  search.oninput = renderOutline;
  search.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const first = treeEl.querySelector('a');
      if (first) { e.preventDefault(); first.click(); }
    } else if (e.key === 'Escape') {
      if (search.value) { search.value = ''; renderOutline(); }
      else {
        ui.classList.remove('browse');
        el('#drawer')?.setAttribute('aria-expanded', 'false');
        search.blur();
      }
    }
  });

  document.addEventListener('keydown', e => {
    const dlg = document.getElementById('lightbox');
    if ((dlg && dlg.open) || (palette && palette.open)) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openPalette(el('#openPalette'));
      return;
    }
    if (e.key === 'Escape' && ui.classList.contains('browse')) {
      ui.classList.remove('browse');
      el('#drawer')?.setAttribute('aria-expanded', 'false');
      el('#drawer')?.focus();
      return;
    }
    if (mode === 'manual') return;
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
    if (['Enter', ' '].includes(e.key) && e.target.matches('.node')) {
      e.preventDefault();
      goto(ix, +e.target.dataset.go);
      return;
    }
    if (e.target.closest('.pipeline') && ['ArrowRight', 'ArrowLeft'].includes(e.key)) {
      e.preventDefault();
      setCycle(currentCycle + (e.key === 'ArrowRight' ? 1 : -1));
      el('.pipeline [data-cycle].on')?.focus();
      return;
    }
    const isPipeLab = mode === 'chapter' && chapters[ix]?.id === 'architecture' && step === 2;
    if (!isPipeLab && e.key === 'ArrowRight') move(1);
    if (!isPipeLab && e.key === 'ArrowLeft') move(-1);
  });

  addEventListener('hashchange', () => renderCourse(true));
  renderCourse(false);
})();
