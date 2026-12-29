/* riscVisualizer unified shell: Landing Page, single glass header, Full Manual reader, Ctrl+K search, and C7 Team cards */
(() => {
  const C7 = window.C7;
  const PROJECT = 'https://github.com/abdulrahman-111/riscVisualizer';
  const EXE_URL = `${PROJECT}/releases/download/v1.0.1/riscVisualizer.exe`;
  const RELEASE_URL = `${PROJECT}/releases/tag/v1.0.1`;
  const SHA_URL = `${PROJECT}/releases/download/v1.0.1/riscVisualizer.exe.sha256`;
  const SIGNING_URL = `${PROJECT}/blob/main/docs/signing.md`;
  const C7_ORIG_URL = 'https://github.com/Ziad-7/C7';
  const PDF_URL = '../docs/riscVisualizer.pdf';
  window.C7_PDF_URL = PDF_URL;

  const mainEl = document.getElementById('main-content');
  const chapters = [...document.querySelectorAll('main section')];
  const sidebarNavLinks = [...document.querySelectorAll('#manual-sidebar nav a')];
  const chapterNums = sidebarNavLinks.map(a => a.querySelector('small')?.textContent?.trim() || '');
  const labels = sidebarNavLinks.map(a => a.lastChild.textContent.trim());

  const groups = [
    ['Getting started', 0, 3],
    ['CPU architecture', 3, 6],
    ['Verilog RTL', 6, 9],
    ['Pipeline & memory', 9, 11],
    ['System on chip', 11, 15],
    ['Benchmarks', 15, 19],
    ['Reference & team', 19, 21]
  ];

  // Crisp inline SVG icons (zero crude Unicode symbols)
  const ICONS = {
    menu: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>',
    download: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    github: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.02c-3.34.73-4.04-1.61-4.04-1.61a3.18 3.18 0 0 0-1.33-1.76c-1.09-.74.08-.73.08-.73a2.52 2.52 0 0 1 1.84 1.24 2.55 2.55 0 0 0 3.49 1 2.56 2.56 0 0 1 .76-1.61c-2.67-.3-5.47-1.33-5.47-5.93a4.64 4.64 0 0 1 1.24-3.22 4.31 4.31 0 0 1 .12-3.18s1.01-.32 3.3 1.23a11.38 11.38 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23a4.31 4.31 0 0 1 .12 3.18 4.64 4.64 0 0 1 1.24 3.22c0 4.61-2.81 5.63-5.48 5.92a2.86 2.86 0 0 1 .82 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 12 .5Z"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="13 6 19 12 13 18"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    pdf: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    sidebar: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>',
    focus: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="13" x2="14" y2="13"/></svg>',
    zoom: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>'
  };

  // Hero desktop showcase slides (all local high-res screenshots)
  const SHOWCASE_VIEWS = [
    {
      id: 'rate',
      label: 'Pipeline Timeline',
      badge: 'Clock 36 · x2 = 1,496',
      title: 'Pipeline fundamentals — 16 squares summed in 36 clocks',
      caption: 'Watch five stages overlap every clock edge with live register inspection and 512-cycle history.',
      src: 'screenshots/visualizer/rate.png',
      alt: 'Pipeline fundamentals showing 16 squares summed in 36 clocks',
      href: '#start',
      cta: 'Read 1.1 Introduction'
    },
    {
      id: 'hazard',
      label: 'Hazard Detector',
      badge: 'Cycle 5 · Interlock active',
      title: 'Load-use stall — Hazard unit holds Fetch & Decode for one edge',
      caption: 'Inspect pcWrite, ifIdWrite, and flushE before the bubble enters Execute on the next rising edge.',
      src: 'screenshots/visualizer/pipeline.png',
      alt: 'Cycle 5 hazard detector active before stall increments',
      href: '#stall',
      cta: 'Read 4.1 Load-use stall'
    },
    {
      id: 'memory',
      label: 'Memory Lanes',
      badge: 'Cycle 14 · Little-endian',
      title: 'Byte order & load width — LB, LBU, LH, LHU, SB, SH, SW',
      caption: 'Verify byte-enable strobes and sign vs. zero extension directly in 128 KiB memory.',
      src: 'screenshots/visualizer/memory.png',
      alt: 'Memory operations showing byte and halfword stores in RAM lanes',
      href: '#memory',
      cta: 'Read 4.2 Memory operations'
    },
    {
      id: 'io',
      label: 'GPIO & UART',
      badge: 'Mirror mode · Switches A5',
      title: 'Memory-mapped peripherals — Switches, LEDs, and serial console',
      caption: 'Toggle switches while paused, resume the clock, and trace ASCII characters through UART.',
      src: 'screenshots/visualizer/gpio.png',
      alt: 'GPIO board mirror mode showing switches and LED registers',
      href: '#io',
      cta: 'Read 5.2 GPIO and UART'
    },
    {
      id: 'minios',
      label: 'MiniOS Tasks',
      badge: 'CLINT IRQ · Preemptive',
      title: 'MiniOS task switching — Timer traps and interactive shell',
      caption: 'Trace hardware trap entry (mepc, mcause) through kernel context switches and run ps in Terminal.',
      src: 'screenshots/visualizer/tasks.png',
      alt: 'MiniOS Tasks view showing bundled operating system scheduler state',
      href: '#kernel',
      cta: 'Read 5.4 MiniOS boot'
    }
  ];

  // Animated hero pipeline trace frames (Cycles 5, 6, 7 from Chapter 2.1)
  const HERO_TRACE = [
    {
      cycle: 5,
      status: 'HAZARD DETECTED',
      statusClass: 'is-caution',
      stages: [
        { code: 'IF', ins: 'ADDI', sub: '0x80000018', state: '' },
        { code: 'ID', ins: 'ADD x4,x3,x2', sub: 'needs x3', state: 'is-warn' },
        { code: 'EX', ins: 'LW x3,256(x1)', sub: 'addr calc', state: 'is-active' },
        { code: 'MEM', ins: 'SW x2,256(x1)', sub: 'write 42', state: '' },
        { code: 'WB', ins: 'ADDI x2', sub: 'commit', state: '' }
      ],
      fwd: '',
      explain: 'Cycle 5 — LW computes address 0x80000100 in EX; hazard unit detects ID needs x3 and holds PC + IF/ID.'
    },
    {
      cycle: 6,
      status: 'STALL · BUBBLE IN EX',
      statusClass: 'is-caution',
      stages: [
        { code: 'IF', ins: 'ADDI', sub: 'PC held', state: 'is-held' },
        { code: 'ID', ins: 'ADD x4,x3,x2', sub: 'held 1 clk', state: 'is-held' },
        { code: 'EX', ins: 'BUBBLE', sub: 'flushE = 1', state: 'is-bubble' },
        { code: 'MEM', ins: 'LW x3', sub: 'reads 42', state: 'is-active' },
        { code: 'WB', ins: 'SW x2', sub: 'retire', state: '' }
      ],
      fwd: '',
      explain: 'Cycle 6 — PC and Decode hold steady; Execute runs an empty bubble while LW reads 42 from RAM.'
    },
    {
      cycle: 7,
      status: 'WB → EX FORWARD (42)',
      statusClass: 'is-lime',
      stages: [
        { code: 'IF', ins: 'NEXT', sub: 'resumed', state: '' },
        { code: 'ID', ins: 'ADDI', sub: 'decoded', state: '' },
        { code: 'EX', ins: 'ADD x4,x3,x2', sub: '42 + 42 = 84', state: 'is-active' },
        { code: 'MEM', ins: 'BUBBLE', sub: 'nop', state: 'is-bubble' },
        { code: 'WB', ins: 'LW x3 = 42', sub: 'forwards → EX', state: 'is-fwd' }
      ],
      fwd: 'wb-ex',
      explain: 'Cycle 7 — Forwarding path routes loaded value 42 from Writeback directly into EX so ADD computes 84.'
    }
  ];

  // Interactive clickable C7 Team cards (used on both Landing Page and Appendix B)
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
        <span class="team-thanks-pill">Special thanks to <a href="https://github.com/abdulrahman-111" target="_blank" rel="noopener">AG</a> &amp; <a href="https://github.com/Ziad-7" target="_blank" rel="noopener">Z7</a> · Click any card to inspect contributions</span>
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

  function buildLandingHtml() {
    return `
      <div class="lp-wrap">
        <section class="lp-hero" aria-label="riscVisualizer overview">
          <div class="lp-hero-bg" aria-hidden="true">
            <div class="lp-grid"></div>
            <div class="lp-orb lp-orb-a"></div>
            <div class="lp-orb lp-orb-b"></div>
          </div>

          <div class="lp-hero-inner">
            <div class="lp-eyebrow lp-anim" style="--d:0ms">
              <span class="lp-pulse-dot" aria-hidden="true"></span>
              <span>RV32I Processor Suite · v1.0.1 · Windows x64 &amp; Open RTL</span>
            </div>

            <h1 class="lp-h1 lp-anim" style="--d:60ms">
              Watch every RV32I instruction <span class="lp-grad">flow through silicon.</span>
            </h1>

            <p class="lp-sub lp-anim" style="--d:120ms">
              Trace the 5-stage C7 pipeline cycle by cycle in the Windows simulator, inspect its Logisim circuits and Verilog RTL, and verify matched RTL benchmarks.
            </p>

            <div class="lp-actions lp-anim" style="--d:180ms">
              <a class="lp-btn lp-btn-primary" href="${EXE_URL}" aria-label="Download riscVisualizer for Windows x64">
                ${ICONS.download}<span>Download for Windows · x64</span>
              </a>
              <a class="lp-btn lp-btn-secondary" href="#start">
                ${ICONS.book}<span>Read the Full Manual</span>${ICONS.arrowRight}
              </a>
              <a class="lp-btn lp-btn-ghost" href="${PDF_URL}">
                ${ICONS.pdf}<span>PDF (24 pp.)</span>
              </a>
            </div>

            <div class="lp-meta lp-anim" style="--d:230ms">
              <span>Windows 10 / 11 · 11.7 MB · MIT License</span>
              <span class="lp-dot" aria-hidden="true">·</span>
              <a href="${RELEASE_URL}">Release notes</a>
              <span class="lp-dot" aria-hidden="true">·</span>
              <a href="${SHA_URL}">SHA-256</a>
              <span class="lp-dot" aria-hidden="true">·</span>
              <a href="${SIGNING_URL}">Signing policy</a>
            </div>

            <!-- Live Animated 5-Stage Pipeline Telemetry Ribbon -->
            <div class="lp-pipe-card lp-anim" style="--d:280ms" id="heroPipeCard">
              <div class="lp-pipe-head">
                <div class="lp-pipe-title">
                  <span class="lp-mono-kicker">LIVE PIPELINE TELEMETRY</span>
                  <span class="lp-status-badge" id="heroPipeStatus">HAZARD DETECTED</span>
                </div>
                <div class="lp-pipe-controls">
                  <button type="button" class="lp-cyc-btn" data-hero-cycle="5" aria-pressed="true">Cycle 5</button>
                  <button type="button" class="lp-cyc-btn" data-hero-cycle="6" aria-pressed="false">Cycle 6</button>
                  <button type="button" class="lp-cyc-btn" data-hero-cycle="7" aria-pressed="false">Cycle 7</button>
                  <button type="button" class="lp-play-btn" id="heroPipeToggle" aria-pressed="true" title="Pause or resume cycle animation">❚❚ Auto</button>
                </div>
              </div>
              <div class="lp-pipe-stages" id="heroPipeStages"></div>
              <svg class="lp-pipe-fwd-svg" id="heroPipeSvg" viewBox="0 0 800 46" aria-hidden="true">
                <defs>
                  <marker id="lpFwdArr" markerWidth="7" markerHeight="7" refX="3.5" refY="3.5" orient="auto">
                    <path fill="currentColor" d="M0 0 L7 3.5 L0 7 Z"/>
                  </marker>
                </defs>
                <path class="lp-fwd-track" d="M 718 4 V 26 H 400 V 8" fill="none" stroke-width="2"/>
                <path class="lp-fwd-beam" d="M 718 4 V 26 H 400 V 8" fill="none" stroke-width="2.5" marker-end="url(#lpFwdArr)"/>
                <text x="559" y="41" class="lp-fwd-label">WB → EX FORWARDING PATH (x3 = 42)</text>
              </svg>
              <div class="lp-pipe-explain" id="heroPipeExplain" aria-live="polite"></div>
            </div>

            <!-- Interactive Desktop App Preview Showcase -->
            <div class="lp-window lp-anim" style="--d:340ms" id="heroWindow">
              <div class="lp-win-bar">
                <div class="lp-win-dots" aria-hidden="true"><span></span><span></span><span></span></div>
                <div class="lp-win-title" id="heroWinTitle">riscVisualizer · Pipeline fundamentals</div>
                <button type="button" class="lp-win-zoom" id="heroWinZoom" aria-label="Inspect full-size screenshot">
                  ${ICONS.zoom}<span>Inspect</span>
                </button>
              </div>
              <div class="lp-win-tabs" role="tablist" aria-label="Desktop visualizer views">
                ${SHOWCASE_VIEWS.map((v, idx) => `<button type="button" class="lp-win-tab ${idx === 0 ? 'is-active' : ''}" role="tab" aria-selected="${idx === 0}" data-view="${v.id}">${v.label}</button>`).join('')}
              </div>
              <div class="lp-win-stage">
                <img id="heroWinImg" src="${SHOWCASE_VIEWS[0].src}" alt="${SHOWCASE_VIEWS[0].alt}" width="1440" height="930" decoding="async">
                <div class="lp-win-badge" id="heroWinBadge">${SHOWCASE_VIEWS[0].badge}</div>
              </div>
              <div class="lp-win-foot">
                <div>
                  <strong id="heroWinHeadline">${SHOWCASE_VIEWS[0].title}</strong>
                  <p id="heroWinCaption">${SHOWCASE_VIEWS[0].caption}</p>
                </div>
                <a class="lp-win-link" id="heroWinLink" href="${SHOWCASE_VIEWS[0].href}">${SHOWCASE_VIEWS[0].cta} ${ICONS.arrowRight}</a>
              </div>
            </div>
          </div>
        </section>

        <!-- Key Telemetry Metrics Strip -->
        <section class="lp-section lp-metrics-sec" aria-label="Key processor numbers">
          <div class="lp-container">
            <div class="lp-metrics">
              <div class="lp-stat lp-reveal">
                <div class="lp-stat-num" data-count-to="5" data-suffix="">5</div>
                <div class="lp-stat-label">Pipeline Stages</div>
                <div class="lp-stat-sub">IF · ID · EX · MEM · WB with forwarding &amp; interlock</div>
              </div>
              <div class="lp-stat lp-reveal" style="--rd:70ms">
                <div class="lp-stat-num" data-count-to="10" data-suffix="">10</div>
                <div class="lp-stat-label">Guided Lessons</div>
                <div class="lp-stat-sub">Offline Verilator checkpoints &amp; 512-cycle history</div>
              </div>
              <div class="lp-stat lp-reveal" style="--rd:140ms">
                <div class="lp-stat-num" data-count-to="1.61" data-decimals="2" data-suffix="×">1.61×</div>
                <div class="lp-stat-label">Projected Speedup</div>
                <div class="lp-stat-sub">30.75 µs vs 49.48 µs on Lattice ECP5-25K timing</div>
              </div>
              <div class="lp-stat lp-reveal" style="--rd:210ms">
                <div class="lp-stat-num" data-count-to="256" data-suffix="">256</div>
                <div class="lp-stat-label">Stalls Removed</div>
                <div class="lp-stat-sub">2,053 → 1,797 clocks via one instruction swap</div>
              </div>
            </div>
          </div>
        </section>

        <!-- Bento Architecture Showcase -->
        <section class="lp-section" aria-label="What is inside riscVisualizer">
          <div class="lp-container">
            <div class="lp-sec-head lp-reveal">
              <span class="lp-mono-kicker">FROM CIRCUIT TO OPERATING SYSTEM</span>
              <h2>Four synchronized views of one RV32I machine</h2>
              <p>Move seamlessly between live desktop traces, interactive Logisim wiring, synthesizable Verilog RTL, and a complete memory-mapped SoC running MiniOS.</p>
            </div>

            <div class="lp-bento">
              <article class="lp-card lp-card-wide lp-reveal">
                <div class="lp-card-copy">
                  <span class="lp-pill">01 · DESKTOP SIMULATOR</span>
                  <h3>Step forward, rewind 512 cycles, load custom HEX</h3>
                  <p>Run 10 offline guided lessons powered by Verilator or switch to Manual mode to load your own 32-bit RV32I machine words and break on any fetch.</p>
                  <div class="lp-card-links">
                    <a href="#guide">Quick start ›</a>
                    <a href="#controls">Controls &amp; history ›</a>
                  </div>
                </div>
                <a class="lp-card-media" href="#guide">
                  <img src="screenshots/visualizer/welcome.png" alt="riscVisualizer welcome screen" width="1440" height="930" loading="lazy" decoding="async">
                </a>
              </article>

              <article class="lp-card lp-reveal" style="--rd:80ms">
                <div class="lp-card-copy">
                  <span class="lp-pill">02 · LOGISIM CIRCUITS</span>
                  <h3>Trace every wire &amp; pipeline bank</h3>
                  <p>Open both the single-cycle Z7 CPU and the 5-stage AG pipelined processor in Logisim-evolution 5.0.0 with reference programs.</p>
                  <div class="lp-card-links">
                    <a href="#single">Single-cycle ›</a>
                    <a href="#pipeline">Pipelined ›</a>
                  </div>
                </div>
                <a class="lp-card-media lp-media-circuit" href="#pipeline">
                  <img src="screenshots/AGmain.png" alt="AG five-stage pipelined CPU circuit in Logisim" width="8352" height="4302" loading="lazy" decoding="async">
                </a>
              </article>

              <article class="lp-card lp-reveal" style="--rd:120ms">
                <div class="lp-card-copy">
                  <span class="lp-pill">03 · VERILOG RTL</span>
                  <h3>Forwarding &amp; load-use interlock logic</h3>
                  <p>Inspect standalone Verilog modules for writeback selection, MEM/WB operand bypass priority, and single-cycle load-use bubble insertion.</p>
                  <div class="lp-card-links">
                    <a href="#rtl">Single-cycle RTL ›</a>
                    <a href="#forward">Forwarding ›</a>
                    <a href="#hazard">Hazard unit ›</a>
                  </div>
                </div>
                <a class="lp-card-media" href="#forward">
                  <img src="screenshots/verilog/forwarding_unit.v.png" alt="Verilog forwarding unit RTL source" width="1056" height="525" loading="lazy" decoding="async">
                </a>
              </article>

              <article class="lp-card lp-card-wide lp-reveal" style="--rd:160ms">
                <div class="lp-card-copy">
                  <span class="lp-pill">04 · C7 SoC &amp; MINIOS</span>
                  <h3>Memory-mapped UART, GPIO, Timer IRQ &amp; preemptive tasks</h3>
                  <p>Explore 128 KiB executable RAM, interactive switch/LED registers, 64-bit CLINT timer traps (<code>mepc</code>, <code>mcause</code>), and a multi-tasking MiniOS shell.</p>
                  <div class="lp-card-links">
                    <a href="#soc">Memory map ›</a>
                    <a href="#io">GPIO &amp; UART ›</a>
                    <a href="#timer">Timer IRQ ›</a>
                    <a href="#kernel">MiniOS ›</a>
                  </div>
                </div>
                <a class="lp-card-media" href="#kernel">
                  <img src="screenshots/visualizer/tasks.png" alt="MiniOS scheduler and console inside riscVisualizer" width="1440" height="930" loading="lazy" decoding="async">
                </a>
              </article>
            </div>
          </div>
        </section>

        <!-- Animated Benchmarks & Instruction Scheduling Section -->
        <section class="lp-section lp-bench-sec" aria-label="Matched RTL benchmark results">
          <div class="lp-container">
            <div class="lp-bench-grid lp-reveal">
              <div class="lp-bench-copy">
                <span class="lp-mono-kicker">MATCHED RTL BENCHMARKS</span>
                <h2>One instruction swap eliminates 256 stalls</h2>
                <p>Both standalone Verilog cores execute identical machine words across five matched workloads. Moving an independent decrement between <code>lw</code> and <code>add</code> cuts pipeline clocks from <strong>2,053</strong> to <strong>1,797</strong> while retiring the same 1,283 instructions.</p>

                <div class="lp-diff-card">
                  <div class="lp-diff-col">
                    <span class="lp-diff-tag is-warn">Immediate use · 2,053 clocks</span>
                    <pre>lw   x3, 0(x0)
<mark class="is-warn">add  x2, x2, x3   # +1 stall / iter</mark>
addi x1, x1, -1</pre>
                  </div>
                  <div class="lp-diff-col">
                    <span class="lp-diff-tag is-good">Scheduled · 1,797 clocks</span>
                    <pre>lw   x3, 0(x0)
<mark class="is-good">addi x1, x1, -1   # fills load slot</mark>
add  x2, x2, x3</pre>
                  </div>
                </div>

                <div class="lp-bench-pills">
                  <span class="lp-delta-pill">−12.47% elapsed clocks</span>
                  <span class="lp-delta-pill">+14.25% loop throughput</span>
                  <span class="lp-delta-pill">0 stalls remaining</span>
                </div>

                <a class="lp-btn lp-btn-secondary" href="#results">
                  <span>Explore Full Benchmark Study</span>${ICONS.arrowRight}
                </a>
              </div>

              <div class="lp-bench-chart" id="lpBenchChart">
                <div class="lp-chart-head">
                  <strong>Pipeline clocks per workload</strong>
                  <span>Lower is faster · Shared 0 baseline</span>
                </div>
                <div class="lp-bar-list">
                  <div class="lp-bar-item">
                    <div class="lp-bar-meta"><span>Independent ADDI</span><b>65 clocks</b></div>
                    <div class="lp-bar-track"><i style="--w:3.2%"></i></div>
                  </div>
                  <div class="lp-bar-item">
                    <div class="lp-bar-meta"><span>Dependent ADDI (forwarded)</span><b>65 clocks</b></div>
                    <div class="lp-bar-track"><i style="--w:3.2%;--bd:70ms"></i></div>
                  </div>
                  <div class="lp-bar-item">
                    <div class="lp-bar-meta"><span>Countdown (255 branches)</span><b>1,028 clocks</b></div>
                    <div class="lp-bar-track"><i style="--w:50.1%;--bd:140ms"></i></div>
                  </div>
                  <div class="lp-bar-item">
                    <div class="lp-bar-meta"><span>Immediate sum (256 stalls)</span><b>2,053 clocks</b></div>
                    <div class="lp-bar-track"><i class="is-muted" style="--w:100%;--bd:210ms"></i></div>
                  </div>
                  <div class="lp-bar-item is-highlight">
                    <div class="lp-bar-meta"><span>Scheduled sum (0 stalls)</span><b>1,797 clocks</b></div>
                    <div class="lp-bar-track"><i class="is-lime" style="--w:87.5%;--bd:280ms"></i></div>
                  </div>
                </div>
                <div class="lp-chart-foot">
                  <span>Reproducible via <code>python benchmarks/comparison/run.py</code></span>
                  <a href="#clocks">ECP5-25K timing ›</a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Learning Paths / Manual Chapter Map -->
        <section class="lp-section" aria-label="Manual reading paths">
          <div class="lp-container">
            <div class="lp-sec-head lp-reveal">
              <span class="lp-mono-kicker">21-CHAPTER TECHNICAL MANUAL</span>
              <h2>Start where you want to learn</h2>
              <p>Read straight through from first launch to FPGA timing, or jump directly to the hardware layer you are studying.</p>
            </div>
            <div class="lp-paths">
              <a class="lp-path-card lp-reveal" href="#guide">
                <span class="lp-path-num">01</span>
                <h3>Install &amp; First Program</h3>
                <p>Launch the Windows x64 visualizer, step through the 5-instruction warmup, and load a custom HEX image.</p>
                <span class="lp-path-meta">Chapters 1.1 – 1.3 ${ICONS.arrowRight}</span>
              </a>
              <a class="lp-path-card lp-reveal" style="--rd:70ms" href="#architecture">
                <span class="lp-path-num">02</span>
                <h3>Pipeline, Circuits &amp; RTL</h3>
                <p>Connect the 5 pipeline stages to Logisim wiring, operand forwarding paths, and hazard interlock equations.</p>
                <span class="lp-path-meta">Chapters 2.1 – 4.2 ${ICONS.arrowRight}</span>
              </a>
              <a class="lp-path-card lp-reveal" style="--rd:140ms" href="#soc">
                <span class="lp-path-num">03</span>
                <h3>SoC Devices &amp; MiniOS</h3>
                <p>Decode the memory map, mirror GPIO switches to LEDs, handle CLINT timer traps, and inspect MiniOS tasks.</p>
                <span class="lp-path-meta">Chapters 5.1 – 5.4 ${ICONS.arrowRight}</span>
              </a>
              <a class="lp-path-card lp-reveal" style="--rd:210ms" href="#methods">
                <span class="lp-path-num">04</span>
                <h3>Benchmarks &amp; Timing</h3>
                <p>Run the Icarus Verilog comparison harness, analyze CPI/IPC, and evaluate ECP5-25K projected execution time.</p>
                <span class="lp-path-meta">Chapters 6.1 – 6.4 ${ICONS.arrowRight}</span>
              </a>
            </div>
          </div>
        </section>

        <!-- C7 Team Interactive Spotlight -->
        <section class="lp-section lp-team-sec" aria-label="C7 Team contributors">
          <div class="lp-container lp-reveal">
            <div class="lp-sec-head">
              <span class="lp-mono-kicker">BUILT BY STUDENTS &amp; ENGINEERS</span>
              <h2>Meet the C7 Team</h2>
              <p>Select any team member to inspect their hardware, kernel, visualizer, and benchmark contributions.</p>
            </div>
            <div id="landingTeamHost"></div>
          </div>
        </section>

        <!-- Closing CTA & Footer -->
        <section class="lp-section lp-cta-sec" aria-label="Get started">
          <div class="lp-container">
            <div class="lp-cta-box lp-reveal">
              <div class="lp-cta-copy">
                <span class="lp-mono-kicker">OPEN SOURCE · MIT LICENSE</span>
                <h2>Ready to trace your first RV32I instruction?</h2>
                <p>Download the offline Windows x64 simulator or dive straight into the 21-chapter web and PDF technical manual.</p>
              </div>
              <div class="lp-cta-btns">
                <a class="lp-btn lp-btn-primary" href="${EXE_URL}">${ICONS.download}<span>Download Windows · x64</span></a>
                <a class="lp-btn lp-btn-secondary" href="#start">${ICONS.book}<span>Open Full Manual</span></a>
                <a class="lp-btn lp-btn-ghost" href="${PDF_URL}">${ICONS.pdf}<span>PDF (24 pp.)</span></a>
              </div>
            </div>
          </div>
        </section>

        <footer class="lp-footer">
          <div class="lp-container lp-footer-grid">
            <div class="lp-footer-brand">
              <a class="logo" href="#home"><img src="assets/c7.svg" alt=""><span>riscVisualizer</span></a>
              <p>RV32I single-cycle &amp; pipelined processor simulator, Logisim circuits, Verilog RTL, and 24-page laboratory manual by the C7 Team.</p>
            </div>
            <div class="lp-footer-col">
              <h4>Manual</h4>
              <a href="#start">1.1 Introduction</a>
              <a href="#architecture">2.1 Pipeline stages</a>
              <a href="#soc">5.1 System architecture</a>
              <a href="#results">6.2 Measured performance</a>
              <a href="#support">A. Troubleshooting</a>
            </div>
            <div class="lp-footer-col">
              <h4>Resources</h4>
              <a href="${EXE_URL}">Windows x64 Release (v1.0.1)</a>
              <a href="${PDF_URL}">PDF Technical Manual (24 pp.)</a>
              <a href="${PROJECT}">GitHub Repository</a>
              <a href="${C7_ORIG_URL}">Original C7 Project</a>
              <a href="#people">Team &amp; Credits</a>
            </div>
          </div>
          <div class="lp-container lp-footer-bottom">
            <span>Made by the <a href="#people">C7 Team</a> · Special thanks to <a href="https://github.com/abdulrahman-111" target="_blank" rel="noopener">AG</a> &amp; <a href="https://github.com/Ziad-7" target="_blank" rel="noopener">Z7</a></span>
            <span>MIT License · v1.0.1</span>
          </div>
        </footer>
      </div>`;
  }

  let viewMode = 'landing'; // 'landing' | 'manual'
  let activeIx = 0;
  let activeId = 'start';
  let openGroups = new Set([0]);
  let treeScrollTop = 0;
  let focusChapter = false;

  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || '');
  const kbdHint = isMac ? '⌘K' : 'Ctrl K';

  // Mount unified shell: single glass header + Landing Page + Manual Reader
  document.body.classList.add('js-unified', 'reading');
  const ui = document.createElement('div');
  ui.id = 'course';
  ui.className = document.documentElement.classList.contains('light') ? 'mode-landing' : 'night mode-landing';
  ui.innerHTML = `
    <header class="site-header" role="banner">
      <div class="hdr-left">
        <button id="drawer" type="button" class="hdr-icon-btn" aria-label="Toggle navigation menu" aria-expanded="false">${ICONS.menu}</button>
        <a class="logo" href="#home" aria-label="riscVisualizer home">
          <img src="assets/c7.svg" alt="" width="30" height="24">
          <span>riscVisualizer</span>
          <span class="ver-pill">v1.0.1</span>
        </a>
      </div>

      <nav class="pill-nav" aria-label="Primary navigation">
        <a id="navHome" href="#home" aria-current="page">Home</a>
        <a id="navManual" href="#start">Manual</a>
        <a id="navBench" href="#results">Benchmarks</a>
        <a id="navTeam" href="#people">Team</a>
      </nav>

      <div class="hdr-right">
        <button type="button" id="openPalette" class="hdr-search" aria-label="Search manual chapters">
          ${ICONS.search}
          <span class="hdr-search-text">Search…</span>
          <kbd>${kbdHint}</kbd>
        </button>
        <button id="theme" type="button" class="hdr-icon-btn" data-icon-btn="theme" aria-label="Switch theme" title="Switch theme"></button>
        <a class="hdr-gh" href="${PROJECT}" aria-label="Star riscVisualizer on GitHub" title="Star on GitHub">
          ${ICONS.github}<span class="hdr-gh-label">Star</span>
        </a>
        <a class="hdr-dl" href="${EXE_URL}" aria-label="Download riscVisualizer for Windows x64">
          ${ICONS.download}<span class="dl-full">Download</span><span class="dl-short">Win</span>
        </a>
      </div>
    </header>

    <nav class="mobile-nav-sheet" id="mobileNavSheet" aria-label="Mobile navigation" hidden>
      <a href="#home">Home overview</a>
      <a href="#start">Full Manual (21 chapters)</a>
      <a href="#guide">Quick start</a>
      <a href="#results">Benchmarks</a>
      <a href="#people">C7 Team</a>
      <a href="${PDF_URL}">PDF Manual (24 pp.)</a>
      <a href="${PROJECT}">☆ Star on GitHub</a>
    </nav>

    <div class="landing-host" id="landingHost" tabindex="-1">${buildLandingHtml()}</div>

    <div class="work" id="manualWork">
      <aside class="outline" aria-label="Manual chapters">
        <div class="outline-top">
          <div class="count">Manual <span>21 chapters</span></div>
          <a class="back-home-link" href="#home">← Overview</a>
        </div>
        <div class="side-filter">
          <input id="courseSearch" type="search" placeholder="Filter chapters…" aria-label="Filter chapter list">
          <button id="courseClear" type="button" class="clear-btn" aria-label="Clear sidebar filter" hidden>×</button>
        </div>
        <div class="mobileLinks">
          <a href="#home">Home</a>
          <a href="#guide">Quick start</a>
          <a href="#results">Benchmarks</a>
          <a href="${PDF_URL}">PDF</a>
          <a href="#people">Team</a>
        </div>
        <div id="tree" tabindex="-1"></div>
        <div class="progress-box">
          <div class="credit-foot" style="border:0;padding:0">Made by <a href="#people">C7 Team</a> · Thanks to <a href="https://github.com/abdulrahman-111" target="_blank" rel="noopener">AG</a> &amp; <a href="https://github.com/Ziad-7" target="_blank" rel="noopener">Z7</a></div>
        </div>
      </aside>
      <div class="workspace-host">
        <div class="manual-host" id="manualHost" aria-label="Full technical manual">
          <div class="read-progress" aria-hidden="true"><div class="read-progress-fill" id="readProgressFill"></div></div>
          <div class="manual-pane" id="manualPane" tabindex="-1">
            <div class="manual-subbar" aria-label="Manual reading controls">
              <div class="manual-crumb" id="manualCrumb">
                <span class="crumb-grp">01. Getting started</span>
                <span class="crumb-sep" aria-hidden="true">›</span>
                <span class="crumb-cur">1.1 Introduction</span>
              </div>
              <div class="subbar-actions">
                <button type="button" id="manualFocusBtn" class="sub-btn" aria-pressed="false" title="Show only the active chapter or scroll all 21 chapters">
                  ${ICONS.focus}<span>Single chapter</span>
                </button>
                <button type="button" id="focusBtn" class="sub-btn focus-btn" aria-pressed="false" title="Collapse left chapter sidebar">
                  ${ICONS.sidebar}<span>Hide sidebar</span>
                </button>
                <a class="sub-btn sub-pdf" href="${PDF_URL}">${ICONS.pdf}<span>PDF</span></a>
              </div>
            </div>
          </div>
          <aside class="manual-toc" id="manualToc" aria-label="On this page"></aside>
          <button type="button" class="back-to-top" id="backToTop" hidden>↑ Top</button>
        </div>
      </div>
    </div>`;
  document.body.prepend(ui);

  const manualPane = ui.querySelector('#manualPane');
  const landingHost = ui.querySelector('#landingHost');
  const mobileNavSheet = ui.querySelector('#mobileNavSheet');
  if (mainEl && manualPane) manualPane.appendChild(mainEl);

  // Hydrate clickable Team cards in BOTH Landing Page and Appendix B
  renderTeamCards(document.getElementById('landingTeamHost'));
  renderTeamCards(document.getElementById('manualTeamHost'));

  const el = sel => ui.querySelector(sel);
  const search = el('#courseSearch');
  const clearSearchBtn = el('#courseClear');
  const treeEl = el('#tree');

  // Re-apply theme now that #theme SVG icon button exists
  C7.applyTheme(C7.store.get('c7theme', 'night') === 'light' ? 'light' : 'night');

  // --- Hero Live Pipeline Telemetry Animation ---
  const heroPipeStages = el('#heroPipeStages');
  const heroPipeStatus = el('#heroPipeStatus');
  const heroPipeExplain = el('#heroPipeExplain');
  const heroPipeSvg = el('#heroPipeSvg');
  const heroPipeToggle = el('#heroPipeToggle');
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let heroCycleIdx = 0;
  let heroAutoPlay = !reduceMotion;
  let heroTimer = null;

  function renderHeroPipe(idx) {
    heroCycleIdx = idx;
    const frame = HERO_TRACE[idx] || HERO_TRACE[0];
    if (heroPipeStatus) {
      heroPipeStatus.textContent = frame.status;
      heroPipeStatus.className = `lp-status-badge ${frame.statusClass}`;
    }
    if (heroPipeStages) {
      heroPipeStages.innerHTML = frame.stages.map((st, sIdx) => `
        <div class="lp-stage ${st.state}">
          <span class="lp-st-code">${st.code}</span>
          <strong class="lp-st-ins">${st.ins}</strong>
          <span class="lp-st-sub">${st.sub}</span>
        </div>
        ${sIdx < 4 ? '<span class="lp-st-arrow" aria-hidden="true">→</span>' : ''}
      `).join('');
    }
    if (heroPipeSvg) {
      heroPipeSvg.classList.toggle('is-firing', frame.fwd === 'wb-ex');
    }
    if (heroPipeExplain) heroPipeExplain.textContent = frame.explain;
    ui.querySelectorAll('[data-hero-cycle]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(+btn.dataset.heroCycle === frame.cycle));
    });
  }

  function startHeroTimer() {
    clearInterval(heroTimer);
    if (!heroAutoPlay || reduceMotion) return;
    heroTimer = setInterval(() => {
      if (viewMode === 'landing' && !document.hidden) {
        renderHeroPipe((heroCycleIdx + 1) % HERO_TRACE.length);
      }
    }, 2600);
  }

  renderHeroPipe(0);
  if (heroPipeToggle) {
    heroPipeToggle.setAttribute('aria-pressed', String(heroAutoPlay));
    heroPipeToggle.textContent = heroAutoPlay ? '❚❚ Auto' : '▸ Play';
  }
  startHeroTimer();

  const heroPipeCard = el('#heroPipeCard');
  if (heroPipeCard) {
    heroPipeCard.addEventListener('mouseenter', () => clearInterval(heroTimer));
    heroPipeCard.addEventListener('mouseleave', () => { if (heroAutoPlay) startHeroTimer(); });
  }

  // --- Interactive Desktop App Showcase Switcher ---
  let activeView = SHOWCASE_VIEWS[0];
  function selectShowcase(id) {
    const view = SHOWCASE_VIEWS.find(v => v.id === id) || SHOWCASE_VIEWS[0];
    activeView = view;
    const img = el('#heroWinImg');
    if (img) {
      img.classList.add('is-swapping');
      setTimeout(() => {
        img.src = view.src;
        img.alt = view.alt;
        img.classList.remove('is-swapping');
      }, 110);
    }
    const titleEl = el('#heroWinTitle');
    const badgeEl = el('#heroWinBadge');
    const headEl = el('#heroWinHeadline');
    const capEl = el('#heroWinCaption');
    const linkEl = el('#heroWinLink');
    if (titleEl) titleEl.textContent = `riscVisualizer · ${view.label}`;
    if (badgeEl) badgeEl.textContent = view.badge;
    if (headEl) headEl.textContent = view.title;
    if (capEl) capEl.textContent = view.caption;
    if (linkEl) {
      linkEl.href = view.href;
      linkEl.innerHTML = `${view.cta} ${ICONS.arrowRight}`;
    }
    ui.querySelectorAll('.lp-win-tab').forEach(tab => {
      const active = tab.dataset.view === view.id;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
  }

  // --- Landing Page Scroll Reveal, Count-Up Metrics & Benchmark Bars ---
  function animateCounter(node) {
    if (node.dataset.counted) return;
    node.dataset.counted = '1';
    const target = parseFloat(node.dataset.countTo || '0');
    const decimals = parseInt(node.dataset.decimals || '0', 10);
    const suffix = node.dataset.suffix || '';
    if (reduceMotion) {
      node.textContent = target.toFixed(decimals) + suffix;
      return;
    }
    const duration = 900;
    const startTime = performance.now();
    function tick(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const val = target * ease;
      node.textContent = (decimals ? val.toFixed(decimals) : Math.round(val).toString()) + suffix;
      if (t < 1) requestAnimationFrame(tick);
      else node.textContent = (decimals ? target.toFixed(decimals) : Math.round(target).toString()) + suffix;
    }
    requestAnimationFrame(tick);
  }

  const lpReveals = [...landingHost.querySelectorAll('.lp-reveal')];
  if (reduceMotion || typeof IntersectionObserver === 'undefined') {
    lpReveals.forEach(node => node.classList.add('in-view'));
    el('#lpBenchChart')?.classList.add('in-view');
  } else {
    const lpObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in-view');
        entry.target.querySelectorAll('[data-count-to]').forEach(animateCounter);
        if (entry.target.querySelector('#lpBenchChart') || entry.target.id === 'lpBenchChart') {
          el('#lpBenchChart')?.classList.add('in-view');
        }
        lpObserver.unobserve(entry.target);
      });
    }, { root: landingHost, threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    lpReveals.forEach(node => lpObserver.observe(node));
  }

  // --- Search & Outline Helpers ---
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

  function syncTopNav() {
    const isHome = viewMode === 'landing';
    const isBench = !isHome && ['methods', 'results', 'bench', 'clocks'].includes(activeId);
    const isTeam = !isHome && activeId === 'people';
    const isManual = !isHome && !isBench && !isTeam;
    el('#navHome').setAttribute('aria-current', isHome ? 'page' : 'false');
    el('#navManual').setAttribute('aria-current', isManual ? 'page' : 'false');
    el('#navBench').setAttribute('aria-current', isBench ? 'page' : 'false');
    el('#navTeam').setAttribute('aria-current', isTeam ? 'page' : 'false');
  }

  function syncCrumb() {
    const crumb = el('#manualCrumb');
    if (!crumb) return;
    const grpIdx = groups.findIndex(([, a, b]) => activeIx >= a && activeIx < b);
    const grpName = grpIdx >= 0 ? `0${grpIdx + 1}. ${groups[grpIdx][0]}` : 'Manual';
    const num = chapterNums[activeIx] ? `${chapterNums[activeIx]} ` : '';
    crumb.innerHTML = `<span class="crumb-grp">${grpName}</span><span class="crumb-sep" aria-hidden="true">›</span><span class="crumb-cur">${num}${labels[activeIx] || ''}</span>`;
  }

  function renderOutline() {
    treeScrollTop = treeEl.scrollTop;
    const rawTerm = search.value.trim();
    clearSearchBtn.hidden = !rawTerm;
    const terms = C7.expandTerms(rawTerm);

    const html = groups.map(([title, a, b], j) => {
      const ids = labels.map((_, i) => i).slice(a, b).filter(i => {
        if (!terms.length) return true;
        const hay = (chapterNums[i] + ' ' + labels[i] + ' ' + chapters[i].textContent).toLowerCase();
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
            <span class="ch-num">${chapterNums[i] || '•'}</span><span class="ch-lbl">${labels[i]}</span>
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
      if (viewMode !== 'manual') return;
      activeId = secId;
      const idx = chapters.findIndex(c => c.id === secId);
      if (idx >= 0) {
        activeIx = idx;
        const grpIdx = groups.findIndex(([, a, b]) => idx >= a && idx < b);
        if (grpIdx >= 0) openGroups.add(grpIdx);
        syncTopNav();
        syncCrumb();
        renderOutline();
      }
    }
  );

  // --- Command Palette (Ctrl K / ⌘ K) — works from both Landing Page & Manual ---
  const palette = document.getElementById('cmdPalette');
  const cmdInput = document.getElementById('cmdInput');
  const cmdList = document.getElementById('cmdList');
  const cmdClear = document.getElementById('cmdClear');
  const cmdClose = document.getElementById('cmdClose');
  let cmdIndex = 0;
  let cmdResults = [];
  let paletteOpener = null;

  const QUICK_ACTIONS = [
    { id: '__home', href: '#home', title: 'Landing page & overview', group: 'Quick jump', text: 'home overview landing hero showcase start' },
    { id: '__pdf', href: PDF_URL, external: true, title: 'Open PDF technical manual (24 pp.)', group: 'Download', text: 'pdf manual print book 24 pages download' },
    { id: '__exe', href: EXE_URL, external: true, title: 'Download riscVisualizer for Windows · x64', group: 'Download', text: 'download windows exe installer desktop app v1.0.1' }
  ];

  function renderPalette() {
    const raw = cmdInput.value.trim();
    cmdClear.hidden = !raw;
    const terms = C7.expandTerms(raw);
    const chapterItems = chapters.map((sec, i) => {
      const grp = groups.find(([, a, b]) => i >= a && i < b)?.[0] || '';
      const num = chapterNums[i] ? `${chapterNums[i]} · ` : '';
      return { id: sec.id, href: `#${sec.id}`, title: `${num}${labels[i]}`, group: grp, text: `${chapterNums[i]} ${labels[i]} ${sec.textContent}` };
    });
    const allItems = [...QUICK_ACTIONS, ...chapterItems];

    cmdResults = !terms.length ? allItems : allItems.filter(it => {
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
          <button type="button" class="cmd-primary" data-cmd-idx="${i}">${it.external ? 'Open ↗' : 'Jump ›'}</button>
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
    if (item.external) {
      window.open(item.href, '_blank', 'noopener');
    } else {
      location.hash = item.href;
    }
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

  // --- Routing: empty / # / #home -> Landing Page; any chapter or legacy #/<chapter>/... -> Manual ---
  function resolveRoute(h = location.hash) {
    if (!h || h === '#' || h === '#home') return { mode: 'landing', id: 'home' };
    if (h.startsWith('#/')) {
      const route = h.slice(2).split(/[/?]/)[0] || 'start';
      return { mode: 'manual', id: chapters.some(c => c.id === route) ? route : 'start' };
    }
    const anchor = h.slice(1);
    if (chapters.some(c => c.id === anchor)) return { mode: 'manual', id: anchor };
    const parentSec = document.getElementById(anchor)?.closest('section');
    if (parentSec) return { mode: 'manual', id: parentSec.id };
    return { mode: 'landing', id: 'home' };
  }

  function closeDrawers() {
    ui.classList.remove('browse');
    if (mobileNavSheet) mobileNavSheet.hidden = true;
    el('#drawer')?.setAttribute('aria-expanded', 'false');
  }

  function navigate(instant = false) {
    const route = resolveRoute(location.hash);
    viewMode = route.mode;
    closeDrawers();

    ui.classList.toggle('mode-landing', viewMode === 'landing');
    ui.classList.toggle('mode-manual', viewMode === 'manual');

    if (viewMode === 'landing') {
      syncTopNav();
      landingHost.scrollTo({ top: 0, behavior: instant ? 'auto' : 'smooth' });
      document.title = 'riscVisualizer · RV32I processor simulator & technical manual';
      return;
    }

    const prevIx = activeIx;
    activeId = route.id;
    activeIx = Math.max(0, chapters.findIndex(c => c.id === route.id));
    const grpIdx = groups.findIndex(([, a, b]) => activeIx >= a && activeIx < b);
    if (grpIdx >= 0) openGroups.add(grpIdx);
    syncTopNav();
    syncCrumb();
    renderOutline();
    // Instant jump when switching views or crossing > 3 chapters so scroll-spy & active pill settle immediately
    const jumpInstant = instant || Math.abs(activeIx - prevIx) > 3;
    C7.scrollToManualSection(route.id, jumpInstant);
    const heading = chapters[activeIx]?.querySelector('h1')?.textContent || 'Technical manual';
    document.title = `${heading} · riscVisualizer`;
  }

  ui.onclick = e => {
    const a = e.target.closest('button, a');
    if (!a) return;

    if (a.matches('[data-hero-cycle]')) {
      const idx = HERO_TRACE.findIndex(t => t.cycle === +a.dataset.heroCycle);
      if (idx >= 0) renderHeroPipe(idx);
      return;
    }
    if (a.id === 'heroPipeToggle') {
      heroAutoPlay = !heroAutoPlay;
      a.setAttribute('aria-pressed', String(heroAutoPlay));
      a.textContent = heroAutoPlay ? '❚❚ Auto' : '▸ Play';
      if (heroAutoPlay) startHeroTimer(); else clearInterval(heroTimer);
      return;
    }
    if (a.matches('.lp-win-tab')) {
      selectShowcase(a.dataset.view);
      return;
    }
    if (a.id === 'heroWinZoom') {
      C7.openLightbox(activeView.src, activeView.title, a);
      return;
    }
    if (a.id === 'openPalette') { openPalette(a); return; }
    if (a.id === 'manualFocusBtn') {
      focusChapter = !focusChapter;
      ui.classList.toggle('manual-focus-chapter', focusChapter);
      a.setAttribute('aria-pressed', String(focusChapter));
      a.querySelector('span').textContent = focusChapter ? 'All 21 chapters' : 'Single chapter';
      C7.scrollToManualSection(activeId, true);
      return;
    }
    if (a.id === 'drawer') {
      if (viewMode === 'landing') {
        const willOpen = mobileNavSheet.hidden;
        mobileNavSheet.hidden = !willOpen;
        a.setAttribute('aria-expanded', String(willOpen));
      } else {
        const open = ui.classList.toggle('browse');
        a.setAttribute('aria-expanded', String(open));
        if (open) search.focus();
      }
      return;
    }
    if (a.id === 'focusBtn') {
      const focused = ui.classList.toggle('focus-mode');
      a.setAttribute('aria-pressed', String(focused));
      a.querySelector('span').textContent = focused ? 'Show sidebar' : 'Hide sidebar';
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
    if (a.closest('#mobileNavSheet') && a.matches('a')) {
      closeDrawers();
    }
    if (a.closest('#tree') && a.matches('a')) {
      closeDrawers();
    }
  };

  // Allow clicking the hero window screenshot itself to open Lightbox
  el('#heroWinImg')?.addEventListener('click', () => {
    C7.openLightbox(activeView.src, activeView.title, el('#heroWinZoom'));
  });

  search.oninput = renderOutline;
  search.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const first = treeEl.querySelector('a');
      if (first) { e.preventDefault(); first.click(); }
    } else if (e.key === 'Escape') {
      if (search.value) { search.value = ''; renderOutline(); }
      else { closeDrawers(); search.blur(); }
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
    if (e.key === 'Escape' && (ui.classList.contains('browse') || (mobileNavSheet && !mobileNavSheet.hidden))) {
      closeDrawers();
      el('#drawer')?.focus();
    }
  });

  addEventListener('hashchange', () => navigate(false));
  navigate(true);
})();
