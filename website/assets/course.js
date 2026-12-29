/* riscVisualizer: Codex-minimalist Landing Page, gliding navigation + chapter popover, Full Manual reader, and C7 Team */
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

  const ICONS = {
    menu: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>',
    download: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    github: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.02c-3.34.73-4.04-1.61-4.04-1.61a3.18 3.18 0 0 0-1.33-1.76c-1.09-.74.08-.73.08-.73a2.52 2.52 0 0 1 1.84 1.24 2.55 2.55 0 0 0 3.49 1 2.56 2.56 0 0 1 .76-1.61c-2.67-.3-5.47-1.33-5.47-5.93a4.64 4.64 0 0 1 1.24-3.22 4.31 4.31 0 0 1 .12-3.18s1.01-.32 3.3 1.23a11.38 11.38 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23a4.31 4.31 0 0 1 .12 3.18 4.64 4.64 0 0 1 1.24 3.22c0 4.61-2.81 5.63-5.48 5.92a2.86 2.86 0 0 1 .82 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 12 .5Z"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="13 6 19 12 13 18"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>',
    chevLeft: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>',
    chevRight: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>',
    pdf: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
    sidebar: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>',
    focus: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="13" x2="14" y2="13"/></svg>',
    zoom: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>'
  };

  // Auto-advancing cinematic showcase views (minimal copy, crisp visuals)
  const SHOWCASE_VIEWS = [
    {
      id: 'rate',
      label: 'Pipeline',
      sub: '36 clocks · 16 squares',
      src: 'screenshots/visualizer/rate.png',
      alt: 'Pipeline fundamentals showing 16 squares summed in 36 clocks',
      href: '#start'
    },
    {
      id: 'hazard',
      label: 'Hazards',
      sub: 'Cycle 5 · Interlock',
      src: 'screenshots/visualizer/pipeline.png',
      alt: 'Cycle 5 load-use hazard detector active before stall increments',
      href: '#stall'
    },
    {
      id: 'memory',
      label: 'Memory',
      sub: 'Byte & halfword lanes',
      src: 'screenshots/visualizer/memory.png',
      alt: 'Little-endian byte and halfword stores in RAM lanes',
      href: '#memory'
    },
    {
      id: 'io',
      label: 'Peripherals',
      sub: 'GPIO switches & UART',
      src: 'screenshots/visualizer/gpio.png',
      alt: 'GPIO board mirror mode showing switches and LED registers',
      href: '#io'
    },
    {
      id: 'minios',
      label: 'MiniOS',
      sub: 'CLINT IRQ · Preemptive',
      src: 'screenshots/visualizer/tasks.png',
      alt: 'MiniOS Tasks view showing bundled operating system scheduler state',
      href: '#kernel'
    }
  ];

  // Animated 5-stage pipeline hardware frames (Cycles 5, 6, 7)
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
      fwd: false,
      explain: 'LW computes address in EX; hazard unit holds PC and Decode.'
    },
    {
      cycle: 6,
      status: 'STALL · BUBBLE',
      statusClass: 'is-caution',
      stages: [
        { code: 'IF', ins: 'ADDI', sub: 'PC held', state: 'is-held' },
        { code: 'ID', ins: 'ADD x4,x3,x2', sub: 'held 1 clk', state: 'is-held' },
        { code: 'EX', ins: 'BUBBLE', sub: 'flushE = 1', state: 'is-bubble' },
        { code: 'MEM', ins: 'LW x3', sub: 'reads 42', state: 'is-active' },
        { code: 'WB', ins: 'SW x2', sub: 'retire', state: '' }
      ],
      fwd: false,
      explain: 'EX executes a bubble while LW reads 42 from RAM.'
    },
    {
      cycle: 7,
      status: 'WB → EX FORWARD',
      statusClass: 'is-lime',
      stages: [
        { code: 'IF', ins: 'NEXT', sub: 'resumed', state: '' },
        { code: 'ID', ins: 'ADDI', sub: 'decoded', state: '' },
        { code: 'EX', ins: 'ADD x4,x3,x2', sub: '42 + 42 = 84', state: 'is-active' },
        { code: 'MEM', ins: 'BUBBLE', sub: 'nop', state: 'is-bubble' },
        { code: 'WB', ins: 'LW x3 = 42', sub: 'bypass → EX', state: 'is-fwd' }
      ],
      fwd: true,
      explain: 'Writeback forwards 42 directly into EX — ADD produces 84.'
    }
  ];

  // Target audience tracks for Students, Doctors & Instructors, and Hardware Engineers
  const AUDIENCE_TRACKS = {
    students: {
      label: 'Students',
      subtitle: 'Computer Architecture & ECE — go from first warmup to MiniOS.',
      steps: [
        ['01', 'Run the 5-instruction warmup', 'Launch Windows x64, verify x1..x5 = 10..50, and step clock edges.', '#guide', 'Quick start'],
        ['02', 'Trace stalls & byte lanes', 'Follow Cycle 5–7 load-use bubbles and little-endian LB/LBU/SH stores.', '#stall', 'Lab 1 & 2'],
        ['03', 'Track chapters & terms', 'Mark chapters studied and hover highlighted terms like CPI, flushE, and mepc.', '#architecture', 'Pipeline stages']
      ]
    },
    doctors: {
      label: 'Doctors & Instructors',
      subtitle: 'University Faculty & TAs — built for lecture halls and lab grading.',
      steps: [
        ['01', 'Project cleanly in lectures', 'Use F11 fullscreen in the app or A+ text scale inside the web manual.', '#controls', 'Controls & F11'],
        ['02', 'Demo timing live in class', 'Drag Single-cycle vs. Pipeline MHz sliders to prove T = Cycles × Period.', '#clocks', 'Clock explorer'],
        ['03', 'Grade with exact checkpoints', 'Verify x2 = 1,496 (clk 36), x4 = 84 (1 stall), or hand out the 24-pp. A4 PDF.', PDF_URL, 'PDF (24 pp.)']
      ]
    },
    engineers: {
      label: 'Engineers',
      subtitle: 'RTL, FPGA & Embedded — inspect synthesizable Verilog and ECP5 timing.',
      steps: [
        ['01', 'Audit standalone Verilog RTL', 'Review writeback muxing, MEM/WB forwarding priority, and interlock equations.', '#rtl', 'Verilog RTL'],
        ['02', 'Reproduce matched benchmarks', 'Run python benchmarks/comparison/run.py and the 40-bench regression suite.', '#methods', 'Benchmarks'],
        ['03', 'Verify SoC bus & routing', 'Inspect the 128 KiB memory map, 64-bit CLINT IRQ, and ECP5-25K Fmax seeds.', '#soc', 'SoC & timing']
      ]
    }
  };

  // Interactive morphing benchmark states
  const BENCH_MODES = {
    immediate: {
      clocks: 2053,
      stalls: '256 stalls',
      delta: 'Baseline · 1.600 CPI',
      pct: 100,
      lime: false,
      code: `lw   x3, 0(x0)\n<mark class="is-warn">add  x2, x2, x3   # stall ×256</mark>\naddi x1, x1, -1`
    },
    scheduled: {
      clocks: 1797,
      stalls: '0 stalls',
      delta: '−12.47% clocks · +14.25% throughput',
      pct: 87.53,
      lime: true,
      code: `lw   x3, 0(x0)\n<mark class="is-good">addi x1, x1, -1   # fills load slot</mark>\nadd  x2, x2, x3`
    }
  };

  // Interactive clickable C7 Team cards with role-based architectural credits (shared on Landing Page & Appendix B)
  const TEAM_MEMBERS = [
    {
      id: 'ag',
      initials: 'AG',
      name: 'Abdelrahman Gomaa',
      alias: 'AG',
      username: 'abdulrahman-111',
      github: 'https://github.com/abdulrahman-111',
      role: 'Lead Architect',
      lead: true,
      focus: 'Pipeline, Integration & Benchmarks',
      summary: 'Led the 5-stage pipeline architecture, system integration, and RTL benchmark study.',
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
      role: 'Lead Developer',
      lead: true,
      focus: 'Single-Cycle CPU & Guided Visualizer',
      summary: 'Led the interactive riscVisualizer desktop app and expanded single-cycle CPU.',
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
      role: 'Core Engineer',
      lead: false,
      focus: 'ALU & MiniOS Kernel Services',
      summary: 'Engineered the 32-bit arithmetic core and MiniOS kernel synchronization.',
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
      role: 'Systems Engineer',
      lead: false,
      focus: 'Fetch Path, Timer & Interrupts',
      summary: 'Engineered instruction fetch hardware and preemptive CLINT timer traps.',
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
      role: 'Systems Engineer',
      lead: false,
      focus: 'Control Unit, ImmGen & UART',
      summary: 'Engineered decode control hardware and the MiniOS serial console.',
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

  function avatarStackHtml(label = 'Engineered by the C7 Team') {
    return `<a class="avatar-stack" href="#people" aria-label="Meet the five C7 Team engineers" title="Built by the C7 Team: AG, Z7, Seif Haytham, Abdelrahman Essmat, Mohamed Allam">
      ${TEAM_MEMBERS.map(m => `<span class="mini-av">${m.initials}<img src="https://github.com/${m.username}.png?size=64" alt="" loading="lazy" decoding="async" onerror="this.remove()"></span>`).join('')}
      <span class="stack-lbl">${label}</span>
    </a>`;
  }

  function renderTeamCards(container) {
    if (!container) return;
    let selectedId = 'ag';
    const shell = document.createElement('div');
    shell.className = 'team-shell';
    shell.innerHTML = `
      <div class="team-banner">
        <h3>C7 Engineering Team</h3>
        <span class="team-thanks-pill">5 contributors · Hardware, RTL, Visualizer &amp; MiniOS · Select a member</span>
      </div>
      <div class="team-cards" role="tablist" aria-label="C7 Team members"></div>
      <div class="member-spotlight" role="tabpanel" aria-live="polite"></div>`;

    const cardsWrap = shell.querySelector('.team-cards');
    const spotWrap = shell.querySelector('.member-spotlight');

    function draw() {
      const active = TEAM_MEMBERS.find(m => m.id === selectedId) || TEAM_MEMBERS[0];
      cardsWrap.innerHTML = TEAM_MEMBERS.map(m => {
        const sel = m.id === active.id;
        return `<button type="button" class="member-card ${sel ? 'is-selected' : ''} ${m.lead ? 'is-featured' : ''}" role="tab" aria-selected="${sel}" data-member="${m.id}">
          <div class="member-card-top">
            ${avatarHtml(m)}
            <div class="member-id">
              <span class="member-name">${m.name}${m.alias ? ` · ${m.alias}` : ''}</span>
              <span class="member-handle">@${m.username}</span>
            </div>
          </div>
          <span class="member-tag ${m.lead ? 'is-lead' : ''}">${m.role}</span>
          <div class="member-focus">${m.focus}</div>
          <span class="member-cta">${sel ? 'Active ●' : 'Contributions ▸'}</span>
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
              <h4>${active.name}${active.alias ? ` (${active.alias})` : ''} <span class="spot-role-pill">${active.role}</span></h4>
              <p>${active.summary}</p>
            </div>
          </div>
          <a class="gh-handle" href="${active.github}" target="_blank" rel="noopener">@${active.username} ↗</a>
        </div>
        <ul class="contrib-list">${active.contributions.map(c => `<li>${c}</li>`).join('')}</ul>
        <div class="spotlight-links">
          <a class="gh-primary" href="${active.github}" target="_blank" rel="noopener">GitHub ↗</a>
          ${active.links.map(([label, href]) => `<a href="${href}">${label} ›</a>`).join('')}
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

  function buildPopoverHtml() {
    const items = [
      ['01', 'Getting started', 'Install, warmup & controls', '#start'],
      ['02', 'CPU architecture', '5 stages, Z7 & AG circuits', '#architecture'],
      ['03', 'Verilog RTL', 'Writeback, forwarding & hazards', '#rtl'],
      ['04', 'Pipeline & memory', 'Load-use stall & byte lanes', '#stall'],
      ['05', 'System on chip', 'Bus, GPIO, UART, Timer, MiniOS', '#soc'],
      ['06', 'Benchmarks', 'Matched RTL & ECP5 timing', '#methods'],
      ['A–B', 'Reference & team', 'Troubleshooting & C7 credits', '#support']
    ];
    return `
      <div class="nav-pop-grid">
        ${items.map(([n, t, d, href]) => `
          <a class="nav-pop-item" href="${href}">
            <span class="nav-pop-num">${n}</span>
            <span><strong>${t}</strong><small>${d}</small></span>
          </a>`).join('')}
      </div>
      <div class="nav-pop-foot">
        <a href="#start">Open all 21 chapters →</a>
        <a href="${PDF_URL}">${ICONS.pdf}<span>PDF (24 pp.)</span></a>
      </div>`;
  }

  function buildLandingHtml() {
    return `
      <div class="cx-wrap">
        <!-- 1. CODEX-MINIMALIST HERO -->
        <section class="cx-hero" aria-label="riscVisualizer overview">
          <div class="cx-hero-bg" aria-hidden="true">
            <div class="cx-dots"></div>
            <div class="cx-aurora cx-aurora-a"></div>
            <div class="cx-aurora cx-aurora-b"></div>
            <svg class="cx-beams" viewBox="0 0 1200 620" preserveAspectRatio="none">
              <path class="cx-beam b1" d="M 0 140 H 340 L 410 210 H 820 L 890 140 H 1200" fill="none"/>
              <path class="cx-beam b2" d="M 0 430 H 260 L 320 370 H 920 L 980 430 H 1200" fill="none"/>
              <path class="cx-beam b3" d="M 600 0 V 180 L 660 240 V 620" fill="none"/>
            </svg>
          </div>

          <div class="cx-hero-inner">
            <div class="cx-pill cx-blur-in" style="--d:0ms">
              <span class="cx-dot" aria-hidden="true"></span>
              <span>v1.0.1 · Windows x64 · Open RTL</span>
            </div>

            <h1 class="cx-h1 cx-blur-in" style="--d:70ms">
              See every cycle.<br><span class="cx-grad">RV32I, visualized.</span>
            </h1>

            <p class="cx-sub cx-blur-in" style="--d:140ms">
              Step through the C7 pipeline, circuits, Verilog RTL, and MiniOS live.
            </p>

            <div class="cx-cta-row cx-blur-in" style="--d:210ms">
              <a class="cx-btn cx-btn-primary" href="${EXE_URL}" aria-label="Download riscVisualizer for Windows x64">
                ${ICONS.download}<span>Download for Windows</span>
              </a>
              <a class="cx-btn cx-btn-secondary" href="#start">
                <span>Read the manual</span>${ICONS.arrowRight}
              </a>
            </div>

            <div class="cx-micro cx-blur-in" style="--d:260ms">
              <a href="${PDF_URL}">PDF (24 pp.)</a>
              <span>·</span>
              <a href="${RELEASE_URL}">Release notes</a>
              <span>·</span>
              <a href="${SHA_URL}">SHA-256</a>
              <span>·</span>
              <a href="${SIGNING_URL}">Signing</a>
            </div>

            <!-- Cinematic Full-Bleed Product Stage (No overlay clutter) -->
            <div class="cx-stage cx-blur-in cx-spotlight" style="--d:310ms" id="heroStage">
              <div class="cx-stage-chrome">
                <div class="cx-chrome-dots" aria-hidden="true"><span></span><span></span><span></span></div>
                <span class="cx-chrome-label" id="heroStageLabel">riscVisualizer · Pipeline</span>
                <div class="cx-chrome-right">
                  <a class="cx-chrome-link" id="heroStageLink" href="#start">Chapter ›</a>
                  <button type="button" class="cx-chrome-zoom" id="heroWinZoom" aria-label="Inspect full-size screenshot">${ICONS.zoom}</button>
                </div>
              </div>
              <div class="cx-stage-media">
                <img id="heroWinImg" src="${SHOWCASE_VIEWS[0].src}" alt="${SHOWCASE_VIEWS[0].alt}" width="1440" height="930" fetchpriority="high" decoding="async">
              </div>
              <div class="cx-stage-tabs" role="tablist" aria-label="Visualizer views">
                ${SHOWCASE_VIEWS.map((v, idx) => `
                  <button type="button" class="cx-tab ${idx === 0 ? 'is-active' : ''}" role="tab" aria-selected="${idx === 0}" data-view="${v.id}">
                    <span class="cx-tab-bar" aria-hidden="true"><i></i></span>
                    <strong>${v.label}</strong>
                    <span>${v.sub}</span>
                  </button>`).join('')}
              </div>
            </div>
          </div>
        </section>

        <!-- 2. LIVE 5-STAGE PIPELINE HARDWARE VISUAL -->
        <section class="cx-sec" aria-label="Live five-stage pipeline">
          <div class="cx-container">
            <div class="cx-head cx-reveal">
              <span class="cx-kicker">DATAPATH</span>
              <h2>Five stages. One clock.</h2>
              <p>Watch a load-use stall resolve via WB → EX forwarding.</p>
            </div>

            <div class="cx-pipe-card cx-reveal cx-spotlight" id="heroPipeCard">
              <div class="cx-pipe-top">
                <span class="cx-status is-caution" id="heroPipeStatus">HAZARD DETECTED</span>
                <div class="cx-pipe-btns">
                  <button type="button" class="cx-cyc" data-hero-cycle="5" aria-pressed="true">Cycle 5</button>
                  <button type="button" class="cx-cyc" data-hero-cycle="6" aria-pressed="false">Cycle 6</button>
                  <button type="button" class="cx-cyc" data-hero-cycle="7" aria-pressed="false">Cycle 7</button>
                  <button type="button" class="cx-cyc cx-cyc-play" id="heroPipeToggle" aria-pressed="true">❚❚ Auto</button>
                </div>
              </div>

              <div class="cx-pipe-grid" id="heroPipeStages"></div>

              <svg class="cx-fwd-svg" id="heroPipeSvg" viewBox="0 0 800 50" aria-hidden="true">
                <defs>
                  <marker id="cxFwdArr" markerWidth="7" markerHeight="7" refX="3.5" refY="3.5" orient="auto">
                    <path fill="currentColor" d="M0 0 L7 3.5 L0 7 Z"/>
                  </marker>
                </defs>
                <path class="cx-fwd-track" d="M 718 4 V 28 H 400 V 8" fill="none" stroke-width="2"/>
                <path class="cx-fwd-beam" d="M 718 4 V 28 H 400 V 8" fill="none" stroke-width="2.5" marker-end="url(#cxFwdArr)"/>
                <circle class="cx-fwd-pulse" r="4">
                  <animateMotion dur="1.3s" repeatCount="indefinite" path="M 718 4 V 28 H 400 V 8"/>
                </circle>
                <text x="559" y="44" class="cx-fwd-label">WB → EX BYPASS (x3 = 42)</text>
              </svg>

              <div class="cx-pipe-foot">
                <span id="heroPipeExplain" aria-live="polite"></span>
                <a href="#architecture">Explore datapath ${ICONS.arrowRight}</a>
              </div>
            </div>
          </div>
        </section>

        <!-- 3. FOUR SYNCHRONIZED LAYERS (MINIMALIST CARDS) -->
        <section class="cx-sec cx-sec-alt" aria-label="Four hardware layers">
          <div class="cx-container">
            <div class="cx-head cx-reveal">
              <span class="cx-kicker">ARCHITECTURE</span>
              <h2>From gates to OS.</h2>
              <p>Four views of one RV32I processor, verified end to end.</p>
            </div>

            <div class="cx-layers">
              <a class="cx-layer cx-reveal cx-spotlight" href="#guide">
                <div class="cx-layer-img"><img src="screenshots/visualizer/welcome.png" alt="Desktop simulator" width="1440" height="930" loading="lazy" decoding="async"></div>
                <div class="cx-layer-body">
                  <span class="cx-layer-num">01</span>
                  <h3>Simulator</h3>
                  <p>10 guided lessons · 512-cycle history</p>
                </div>
              </a>
              <a class="cx-layer cx-reveal cx-spotlight" style="--rd:70ms" href="#pipeline">
                <div class="cx-layer-img is-light-bg"><img src="screenshots/AGmain.png" alt="Logisim circuits" width="8352" height="4302" loading="lazy" decoding="async"></div>
                <div class="cx-layer-body">
                  <span class="cx-layer-num">02</span>
                  <h3>Logisim</h3>
                  <p>Z7 single-cycle &amp; AG 5-stage circuits</p>
                </div>
              </a>
              <a class="cx-layer cx-reveal cx-spotlight" style="--rd:140ms" href="#forward">
                <div class="cx-layer-img"><img src="screenshots/verilog/forwarding_unit.v.png" alt="Verilog RTL" width="1056" height="525" loading="lazy" decoding="async"></div>
                <div class="cx-layer-body">
                  <span class="cx-layer-num">03</span>
                  <h3>Verilog RTL</h3>
                  <p>Forwarding &amp; load-use interlock</p>
                </div>
              </a>
              <a class="cx-layer cx-reveal cx-spotlight" style="--rd:210ms" href="#kernel">
                <div class="cx-layer-img"><img src="screenshots/visualizer/tasks.png" alt="MiniOS SoC" width="1440" height="930" loading="lazy" decoding="async"></div>
                <div class="cx-layer-body">
                  <span class="cx-layer-num">04</span>
                  <h3>MiniOS SoC</h3>
                  <p>128 KiB RAM · UART · GPIO · CLINT</p>
                </div>
              </a>
            </div>
          </div>
        </section>

        <!-- 3.5 AUDIENCE WORKFLOWS (STUDENTS · DOCTORS & INSTRUCTORS · ENGINEERS) -->
        <section class="cx-sec" aria-label="Built for students, doctors, and engineers">
          <div class="cx-container">
            <div class="cx-aud-head cx-reveal">
              <div class="cx-head" style="margin-bottom:0">
                <span class="cx-kicker">BUILT FOR EVERY ROLE</span>
                <h2>Choose your track.</h2>
                <p id="audSubtitle">${AUDIENCE_TRACKS.students.subtitle}</p>
              </div>
              <div class="cx-seg cx-aud-tabs" role="tablist" aria-label="Choose audience role">
                <button type="button" class="cx-seg-btn is-active" role="tab" aria-selected="true" data-aud="students">Students</button>
                <button type="button" class="cx-seg-btn" role="tab" aria-selected="false" data-aud="doctors">Doctors &amp; Instructors</button>
                <button type="button" class="cx-seg-btn" role="tab" aria-selected="false" data-aud="engineers">Engineers</button>
              </div>
            </div>
            <div class="cx-aud-grid cx-reveal" id="audGrid" role="tabpanel" aria-live="polite"></div>
          </div>
        </section>

        <!-- 4. KINETIC BENCHMARK MORPH -->
        <section class="cx-sec cx-sec-alt" aria-label="Benchmark performance">
          <div class="cx-container">
            <div class="cx-head cx-reveal">
              <span class="cx-kicker">BENCHMARKS</span>
              <h2>Schedule out the stalls.</h2>
              <p>One swapped instruction removes 256 load-use stalls.</p>
            </div>

            <div class="cx-stats cx-reveal">
              <div class="cx-stat"><strong data-count-to="1.61" data-decimals="2" data-suffix="×">1.61×</strong><span>Projected speedup</span></div>
              <div class="cx-stat"><strong data-count-to="256" data-suffix="">256</strong><span>Stalls eliminated</span></div>
              <div class="cx-stat"><strong data-count-to="12.5" data-decimals="1" data-suffix="%">12.5%</strong><span>Fewer clocks</span></div>
            </div>

            <div class="cx-morph cx-reveal cx-spotlight" id="benchMorph">
              <div class="cx-morph-top">
                <div class="cx-seg" role="tablist" aria-label="Scheduling mode">
                  <button type="button" class="cx-seg-btn" data-bench="immediate" role="tab" aria-selected="false">Immediate use</button>
                  <button type="button" class="cx-seg-btn is-active" data-bench="scheduled" role="tab" aria-selected="true">Scheduled</button>
                </div>
                <a class="cx-morph-link" href="#results">Full benchmark study ${ICONS.arrowRight}</a>
              </div>

              <div class="cx-morph-grid">
                <pre class="cx-morph-code" id="morphCode">${BENCH_MODES.scheduled.code}</pre>
                <div class="cx-morph-meter">
                  <div class="cx-morph-nums">
                    <strong id="morphClocks">${BENCH_MODES.scheduled.clocks.toLocaleString()}</strong>
                    <span>clocks</span>
                    <em id="morphStalls" class="is-lime">${BENCH_MODES.scheduled.stalls}</em>
                  </div>
                  <div class="cx-morph-track">
                    <div class="cx-morph-fill is-lime" id="morphFill" style="width:87.53%"></div>
                  </div>
                  <div class="cx-morph-delta" id="morphDelta">${BENCH_MODES.scheduled.delta}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 5. C7 TEAM -->
        <section class="cx-sec" aria-label="C7 Team">
          <div class="cx-container cx-reveal">
            <div class="cx-head">
              <span class="cx-kicker">CREDITS</span>
              <h2>Engineered by the C7 Team.</h2>
              <p>Select any contributor to inspect subsystems, roles, and GitHub profiles.</p>
            </div>
            <div id="landingTeamHost"></div>
          </div>
        </section>

        <!-- 6. QUIET ICONIC CLOSING CTA -->
        <section class="cx-sec cx-sec-alt cx-close-sec" aria-label="Get started">
          <div class="cx-container cx-close-inner cx-reveal">
            <h2>Start tracing today.</h2>
            <p>Offline Windows simulator + 21-chapter web and PDF manual.</p>
            <div class="cx-cta-row">
              <a class="cx-btn cx-btn-primary" href="${EXE_URL}">${ICONS.download}<span>Download for Windows</span></a>
              <a class="cx-btn cx-btn-secondary" href="#start"><span>Open manual</span>${ICONS.arrowRight}</a>
            </div>
          </div>
        </section>

        <footer class="cx-footer">
          <div class="cx-container cx-footer-row">
            <div class="cx-footer-left">
              <a class="logo" href="#home"><img src="assets/c7.svg" alt=""><span>riscVisualizer</span></a>
              ${avatarStackHtml()}
            </div>
            <nav class="cx-footer-links" aria-label="Footer">
              <a href="#start">Manual</a>
              <a href="${PDF_URL}">PDF (24 pp.)</a>
              <a href="${PROJECT}">GitHub</a>
              <a href="${C7_ORIG_URL}">Original C7</a>
              <a href="#people">Team</a>
            </nav>
          </div>
        </footer>
      </div>`;
  }

  let viewMode = 'landing';
  let activeIx = 0;
  let activeId = 'start';
  let openGroups = new Set([0]);
  let treeScrollTop = 0;
  let focusChapter = true;

  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || '');
  const kbdHint = isMac ? '⌘K' : 'Ctrl K';

  // Mount unified Codex-minimalist shell immediately (Manual defaults to focused per-chapter pages)
  const ui = document.createElement('div');
  ui.id = 'course';
  ui.className = (document.documentElement.classList.contains('light') ? 'mode-landing' : 'night mode-landing') + ' manual-focus-chapter';
  ui.innerHTML = `
    <header class="site-header" role="banner">
      <div class="hdr-left">
        <button id="drawer" type="button" class="hdr-icon-btn" aria-label="Toggle navigation menu" aria-expanded="false">${ICONS.menu}</button>
        <a class="logo" href="#home" aria-label="riscVisualizer home">
          <img src="assets/c7.svg" alt="" width="28" height="22">
          <span>riscVisualizer</span>
        </a>
      </div>

      <nav class="codex-nav" id="codexNav" aria-label="Primary navigation">
        <span class="nav-glide" id="navGlide" aria-hidden="true"></span>
        <a id="navHome" href="#home" aria-current="page">Overview</a>
        <div class="nav-pop-wrap" id="navManualWrap">
          <a id="navManual" href="#start">Manual ${ICONS.chevron}</a>
          <div class="nav-popover" id="navPopover" role="menu" aria-label="Manual sections">${buildPopoverHtml()}</div>
        </div>
        <a id="navBench" href="#results">Benchmarks</a>
        <a id="navTeam" href="#people">Team</a>
      </nav>

      <div class="hdr-right">
        <button type="button" id="openPalette" class="hdr-search" aria-label="Search manual chapters">
          ${ICONS.search}
          <span class="hdr-search-text">Search</span>
          <kbd>${kbdHint}</kbd>
        </button>
        <button id="theme" type="button" class="hdr-icon-btn" data-icon-btn="theme" aria-label="Switch theme" title="Switch theme"></button>
        <a class="hdr-icon-btn hdr-gh" href="${PROJECT}" aria-label="Star riscVisualizer on GitHub" title="GitHub">
          ${ICONS.github}
        </a>
        <a class="hdr-dl" href="${EXE_URL}" aria-label="Download riscVisualizer for Windows x64">
          ${ICONS.download}<span class="dl-full">Download</span><span class="dl-short">Win</span>
        </a>
      </div>
      <div class="hdr-scroll-line" aria-hidden="true"><div class="hdr-scroll-fill" id="landingScrollFill"></div></div>
    </header>

    <div class="drawer-backdrop" id="drawerBackdrop" hidden></div>

    <nav class="mobile-nav-sheet" id="mobileNavSheet" aria-label="Mobile navigation" hidden>
      <a href="#home">Overview</a>
      <a href="#start">Full Manual (21 ch.)</a>
      <a href="#architecture">Pipeline stages</a>
      <a href="#results">Benchmarks</a>
      <a href="#people">C7 Team</a>
      <a href="${PDF_URL}">PDF (24 pp.)</a>
      <a href="${PROJECT}">GitHub ↗</a>
    </nav>

    <div class="landing-host" id="landingHost" tabindex="-1">${buildLandingHtml()}</div>

    <div class="work" id="manualWork">
      <aside class="outline" aria-label="Manual chapters">
        <div class="outline-top">
          <div class="count">Manual <span id="sideCount">1 / 21</span></div>
          <a class="back-home-link" href="#home">← Overview</a>
        </div>
        <div class="side-prog" aria-hidden="true"><i id="sideProgFill"></i></div>
        <div class="side-studied-row" id="sideStudiedRow" hidden>
          <span id="sideStudiedText">0 / 21 studied</span>
          <button type="button" id="resetStudiedBtn">Reset</button>
        </div>
        <div class="side-filter">
          <span class="side-filter-ico" aria-hidden="true">${ICONS.search}</span>
          <input id="courseSearch" type="search" placeholder="Filter 21 chapters…" aria-label="Filter chapter list">
          <button id="courseClear" type="button" class="clear-btn" aria-label="Clear sidebar filter" hidden>×</button>
        </div>
        <div class="mobileLinks">
          <a href="#home">Overview</a>
          <a href="#guide">Quick start</a>
          <a href="#results">Benchmarks</a>
          <a href="${PDF_URL}">PDF</a>
          <a href="#people">Team</a>
        </div>
        <div id="tree" tabindex="-1"></div>
        <div class="progress-box">
          <div class="side-keys" aria-hidden="true"><span><kbd>[</kbd> <kbd>]</kbd> Chapters</span><span><kbd>${kbdHint}</kbd> Search</span></div>
          ${avatarStackHtml('C7 Team')}
        </div>
      </aside>
      <div class="workspace-host">
        <div class="manual-host" id="manualHost" aria-label="Full technical manual">
          <div class="read-progress" aria-hidden="true"><div class="read-progress-fill" id="readProgressFill"></div></div>
          <div class="manual-pane" id="manualPane" tabindex="-1">
            <div class="manual-subbar" aria-label="Manual reading controls">
              <div class="manual-crumb" id="manualCrumb">
                <span class="crumb-grp">Getting started</span>
                <span class="crumb-sep" aria-hidden="true">›</span>
                <span class="crumb-cur">1.1 Introduction</span>
              </div>
              <div class="subbar-actions">
                <div class="mtoc-wrap">
                  <button type="button" id="mobileTocBtn" class="sub-ghost mtoc-trigger" aria-expanded="false" aria-controls="mobileToc">
                    <span>On this page</span>${ICONS.chevron}
                  </button>
                  <div class="mtoc-popover" id="mobileToc" hidden></div>
                </div>
                <span class="sub-sep mtoc-sep" aria-hidden="true"></span>
                <div class="sub-step-pair" role="group" aria-label="Step chapters">
                  <button type="button" id="prevChBtn" class="sub-ghost sub-icon" aria-label="Previous chapter" title="Previous chapter ([)">${ICONS.chevLeft}</button>
                  <button type="button" id="nextChBtn" class="sub-ghost sub-icon" aria-label="Next chapter" title="Next chapter (])">${ICONS.chevRight}</button>
                </div>
                <span class="sub-sep" aria-hidden="true"></span>
                <button type="button" id="fontCycleBtn" class="sub-ghost sub-aa" aria-pressed="false" aria-label="Cycle text size" title="Text size: 100% (click to cycle)">Aa</button>
                <button type="button" id="manualFocusBtn" class="sub-ghost" aria-pressed="false" title="Switch to continuous scroll across all 21 chapters">
                  <span>All 21</span>
                </button>
                <button type="button" id="focusBtn" class="sub-ghost sub-icon focus-btn" aria-pressed="false" aria-label="Hide chapter sidebar" title="Hide chapter sidebar">
                  ${ICONS.sidebar}
                </button>
              </div>
            </div>
          </div>
          <aside class="manual-toc" id="manualToc" aria-label="On this page"></aside>
          <button type="button" class="back-to-top" id="backToTop" hidden>↑ Top</button>
        </div>
      </div>
    </div>`;

  document.body.prepend(ui);
  document.body.classList.add('js-unified', 'reading');

  const manualPane = ui.querySelector('#manualPane');
  const landingHost = ui.querySelector('#landingHost');
  const mobileNavSheet = ui.querySelector('#mobileNavSheet');
  const drawerBackdrop = ui.querySelector('#drawerBackdrop');
  if (mainEl && manualPane) manualPane.appendChild(mainEl);

  renderTeamCards(document.getElementById('landingTeamHost'));
  renderTeamCards(document.getElementById('manualTeamHost'));
  C7.applyFontScale();

  // Warm-preload remaining showcase screenshots after idle for zero-flicker tab transitions
  if (typeof requestIdleCallback === 'function') {
    requestIdleCallback(() => SHOWCASE_VIEWS.slice(1).forEach(v => { const im = new Image(); im.src = v.src; }));
  } else {
    setTimeout(() => SHOWCASE_VIEWS.slice(1).forEach(v => { const im = new Image(); im.src = v.src; }), 1200);
  }

  const el = sel => ui.querySelector(sel);
  const search = el('#courseSearch');
  const clearSearchBtn = el('#courseClear');
  const treeEl = el('#tree');
  const codexNav = el('#codexNav');
  const navGlide = el('#navGlide');
  const navManualWrap = el('#navManualWrap');
  const landingScrollFill = el('#landingScrollFill');
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  C7.applyTheme(C7.store.get('c7theme', 'night') === 'light' ? 'light' : 'night');

  // --- Gliding Active Nav Indicator ---
  function moveNavGlide(instant = false) {
    if (!codexNav || !navGlide) return;
    const active = codexNav.querySelector('a[aria-current="page"]');
    if (!active || getComputedStyle(codexNav).display === 'none') {
      navGlide.style.opacity = '0';
      return;
    }
    const navRect = codexNav.getBoundingClientRect();
    const actRect = active.getBoundingClientRect();
    if (!actRect.width) return;
    if (instant) navGlide.style.transition = 'none';
    navGlide.style.width = `${actRect.width}px`;
    navGlide.style.transform = `translateX(${actRect.left - navRect.left}px)`;
    navGlide.style.opacity = '1';
    if (instant) requestAnimationFrame(() => { navGlide.style.transition = ''; });
  }
  addEventListener('resize', () => moveNavGlide(true));

  // Manual quick-jump hover popover (desktop)
  let popCloseTimer = null;
  if (navManualWrap) {
    navManualWrap.addEventListener('mouseenter', () => {
      clearTimeout(popCloseTimer);
      navManualWrap.classList.add('is-open');
    });
    navManualWrap.addEventListener('mouseleave', () => {
      popCloseTimer = setTimeout(() => navManualWrap.classList.remove('is-open'), 140);
    });
    navManualWrap.addEventListener('focusin', () => navManualWrap.classList.add('is-open'));
    navManualWrap.addEventListener('focusout', e => {
      if (!navManualWrap.contains(e.relatedTarget)) navManualWrap.classList.remove('is-open');
    });
  }

  // --- Mouse-Tracking Radial Spotlight Glow on Cards, Hero Stage & Chapter Pager ---
  if (!reduceMotion) {
    ui.addEventListener('pointermove', e => {
      const card = e.target.closest('.cx-spotlight');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(1)}px`);
      card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(1)}px`);
    }, { passive: true });
  }

  // --- Landing Header Scroll Progress Hairline ---
  landingHost.addEventListener('scroll', () => {
    if (!landingScrollFill) return;
    const max = Math.max(1, landingHost.scrollHeight - landingHost.clientHeight);
    const ratio = Math.min(1, Math.max(0, landingHost.scrollTop / max));
    landingScrollFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }, { passive: true });

  // --- Auto-Advancing Cinematic Showcase with Progress Bars ---
  let showcaseIdx = 0;
  let showcaseTimer = null;
  let showcasePaused = false;

  function selectShowcase(idxOrId, resetTimer = true) {
    const idx = typeof idxOrId === 'number'
      ? (idxOrId + SHOWCASE_VIEWS.length) % SHOWCASE_VIEWS.length
      : Math.max(0, SHOWCASE_VIEWS.findIndex(v => v.id === idxOrId));
    showcaseIdx = idx;
    const view = SHOWCASE_VIEWS[idx];
    const img = el('#heroWinImg');
    if (img && img.getAttribute('src') !== view.src) {
      img.classList.add('is-swapping');
      setTimeout(() => {
        img.src = view.src;
        img.alt = view.alt;
        img.classList.remove('is-swapping');
      }, 130);
    }
    const lbl = el('#heroStageLabel');
    const lnk = el('#heroStageLink');
    if (lbl) lbl.textContent = `riscVisualizer · ${view.label}`;
    if (lnk) lnk.href = view.href;

    ui.querySelectorAll('.cx-tab').forEach((tab, i) => {
      const active = i === idx;
      tab.classList.remove('is-active');
      tab.setAttribute('aria-selected', String(active));
      if (active) {
        void tab.offsetWidth;
        tab.classList.add('is-active');
      }
    });

    if (resetTimer) restartShowcaseTimer();
  }

  function restartShowcaseTimer() {
    clearInterval(showcaseTimer);
    if (reduceMotion || showcasePaused) return;
    showcaseTimer = setInterval(() => {
      if (viewMode === 'landing' && !document.hidden) {
        selectShowcase(showcaseIdx + 1, false);
      }
    }, 4600);
  }

  const heroStage = el('#heroStage');
  if (heroStage) {
    heroStage.addEventListener('mouseenter', () => {
      showcasePaused = true;
      heroStage.classList.add('is-paused');
      clearInterval(showcaseTimer);
    });
    heroStage.addEventListener('mouseleave', () => {
      showcasePaused = false;
      heroStage.classList.remove('is-paused');
      restartShowcaseTimer();
    });
  }
  restartShowcaseTimer();

  // --- Live 5-Stage Pipeline Telemetry ---
  const heroPipeStages = el('#heroPipeStages');
  const heroPipeStatus = el('#heroPipeStatus');
  const heroPipeExplain = el('#heroPipeExplain');
  const heroPipeSvg = el('#heroPipeSvg');
  const heroPipeToggle = el('#heroPipeToggle');
  let heroCycleIdx = 0;
  let heroAutoPlay = !reduceMotion;
  let heroTimer = null;

  function renderHeroPipe(idx) {
    heroCycleIdx = idx;
    const frame = HERO_TRACE[idx] || HERO_TRACE[0];
    if (heroPipeStatus) {
      heroPipeStatus.textContent = frame.status;
      heroPipeStatus.className = `cx-status ${frame.statusClass}`;
    }
    if (heroPipeStages) {
      heroPipeStages.innerHTML = frame.stages.map((st, sIdx) => `
        <div class="cx-stage-box ${st.state}">
          <span class="cx-st-code">${st.code}</span>
          <strong class="cx-st-ins">${st.ins}</strong>
          <span class="cx-st-sub">${st.sub}</span>
        </div>
        ${sIdx < 4 ? '<span class="cx-st-wire" aria-hidden="true"><i></i></span>' : ''}
      `).join('');
    }
    if (heroPipeSvg) heroPipeSvg.classList.toggle('is-firing', frame.fwd);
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

  // --- Interactive Audience Track Selector (Students / Doctors & Instructors / Engineers) ---
  function renderAudience(key = 'students') {
    const track = AUDIENCE_TRACKS[key] || AUDIENCE_TRACKS.students;
    const sub = el('#audSubtitle');
    const grid = el('#audGrid');
    if (sub) sub.textContent = track.subtitle;
    if (grid) {
      grid.style.animation = 'none';
      void grid.offsetWidth;
      grid.style.animation = '';
      grid.innerHTML = track.steps.map(([num, title, desc, href, cta]) => `
        <a class="cx-aud-card cx-spotlight" href="${href}">
          <span class="cx-aud-num">${num}</span>
          <h3>${title}</h3>
          <p>${desc}</p>
          <span class="cx-aud-cta">${cta} ${ICONS.arrowRight}</span>
        </a>`).join('');
    }
    ui.querySelectorAll('[data-aud]').forEach(btn => {
      const act = btn.dataset.aud === key;
      btn.classList.toggle('is-active', act);
      btn.setAttribute('aria-selected', String(act));
    });
  }
  renderAudience('students');

  // --- Interactive Morphing Benchmark Switcher with Rolling Counter ---
  let currentClocksVal = BENCH_MODES.scheduled.clocks;
  let clocksRaf = 0;

  function setBenchMode(key) {
    const m = BENCH_MODES[key] || BENCH_MODES.scheduled;
    const code = el('#morphCode');
    const clocks = el('#morphClocks');
    const stalls = el('#morphStalls');
    const fill = el('#morphFill');
    const delta = el('#morphDelta');
    if (code) code.innerHTML = m.code;
    if (clocks) {
      cancelAnimationFrame(clocksRaf);
      const from = currentClocksVal;
      const to = m.clocks;
      if (reduceMotion || from === to) {
        currentClocksVal = to;
        clocks.textContent = to.toLocaleString();
      } else {
        const t0 = performance.now();
        const dur = 420;
        const step = now => {
          const p = Math.min(1, (now - t0) / dur);
          const ease = 1 - Math.pow(1 - p, 3);
          const v = Math.round(from + (to - from) * ease);
          currentClocksVal = v;
          clocks.textContent = v.toLocaleString();
          if (p < 1) clocksRaf = requestAnimationFrame(step);
        };
        clocksRaf = requestAnimationFrame(step);
      }
    }
    if (stalls) {
      stalls.textContent = m.stalls;
      stalls.className = m.lime ? 'is-lime' : 'is-warn';
    }
    if (fill) {
      fill.style.width = `${m.pct}%`;
      fill.classList.toggle('is-lime', m.lime);
    }
    if (delta) delta.textContent = m.delta;
    ui.querySelectorAll('[data-bench]').forEach(b => {
      const act = b.dataset.bench === key;
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', String(act));
    });
  }

  // --- Scroll Reveal & Kinetic Counter Animations ---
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
    const duration = 950;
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

  const cxReveals = [...landingHost.querySelectorAll('.cx-reveal')];
  if (reduceMotion || typeof IntersectionObserver === 'undefined') {
    cxReveals.forEach(n => n.classList.add('in-view'));
  } else {
    const cxObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in-view');
        entry.target.querySelectorAll('[data-count-to]').forEach(animateCounter);
        cxObs.unobserve(entry.target);
      });
    }, { root: landingHost, threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    cxReveals.forEach(n => cxObs.observe(n));
  }

  // --- Manual Outline & Navigation ---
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

  function syncTopNav(instant = false) {
    const isHome = viewMode === 'landing';
    const isBench = !isHome && ['methods', 'results', 'bench', 'clocks'].includes(activeId);
    const isTeam = !isHome && activeId === 'people';
    const isManual = !isHome && !isBench && !isTeam;
    el('#navHome').setAttribute('aria-current', isHome ? 'page' : 'false');
    el('#navManual').setAttribute('aria-current', isManual ? 'page' : 'false');
    el('#navBench').setAttribute('aria-current', isBench ? 'page' : 'false');
    el('#navTeam').setAttribute('aria-current', isTeam ? 'page' : 'false');
    requestAnimationFrame(() => moveNavGlide(instant));
  }

  function syncCrumb() {
    const crumb = el('#manualCrumb');
    const grpIdx = groups.findIndex(([, a, b]) => activeIx >= a && activeIx < b);
    const grpName = grpIdx >= 0 ? groups[grpIdx][0] : 'Manual';
    const num = chapterNums[activeIx] ? `${chapterNums[activeIx]} ` : '';
    if (crumb) {
      crumb.innerHTML = `<span class="crumb-grp">${grpName}</span><span class="crumb-sep" aria-hidden="true">›</span><span class="crumb-cur">${num}${labels[activeIx] || ''}</span>`;
    }
    const sideCount = el('#sideCount');
    if (sideCount) sideCount.textContent = `${activeIx + 1} / ${chapters.length}`;
    const sideProg = el('#sideProgFill');
    if (sideProg) sideProg.style.width = `${Math.round(((activeIx + 1) / Math.max(1, chapters.length)) * 100)}%`;
    const prevBtn = el('#prevChBtn');
    const nextBtn = el('#nextChBtn');
    if (prevBtn) {
      prevBtn.disabled = activeIx <= 0;
      prevBtn.title = activeIx > 0 ? `Previous: ${labels[activeIx - 1]} ([)` : 'First chapter';
    }
    if (nextBtn) {
      nextBtn.disabled = activeIx >= chapters.length - 1;
      nextBtn.title = activeIx < chapters.length - 1 ? `Next: ${labels[activeIx + 1]} (])` : 'Last chapter';
    }
  }

  function stepChapter(delta) {
    const next = activeIx + delta;
    if (next < 0 || next >= chapters.length) return;
    location.hash = `#${chapters[next].id}`;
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
          const isDone = C7.studied.has(cid);
          const excerpt = rawTerm ? findExcerpt(chapters[i].textContent, terms) : '';
          return `<a class="${isCur ? 'selected' : ''} ${isDone ? 'is-done' : ''}" href="#${cid}" aria-current="${isCur ? 'location' : 'false'}">
            <span class="ch-num">${chapterNums[i] || '•'}</span><span class="ch-lbl">${labels[i]}</span>${isDone ? '<span class="ch-done" aria-label="Studied">✓</span>' : ''}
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

  function syncStudiedUi() {
    const cnt = C7.studied.get().size;
    const row = el('#sideStudiedRow');
    const txt = el('#sideStudiedText');
    if (row) row.hidden = cnt === 0;
    if (txt) txt.textContent = `${cnt} / ${chapters.length} studied`;
    renderOutline();
  }
  C7.studied.subscribe(syncStudiedUi);
  syncStudiedUi();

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
    },
    el('#mobileToc')
  );

  // Recent chapters history for Command Palette
  let recentIds = [];
  try {
    const savedRecent = JSON.parse(C7.store.get('c7recent', '[]'));
    if (Array.isArray(savedRecent)) recentIds = savedRecent.filter(id => chapters.some(c => c.id === id)).slice(0, 4);
  } catch {}
  function recordRecent(id) {
    if (!chapters.some(c => c.id === id)) return;
    recentIds = [id, ...recentIds.filter(x => x !== id)].slice(0, 4);
    C7.store.set('c7recent', JSON.stringify(recentIds));
  }

  // --- Command Palette (Ctrl K / ⌘ K) ---
  const palette = document.getElementById('cmdPalette');
  const cmdInput = document.getElementById('cmdInput');
  const cmdList = document.getElementById('cmdList');
  const cmdClear = document.getElementById('cmdClear');
  const cmdClose = document.getElementById('cmdClose');
  let cmdIndex = 0;
  let cmdResults = [];
  let paletteOpener = null;

  const QUICK_ACTIONS = [
    { id: '__home', href: '#home', title: 'Overview · Landing page', group: 'Quick jump', text: 'home overview landing hero showcase' },
    { id: '__pdf', href: PDF_URL, external: true, title: 'PDF technical manual (24 pp.)', group: 'Download', text: 'pdf manual print book 24 pages download' },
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
    const recentItems = !terms.length ? recentIds.map(id => {
      const it = chapterItems.find(c => c.id === id);
      return it ? { ...it, group: 'Recent' } : null;
    }).filter(Boolean) : [];
    const seenIds = new Set(recentItems.map(r => r.id));
    const allItems = [...recentItems, ...QUICK_ACTIONS, ...chapterItems.filter(c => !seenIds.has(c.id))];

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
    if (item.external) window.open(item.href, '_blank', 'noopener');
    else location.hash = item.href;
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

  // --- Routing: empty / # / #home ALWAYS opens Landing Page directly ---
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
    navManualWrap?.classList.remove('is-open');
    if (mobileNavSheet) mobileNavSheet.hidden = true;
    if (drawerBackdrop) drawerBackdrop.hidden = true;
    const mtoc = el('#mobileToc');
    if (mtoc) mtoc.hidden = true;
    el('#mobileTocBtn')?.setAttribute('aria-expanded', 'false');
    el('#drawer')?.setAttribute('aria-expanded', 'false');
  }

  function navigate(instant = false) {
    const route = resolveRoute(location.hash);
    const modeChanged = viewMode !== route.mode;
    viewMode = route.mode;
    closeDrawers();

    ui.classList.toggle('mode-landing', viewMode === 'landing');
    ui.classList.toggle('mode-manual', viewMode === 'manual');

    if (viewMode === 'landing') {
      syncTopNav(instant);
      landingHost.scrollTo({ top: 0, behavior: instant ? 'auto' : 'smooth' });
      if (landingScrollFill) landingScrollFill.style.transform = 'scaleX(0)';
      document.title = 'riscVisualizer · RV32I processor simulator & technical manual';
      return;
    }

    const prevIx = activeIx;
    activeId = route.id;
    activeIx = Math.max(0, chapters.findIndex(c => c.id === route.id));
    recordRecent(route.id);
    const grpIdx = groups.findIndex(([, a, b]) => activeIx >= a && activeIx < b);
    if (grpIdx >= 0) openGroups.add(grpIdx);
    syncTopNav(instant);
    syncCrumb();
    renderOutline();
    const rawAnchor = location.hash.startsWith('#/') ? '' : location.hash.slice(1);
    const subTarget = rawAnchor && rawAnchor !== route.id ? rawAnchor : null;
    const jumpInstant = focusChapter || instant || modeChanged || Math.abs(activeIx - prevIx) > 3;
    C7.scrollToManualSection(route.id, jumpInstant, subTarget);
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
    if (a.matches('.cx-tab')) {
      selectShowcase(a.dataset.view, true);
      return;
    }
    if (a.matches('[data-aud]')) {
      renderAudience(a.dataset.aud);
      return;
    }
    if (a.matches('[data-bench]')) {
      setBenchMode(a.dataset.bench);
      return;
    }
    if (a.id === 'fontCycleBtn') { C7.stepFontScale(1); return; }
    if (a.id === 'mobileTocBtn') {
      const pop = el('#mobileToc');
      if (pop) {
        const willOpen = pop.hidden;
        pop.hidden = !willOpen;
        a.setAttribute('aria-expanded', String(willOpen));
      }
      return;
    }
    if (a.id === 'resetStudiedBtn') { C7.studied.clear(); return; }
    if (a.id === 'heroWinZoom') {
      const v = SHOWCASE_VIEWS[showcaseIdx];
      const items = SHOWCASE_VIEWS.map(s => ({ src: s.src, alt: `${s.label} — ${s.sub}` }));
      C7.openLightbox(v.src, `${v.label} — ${v.sub}`, a, items, showcaseIdx);
      return;
    }
    if (a.id === 'prevChBtn') { stepChapter(-1); return; }
    if (a.id === 'nextChBtn') { stepChapter(1); return; }
    if (a.id === 'openPalette') { openPalette(a); return; }
    if (a.id === 'manualFocusBtn') {
      focusChapter = !focusChapter;
      ui.classList.toggle('manual-focus-chapter', focusChapter);
      a.setAttribute('aria-pressed', String(!focusChapter));
      a.querySelector('span').textContent = focusChapter ? 'All 21' : 'Single';
      a.title = focusChapter ? 'Switch to continuous scroll across all 21 chapters' : 'Return to focused single-chapter view';
      C7.scrollToManualSection(activeId, true);
      return;
    }
    if (a.id === 'drawer') {
      if (viewMode === 'landing') {
        const willOpen = mobileNavSheet.hidden;
        mobileNavSheet.hidden = !willOpen;
        if (drawerBackdrop) drawerBackdrop.hidden = !willOpen;
        a.setAttribute('aria-expanded', String(willOpen));
      } else {
        const open = ui.classList.toggle('browse');
        if (drawerBackdrop) drawerBackdrop.hidden = !open;
        a.setAttribute('aria-expanded', String(open));
        if (open) search.focus();
      }
      return;
    }
    if (a.id === 'focusBtn') {
      const focused = ui.classList.toggle('focus-mode');
      a.setAttribute('aria-pressed', String(focused));
      a.setAttribute('aria-label', focused ? 'Show chapter sidebar' : 'Hide chapter sidebar');
      a.title = focused ? 'Show chapter sidebar' : 'Hide chapter sidebar';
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
    if (a.closest('#mobileNavSheet, #tree, #navPopover') && a.matches('a')) {
      closeDrawers();
    }
  };

  drawerBackdrop?.addEventListener('click', closeDrawers);
  document.addEventListener('click', e => {
    const pop = el('#mobileToc');
    if (pop && !pop.hidden && !e.target.closest('.mtoc-wrap')) {
      pop.hidden = true;
      el('#mobileTocBtn')?.setAttribute('aria-expanded', 'false');
    }
  });
  el('#heroWinImg')?.addEventListener('click', () => {
    const v = SHOWCASE_VIEWS[showcaseIdx];
    const items = SHOWCASE_VIEWS.map(s => ({ src: s.src, alt: `${s.label} — ${s.sub}` }));
    C7.openLightbox(v.src, `${v.label} — ${v.sub}`, el('#heroWinZoom'), items, showcaseIdx);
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
      return;
    }
    const tag = (e.target && e.target.tagName) || '';
    if (viewMode === 'manual' && !e.ctrlKey && !e.metaKey && !e.altKey && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) {
      if (e.key === '[') { e.preventDefault(); stepChapter(-1); }
      else if (e.key === ']') { e.preventDefault(); stepChapter(1); }
    }
  });

  addEventListener('hashchange', () => navigate(false));
  navigate(true);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => moveNavGlide(true));
  }
})();
