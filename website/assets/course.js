/* riscVisualizer Full Manual shell: grouped sidebar, Ctrl+K search, Focus chapter, and Team cards */
(() => {
  const C7 = window.C7;
  const PROJECT = 'https://github.com/abdulrahman-111/riscVisualizer';
  const EXE_URL = `${PROJECT}/releases/download/v1.0.1/riscVisualizer.exe`;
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

  // Interactive clickable Team cards inside #people
  const TEAM_MEMBERS = [
    {
      id: 'ag',
      initials: 'AG',
      name: 'Abdelrahman Gomaa',
      alias: 'AG',
      username: 'abdulrahman-111',
      github: 'https://github.com/abdulrahman-111',
      badge: 'Special thanks',
      focus: 'Pipeline, Integration & Benchmarks',
      summary: 'Led the 5-stage pipeline, system integration, and benchmark study.',
      contributions: [
        'Branch-equality logic & original processor integration',
        'Five-stage Logisim pipeline & pipelined Verilog RTL',
        'Original Pipeline Lab & UART demo',
        'Matched RTL benchmarks & ECP5-25K timing analysis'
      ],
      links: [['Pipelined circuit', '#pipeline'], ['Measured results', '#results'], ['Scheduling', '#bench']]
    },
    {
      id: 'z7',
      initials: 'Z7',
      name: 'Ziad Ahmed',
      alias: 'Z7',
      username: 'Ziad-7',
      github: 'https://github.com/Ziad-7',
      badge: 'Special thanks',
      focus: 'Single-Cycle CPU & Guided Visualizer',
      summary: 'Built the interactive riscVisualizer desktop app and expanded single-cycle CPU.',
      contributions: [
        'Register file, data memory & extended Z7 single-cycle CPU',
        'Single-cycle Verilog RTL design & verification',
        'Guided riscVisualizer app & 512-cycle pipeline history',
        'Interactive GPIO board controls & audio feedback'
      ],
      links: [['Single-cycle circuit', '#single'], ['Controls & history', '#controls'], ['Memory operations', '#memory']]
    },
    {
      id: 'seif',
      initials: 'SH',
      name: 'Seif Haytham',
      alias: '',
      username: 'SEIF-HAYTHAM',
      github: 'https://github.com/SEIF-HAYTHAM',
      badge: '',
      focus: 'ALU & MiniOS Kernel Services',
      summary: 'Designed the arithmetic core and MiniOS kernel synchronization.',
      contributions: [
        '32-bit Arithmetic Logic Unit (ALU)',
        'RV32I ALU operation decoder',
        'MiniOS kernel services & task synchronization',
        'Forwarding & execution datapath testing'
      ],
      links: [['Single-cycle RTL', '#rtl'], ['Forwarding', '#forward'], ['MiniOS boot', '#kernel']]
    },
    {
      id: 'essmat',
      initials: 'AE',
      name: 'Abdelrahman Essmat',
      alias: '',
      username: 'abdelrahmanessmat10',
      github: 'https://github.com/abdelrahmanessmat10',
      badge: '',
      focus: 'Fetch Path, Timer & Interrupts',
      summary: 'Built instruction fetch hardware and preemptive timer traps.',
      contributions: [
        'Program Counter (PC) & redirect logic',
        'Instruction memory & datapath multiplexers',
        '64-bit CLINT machine timer (mtime / mtimecmp)',
        'Machine-mode timer interrupts & trap handling'
      ],
      links: [['Timer interrupts', '#timer'], ['System architecture', '#soc'], ['Pipelined circuit', '#pipeline']]
    },
    {
      id: 'allam',
      initials: 'MA',
      name: 'Mohamed Allam',
      alias: '',
      username: 'mohammedwagih2004-creator',
      github: 'https://github.com/mohammedwagih2004-creator',
      badge: '',
      focus: 'Control Unit, ImmGen & UART',
      summary: 'Built decode control hardware and the MiniOS serial console.',
      contributions: [
        'RV32I Immediate Generator (I/S/B/U/J formats)',
        'Main control unit signal decoding',
        'MiniOS virtual UART driver & interactive console',
        'End-to-end simulator test coverage'
      ],
      links: [['GPIO & UART', '#io'], ['Memory operations', '#memory'], ['Troubleshooting', '#support']]
    }
  ];

  function avatarHtml(m) {
    return `<span class="member-avatar" aria-hidden="true">${m.initials}<img src="https://github.com/${m.username}.png?size=128" alt="" loading="lazy" decoding="async" onerror="this.remove()"></span>`;
  }

  function renderTeamCards(container) {
    if (!container) return;
    let selectedId = 'ag';
    const shell = document.createElement('div');
    shell.className = 'team-shell';
    shell.innerHTML = `
      <div class="team-banner">
        <h3>Made by the C7 Team</h3>
        <span class="team-thanks-pill">Special thanks to <a href="https://github.com/abdulrahman-111" target="_blank" rel="noopener">AG</a> &amp; <a href="https://github.com/Ziad-7" target="_blank" rel="noopener">Z7</a> · Click any card for details</span>
      </div>
      <div class="team-cards" role="tablist" aria-label="C7 Team members"></div>
      <div class="member-spotlight" role="tabpanel" aria-live="polite"></div>`;

    const cardsWrap = shell.querySelector('.team-cards');
    const spotWrap = shell.querySelector('.member-spotlight');

    function draw() {
      const active = TEAM_MEMBERS.find(m => m.id === selectedId) || TEAM_MEMBERS[0];
      cardsWrap.innerHTML = TEAM_MEMBERS.map(m => {
        const sel = m.id === active.id;
        return `<button type="button" class="member-card ${sel ? 'is-selected' : ''} ${m.badge ? 'is-featured' : ''}" role="tab" aria-selected="${sel}" data-member="${m.id}">
          <div class="member-card-top">
            ${avatarHtml(m)}
            <div class="member-id">
              <span class="member-name">${m.name}${m.alias ? ` · ${m.alias}` : ''}</span>
              <span class="member-handle">@${m.username}</span>
            </div>
          </div>
          ${m.badge ? `<span class="member-tag">${m.badge}</span>` : ''}
          <div class="member-focus">${m.focus}</div>
          <span class="member-cta">${sel ? 'Showing contribution ●' : 'View contribution ▸'}</span>
        </button>`;
      }).join('');

      spotWrap.style.animation = 'none';
      void spotWrap.offsetWidth;
      spotWrap.style.animation = '';

      spotWrap.innerHTML = `
        <div class="spotlight-head">
          <div class="spotlight-who">
            ${avatarHtml(active)}
            <div>
              <h4>${active.name}${active.alias ? ` (${active.alias})` : ''}</h4>
              <p>${active.summary}</p>
            </div>
          </div>
          <a class="gh-handle" href="${active.github}" target="_blank" rel="noopener">GitHub · @${active.username} ↗</a>
        </div>
        <ul class="contrib-list">${active.contributions.map(c => `<li>${c}</li>`).join('')}</ul>
        <div class="spotlight-links">
          <a class="gh-primary" href="${active.github}" target="_blank" rel="noopener">Open GitHub profile ↗</a>
          ${active.links.map(([label, href]) => `<a href="${href}">Read ${label} ›</a>`).join('')}
        </div>`;
    }

    cardsWrap.onclick = e => {
      const btn = e.target.closest('[data-member]');
      if (!btn) return;
      selectedId = btn.dataset.member;
      draw();
      cardsWrap.querySelector(`[data-member="${selectedId}"]`)?.focus();
    };
    cardsWrap.addEventListener('keydown', e => {
      if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
      e.preventDefault();
      const idx = TEAM_MEMBERS.findIndex(m => m.id === selectedId);
      const next = (idx + (e.key === 'ArrowRight' ? 1 : -1) + TEAM_MEMBERS.length) % TEAM_MEMBERS.length;
      selectedId = TEAM_MEMBERS[next].id;
      draw();
      cardsWrap.querySelector(`[data-member="${selectedId}"]`)?.focus();
    });

    draw();
    container.innerHTML = '';
    container.append(shell);
  }

  let activeIx = 0;
  let activeId = 'start';
  let openGroups = new Set([0]);
  let treeScrollTop = 0;
  let focusChapter = false;

  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || '');
  const kbdHint = isMac ? '⌘K' : 'Ctrl K';

  // Mount clean Full-Manual-only shell
  document.body.classList.add('js-unified', 'reading');
  const ui = document.createElement('div');
  ui.id = 'course';
  ui.className = document.documentElement.classList.contains('light') ? 'mode-manual' : 'night mode-manual';
  ui.innerHTML = `
    <div class="mast" role="banner">
      <button id="drawer" type="button" aria-label="Toggle chapter menu" aria-expanded="false">☰</button>
      <a class="logo" href="#start" aria-label="riscVisualizer manual home"><img src="assets/c7.svg" alt=""><span>riscVisualizer</span></a>
      <nav class="topLinks" aria-label="Primary">
        <a id="navManual" href="#start" aria-current="page">Manual</a>
        <a id="navGuide" href="#guide">Quick start</a>
        <a id="navBench" href="#results">Benchmarks</a>
        <a id="navTeam" href="#people">Team</a>
        <a id="navPdf" href="${PDF_URL}">PDF (24 pp.)</a>
      </nav>
      <a class="starLink" href="${PROJECT}" aria-label="Star riscVisualizer on GitHub">☆ Star on GitHub</a>
      <a class="download" href="${EXE_URL}" aria-label="Download riscVisualizer for Windows x64">↓ <span class="dl-full">Download for Windows · x64</span><span class="dl-short">Windows</span></a>
    </div>
    <div class="tools" role="navigation" aria-label="Manual controls">
      <button type="button" id="manualFocusBtn" class="tool-btn" aria-pressed="false" title="Show only the active chapter or scroll all 21 chapters">Focus chapter</button>
      <a href="#guide">Quick start</a>
      <a href="#architecture">Pipeline</a>
      <a href="#results">Benchmarks</a>
      <a href="#people">Team</a>
      <button type="button" id="openPalette" class="palette-trigger" aria-label="Open command search">
        <span>⌕ Search chapters…</span>
        <kbd>${kbdHint}</kbd>
      </button>
      <button id="focusBtn" type="button" class="tool-btn focus-btn" aria-pressed="false" title="Hide sidebar to focus on reading">Focus</button>
      <button id="theme" type="button" class="tool-btn" aria-label="Switch theme">☀</button>
    </div>
    <div class="work">
      <aside class="outline" aria-label="Manual chapters">
        <div class="count">Manual <span>21 chapters</span></div>
        <div class="side-filter">
          <input id="courseSearch" type="search" placeholder="Filter chapters…" aria-label="Filter chapter list">
          <button id="courseClear" type="button" class="clear-btn" aria-label="Clear sidebar filter" hidden>×</button>
        </div>
        <div class="mobileLinks">
          <a href="#guide">Quick start</a>
          <a href="#results">Benchmarks</a>
          <a href="${PDF_URL}">PDF (24 pp.)</a>
          <a href="#people">Team</a>
          <a href="${PROJECT}">☆ Star</a>
        </div>
        <div id="tree" tabindex="-1"></div>
        <div class="progress-box">
          <div class="credit-foot" style="border:0;padding:0">Made by <a href="#people">C7 Team</a> · Thanks to <a href="https://github.com/abdulrahman-111" target="_blank" rel="noopener">AG</a> &amp; <a href="https://github.com/Ziad-7" target="_blank" rel="noopener">Z7</a></div>
        </div>
      </aside>
      <div class="workspace-host">
        <div class="manual-host" id="manualHost" aria-label="Full technical manual">
          <div class="read-progress" aria-hidden="true"><div class="read-progress-fill" id="readProgressFill"></div></div>
          <div class="manual-pane" id="manualPane" tabindex="-1"></div>
          <aside class="manual-toc" id="manualToc" aria-label="On this page"></aside>
          <button type="button" class="back-to-top" id="backToTop" hidden>↑ Top</button>
        </div>
      </div>
    </div>`;
  document.body.prepend(ui);

  const manualPane = ui.querySelector('#manualPane');
  if (mainEl && manualPane) manualPane.appendChild(mainEl);

  renderTeamCards(document.getElementById('manualTeamHost'));

  const el = sel => ui.querySelector(sel);
  const search = el('#courseSearch');
  const clearSearchBtn = el('#courseClear');
  const treeEl = el('#tree');

  C7.applyTheme(C7.store.get('c7theme', 'night') === 'light' ? 'light' : 'night');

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

  function syncTopNav(secId) {
    el('#navManual').setAttribute('aria-current', !['guide', 'results', 'bench', 'clocks', 'methods', 'people'].includes(secId) ? 'page' : 'false');
    el('#navGuide').setAttribute('aria-current', secId === 'guide' ? 'page' : 'false');
    el('#navBench').setAttribute('aria-current', ['methods', 'results', 'bench', 'clocks'].includes(secId) ? 'page' : 'false');
    el('#navTeam').setAttribute('aria-current', secId === 'people' ? 'page' : 'false');
  }

  function renderOutline() {
    treeScrollTop = treeEl.scrollTop;
    const rawTerm = search.value.trim();
    clearSearchBtn.hidden = !rawTerm;
    const terms = C7.expandTerms(rawTerm);

    const html = groups.map(([title, a, b], j) => {
      const ids = labels.map((_, i) => i).slice(a, b).filter(i => {
        if (!terms.length) return true;
        const hay = (labels[i] + ' ' + chapters[i].textContent).toLowerCase();
        return terms.some(t => hay.includes(t));
      });
      if (!ids.length) return '';
      const isOpen = !!rawTerm || openGroups.has(j) || ids.includes(activeIx);
      return `<details data-grp="${j}" ${isOpen ? 'open' : ''}>
        <summary><span>0${j + 1}. ${title}</span><span class="grp-count">${b - a}</span></summary>
        ${ids.map(i => {
          const cid = chapters[i].id;
          const isCur = i === activeIx;
          const excerpt = rawTerm ? findExcerpt(chapters[i].textContent, terms) : '';
          return `<a class="${isCur ? 'selected' : ''}" href="#${cid}" aria-current="${isCur ? 'location' : 'false'}">
            <span class="ch-status" aria-hidden="true">${isCur ? '◉' : '○'}</span>${labels[i]}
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

    treeEl.scrollTop = treeScrollTop;
    const activeLink = treeEl.querySelector('a.selected');
    if (activeLink && !rawTerm) activeLink.scrollIntoView({ block: 'nearest' });
  }

  C7.initManualShell(
    manualPane,
    el('#manualToc'),
    el('#readProgressFill'),
    el('#backToTop'),
    secId => {
      activeId = secId;
      const idx = chapters.findIndex(c => c.id === secId);
      if (idx >= 0) {
        activeIx = idx;
        const grpIdx = groups.findIndex(([, a, b]) => idx >= a && idx < b);
        if (grpIdx >= 0) openGroups.add(grpIdx);
        syncTopNav(secId);
        renderOutline();
      }
    }
  );

  // Command Palette (Ctrl K / ⌘ K)
  const palette = document.getElementById('cmdPalette');
  const cmdInput = document.getElementById('cmdInput');
  const cmdList = document.getElementById('cmdList');
  const cmdClear = document.getElementById('cmdClear');
  const cmdClose = document.getElementById('cmdClose');
  let cmdIndex = 0;
  let cmdResults = [];
  let paletteOpener = null;

  function renderPalette() {
    const raw = cmdInput.value.trim();
    cmdClear.hidden = !raw;
    const terms = C7.expandTerms(raw);
    const items = chapters.map((sec, i) => {
      const grp = groups.find(([, a, b]) => i >= a && i < b)?.[0] || '';
      return { id: sec.id, title: labels[i], group: grp, text: labels[i] + ' ' + sec.textContent };
    });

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

    cmdList.innerHTML = cmdResults.map((it, i) => {
      const snippet = raw ? findExcerpt(it.text, terms) : '';
      return `<div class="cmd-item ${i === cmdIndex ? 'is-active' : ''}" role="option" aria-selected="${i === cmdIndex}" data-cmd-idx="${i}">
        <div class="cmd-info">
          <div class="cmd-title">${it.title}<span class="cmd-group">${it.group}</span></div>
          ${snippet ? `<div class="cmd-snippet">${snippet}</div>` : ''}
        </div>
        <div class="cmd-btns">
          <button type="button" class="cmd-primary" data-cmd-idx="${i}">Jump ›</button>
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

  function openPaletteResult(idx) {
    const item = cmdResults[idx];
    if (!item) return;
    palette.close();
    location.hash = `#${item.id}`;
  }

  if (palette) {
    cmdInput.oninput = () => { cmdIndex = 0; renderPalette(); };
    cmdClear.onclick = () => { cmdInput.value = ''; cmdIndex = 0; renderPalette(); cmdInput.focus(); };
    cmdClose.onclick = () => palette.close();
    palette.addEventListener('click', e => {
      if (e.target === palette) { palette.close(); return; }
      const tryBtn = e.target.closest('[data-cmd-try]');
      if (tryBtn) { cmdInput.value = tryBtn.dataset.cmdTry; cmdIndex = 0; renderPalette(); cmdInput.focus(); return; }
      const row = e.target.closest('[data-cmd-idx]');
      if (row) openPaletteResult(+row.dataset.cmdIdx);
    });
    palette.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); palette.close(); return; }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (cmdResults.length) { cmdIndex = (cmdIndex + 1) % cmdResults.length; renderPalette(); }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (cmdResults.length) { cmdIndex = (cmdIndex - 1 + cmdResults.length) % cmdResults.length; renderPalette(); }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        openPaletteResult(cmdIndex);
      }
    });
    palette.addEventListener('close', () => {
      if (paletteOpener && typeof paletteOpener.focus === 'function') paletteOpener.focus();
    });
  }

  // Normalize any legacy #/<chapter>/<step> bookmark cleanly to #<chapter>
  function resolveHash(h = location.hash) {
    if (!h || h === '#') return 'start';
    if (h.startsWith('#/')) {
      const route = h.slice(2).split(/[/?]/)[0] || 'start';
      return chapters.some(c => c.id === route) ? route : 'start';
    }
    const anchor = h.slice(1);
    if (chapters.some(c => c.id === anchor)) return anchor;
    const parentSec = document.getElementById(anchor)?.closest('section');
    return parentSec ? parentSec.id : 'start';
  }

  function navigate(instant = false) {
    const targetId = resolveHash(location.hash);
    activeId = targetId;
    activeIx = Math.max(0, chapters.findIndex(c => c.id === targetId));
    const grpIdx = groups.findIndex(([, a, b]) => activeIx >= a && activeIx < b);
    if (grpIdx >= 0) openGroups.add(grpIdx);
    ui.classList.remove('browse');
    el('#drawer')?.setAttribute('aria-expanded', 'false');
    syncTopNav(targetId);
    renderOutline();
    C7.scrollToManualSection(targetId, instant);
    const heading = chapters[activeIx]?.querySelector('h1')?.textContent || 'Technical manual';
    document.title = `${heading} · riscVisualizer`;
  }

  ui.onclick = e => {
    const a = e.target.closest('button, a');
    if (!a) return;
    if (a.id === 'openPalette') { openPalette(a); return; }
    if (a.id === 'manualFocusBtn') {
      focusChapter = !focusChapter;
      ui.classList.toggle('manual-focus-chapter', focusChapter);
      a.setAttribute('aria-pressed', String(focusChapter));
      a.textContent = focusChapter ? 'All 21 chapters' : 'Focus chapter';
      C7.scrollToManualSection(activeId, true);
      return;
    }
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
    }
  });

  addEventListener('hashchange', () => navigate(false));
  navigate(true);
})();
