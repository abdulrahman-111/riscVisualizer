/* riscVisualizer: Codex-minimalist Landing Page, gliding navigation + chapter popover, Full Manual reader, and C7 Team */
(() => {
  const C7 = window.C7;
  const DATA = window.C7_DATA;
  const REL = DATA.RELEASE;
  const REPO = REL.repo;
  const PROJECT = REL.projectUrl;
  const VERSION = REL.version;
  const EXE_URL = REL.exeUrl;
  const RELEASE_URL = REL.releaseUrl;
  const SHA_URL = REL.shaUrl;
  const SIGNING_URL = REL.signingUrl;
  const SIGNING_STATUS = REL.signingStatus;
  const C7_ORIG_URL = REL.c7OrigUrl;
  const PDF_URL = REL.pdfUrl;

  const mainEl = document.getElementById('main-content');
  const chapters = [...document.querySelectorAll('main section')];
  const chapterIds = chapters.map(c => c.id);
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
    play: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    github: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.02c-3.34.73-4.04-1.61-4.04-1.61a3.18 3.18 0 0 0-1.33-1.76c-1.09-.74.08-.73.08-.73a2.52 2.52 0 0 1 1.84 1.24 2.55 2.55 0 0 0 3.49 1 2.56 2.56 0 0 1 .76-1.61c-2.67-.3-5.47-1.33-5.47-5.93a4.64 4.64 0 0 1 1.24-3.22 4.31 4.31 0 0 1 .12-3.18s1.01-.32 3.3 1.23a11.38 11.38 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23a4.31 4.31 0 0 1 .12 3.18 4.64 4.64 0 0 1 1.24 3.22c0 4.61-2.81 5.63-5.48 5.92a2.86 2.86 0 0 1 .82 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 12 .5Z"/></svg>',
    star: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="13 6 19 12 13 18"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>',
    chevLeft: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>',
    chevRight: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>',
    pdf: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
    sidebar: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>',
    link: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    zoom: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>'
  };

  // Bespoke hardware & systems SVG icons for each team member's contributions
  const DOMAIN_ICONS = {
    pipeline: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="4" height="10" rx="1"/><rect x="10" y="7" width="4" height="10" rx="1"/><rect x="18" y="7" width="4" height="10" rx="1"/><line x1="6" y1="12" x2="10" y2="12"/><line x1="14" y1="12" x2="18" y2="12"/></svg>',
    branch: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M6 8.5v7M8.5 6h5a4.5 4.5 0 0 1 4.5 4.5v0M18 8.5v1.5a4 4 0 0 1-4 4H8.5"/></svg>',
    lab: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6M10 3v6l-4.5 8.5A2 2 0 0 0 7.2 20.5h9.6a2 2 0 0 0 1.7-3L14 9V3"/><line x1="7.5" y1="14.5" x2="16.5" y2="14.5"/></svg>',
    gauge: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/><circle cx="12" cy="14" r="1.5"/></svg>',
    memory: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="14" rx="2"/><line x1="4" y1="10" x2="20" y2="10"/><line x1="4" y1="14" x2="20" y2="14"/><line x1="10" y1="5" x2="10" y2="19"/></svg>',
    chip: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="0.6"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>',
    studio: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/><path d="M6 11l3-3 3 3 4-4 2 2"/></svg>',
    gpio: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="6" rx="3"/><circle cx="16" cy="8" r="1.5" fill="currentColor"/><rect x="3" y="13" width="18" height="6" rx="3"/><circle cx="8" cy="16" r="1.5" fill="currentColor"/></svg>',
    alu: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h14l-5 8 5 8H4l5-8z"/></svg>',
    decode: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h4l3 6-3 6H4"/><line x1="11" y1="12" x2="20" y2="12"/><polyline points="17 9 20 12 17 15"/></svg>',
    sync: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/></svg>',
    shield: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>',
    fetch: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    mux: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>',
    timer: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><polyline points="12 9 12 13 15 15"/><line x1="9" y1="2" x2="15" y2="2"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    imm: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="6" height="12" rx="1.5"/><rect x="15" y="6" width="6" height="12" rx="1.5"/><path d="M9 12h6M12 9l3 3-3 3"/></svg>',
    control: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2" fill="currentColor"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2" fill="currentColor"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="11" cy="18" r="2" fill="currentColor"/></svg>',
    terminal: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="7 9 10.5 12 7 15"/><line x1="13" y1="15" x2="17" y2="15"/></svg>'
  };

  // Auto-advancing desktop app preview views with crisp named chapter destinations
  const SHOWCASE_VIEWS = [
    {
      id: 'rate',
      label: 'Pipeline',
      sub: '36 clocks · 16 squares',
      src: 'screenshots/visualizer/rate.png',
      alt: 'Desktop simulator preview: Pipeline fundamentals showing 16 squares summed in 36 clocks',
      href: '#start',
      destLabel: 'Read: Pipeline basics ›'
    },
    {
      id: 'hazard',
      label: 'Hazards',
      sub: 'Cycle 5 · Interlock',
      src: 'screenshots/visualizer/pipeline.png',
      alt: 'Desktop simulator preview: Cycle 5 load-use hazard detector active before stall increments',
      href: '#stall',
      destLabel: 'Read: Load-use stall ›'
    },
    {
      id: 'memory',
      label: 'Memory',
      sub: 'Byte & halfword lanes',
      src: 'screenshots/visualizer/memory.png',
      alt: 'Desktop simulator preview: Little-endian byte and halfword stores in RAM lanes',
      href: '#memory',
      destLabel: 'Read: Memory lanes ›'
    },
    {
      id: 'io',
      label: 'Peripherals',
      sub: 'GPIO switches & UART',
      src: 'screenshots/visualizer/gpio.png',
      alt: 'Desktop simulator preview: GPIO board mirror mode showing switches and LED registers',
      href: '#io',
      destLabel: 'Read: GPIO & UART ›'
    },
    {
      id: 'minios',
      label: 'MiniOS',
      sub: 'CLINT IRQ · Preemptive',
      src: 'screenshots/visualizer/tasks.png',
      alt: 'Desktop simulator preview: MiniOS Tasks view showing bundled operating system scheduler state',
      href: '#kernel',
      destLabel: 'Read: MiniOS boot ›'
    }
  ];

  const HERO_TRACE = DATA.TRACE_FRAMES;

  // Derived benchmark & timing comparisons from the single versioned dataset
  const SCHED_DELTA = DATA.deriveSchedulingDelta();
  const SCHED_WL = DATA.BENCHMARKS.find(b => b.id === 'scheduled');
  const IMMED_WL = DATA.BENCHMARKS.find(b => b.id === 'immediate');
  const FPGA_MEDIAN_CMP = DATA.computeClockComparison(
    SCHED_WL,
    DATA.FPGA_TIMING.singleMedianMhz,
    DATA.FPGA_TIMING.pipeMedianMhz
  );

  // Audience tracks: Students · Instructors · Engineers (international naming, concrete outcomes)
  const AUDIENCE_TRACKS = {
    students: {
      label: 'Students',
      subtitle: 'Computer Architecture & ECE — go from predicting one stall to booting MiniOS.',
      steps: [
        ['01', 'Predict the sum before Cycle 7', 'Step through Cycles 5–7 in the live trace and explain why x4 reaches 84 after one stall.', '#architecture/trace/5', 'Open Cycle 5 trace'],
        ['02', 'Run the warmup & memory labs', 'Check x1–x5 = 10..50 in the Windows simulator, then verify little-endian LB, LBU, and SH stores.', '#guide', 'Quick start'],
        ['03', 'Master hazards & hardware terms', 'Mark chapters studied as you go and tap inline definitions for CPI, flushE, and mepc.', '#stall', 'Lab 1: Load-use stall']
      ]
    },
    instructors: {
      label: 'Instructors',
      subtitle: 'University Faculty & TAs — designed for live lectures, timing demos, and lab rubrics.',
      steps: [
        ['01', 'Run a 60-second stall prediction', 'Share a paused Cycle-6 link, ask what happens next, then reveal Cycle 7 to separate the bubble from the held ADD.', '#architecture/trace/6', 'Open Cycle 6 trace'],
        ['02', 'Prove T = Cycles × Period live', 'Toggle Same frequency vs. ECP5 median to show why a single-cycle core wins until the clock ratio passes 1.40×.', '#clocks', 'Clock explorer'],
        ['03', 'Grade with exact lab checkpoints', 'Pipeline fundamentals: halfway checkpoint x2 = 1,496 (cycle 36, 16 squares) and final x2 = 11,440 (cycle 68, 32 squares); plus x4 = 84 (1 stall).', '#start', 'Checkpoints & PDF']
      ]
    },
    engineers: {
      label: 'Engineers',
      subtitle: 'RTL, FPGA & Embedded — reproduce all 10 paired simulations and inspect synthesizable Verilog.',
      steps: [
        ['01', 'Reproduce the five matched workloads', 'Run python benchmarks/comparison/run.py — all 10 simulations pass and Scheduled sum eliminates 256 stalls.', '#methods', 'Reproduce benchmarks'],
        ['02', 'Audit forwarding & interlock RTL', 'Verify MEM-before-WB bypass priority in PipeLined_RTL/forwarding_unit.v and stall control in hazard_detection_unit.v.', '#forward', 'Forwarding RTL'],
        ['03', 'Inspect SoC bus & ECP5 routing', 'Review the 128 KiB RAM map, 64-bit CLINT timer IRQ, and 3-seed ECP5-25K Fmax projections.', '#soc', 'SoC & timing']
      ]
    }
  };

  // Interactive morphing benchmark states (derived from DATA.BENCHMARKS)
  const BENCH_MODES = {
    immediate: {
      name: 'Immediate use',
      clocks: IMMED_WL.pipeCycles,
      stalls: `${IMMED_WL.loadStalls} load-use stalls`,
      detail: `Selected variant · ${IMMED_WL.retired.toLocaleString()} retired · ${SCHED_DELTA.immediateCpi.toFixed(3)} CPI`,
      pct: 100,
      lime: false,
      code: `lw   x3, 0(x0)\n<mark class="is-warn">add  x2, x2, x3   # stall ×${IMMED_WL.loadStalls}</mark>\naddi x1, x1, -1`
    },
    scheduled: {
      name: 'Scheduled',
      clocks: SCHED_WL.pipeCycles,
      stalls: `${SCHED_WL.loadStalls} load-use stalls`,
      detail: `Selected variant · ${SCHED_WL.retired.toLocaleString()} retired · ${SCHED_DELTA.scheduledCpi.toFixed(3)} CPI`,
      pct: +((SCHED_WL.pipeCycles / IMMED_WL.pipeCycles) * 100).toFixed(2),
      lime: true,
      code: `lw   x3, 0(x0)\n<mark class="is-good">addi x1, x1, -1   # fills load slot</mark>\nadd  x2, x2, x3`
    }
  };

  // Interactive clickable C7 Team cards with distinct architect specializations, domain icons & unified 3D emblems
  const TEAM_MEMBERS = [
    {
      id: 'ag',
      emblem: 'ag',
      cardIcon: 'pipeline',
      initials: 'AG',
      firstName: 'Abdelrahman',
      name: 'Abdelrahman Gomaa',
      alias: 'AG',
      username: 'abdulrahman-111',
      github: 'https://github.com/abdulrahman-111',
      role: 'Chief Pipeline & Performance Architect',
      lead: true,
      focus: '5-Stage Pipeline · Integration · RTL Benchmarks',
      summary: 'Took C7 from a single-cycle datapath to a 5-stage pipelined processor — uniting branch-equality logic, system integration, Pipeline Lab, and matched RTL/FPGA performance studies.',
      contributions: [
        { icon: 'pipeline', title: '5-Stage Logisim & Verilog Pipeline', detail: 'Architected the AG five-stage pipeline circuit and pipelined RV32I Verilog RTL core.' },
        { icon: 'branch', title: 'Branch-Equality & Integration', detail: 'Built branch-equality comparison logic and integrated the original processor datapath.' },
        { icon: 'lab', title: 'Pipeline Lab & UART Demo', detail: 'Created the original Pipeline Lab exploration flow and interactive UART demonstration.' },
        { icon: 'gauge', title: 'RTL Benchmarks & ECP5 Timing', detail: 'Engineered the 5-workload paired benchmark suite and Lattice ECP5-25K timing study.' }
      ],
      links: [['Pipelined circuit', '#pipeline'], ['Measured results', '#results'], ['Scheduling', '#bench']]
    },
    {
      id: 'z7',
      emblem: 'z7',
      cardIcon: 'studio',
      initials: 'Z7',
      firstName: 'Ziad',
      name: 'Ziad Ahmed',
      alias: 'Z7',
      username: 'Ziad-7',
      github: 'https://github.com/Ziad-7',
      role: 'Chief Visualizer & Datapath Storage Architect',
      lead: true,
      focus: 'Desktop Studio · Register File · Z7 CPU',
      summary: 'Built the processor’s architectural storage (register file and data memory), expanded the Z7 single-cycle CPU, and turned live Verilator signals into the riscVisualizer desktop studio.',
      contributions: [
        { icon: 'memory', title: 'Register File & Data Memory', detail: 'Designed the 32-register file, byte-addressed data memory, and expanded Z7 Logisim CPU.' },
        { icon: 'chip', title: 'Single-Cycle Verilog RTL', detail: 'Co-developed and verified the standalone single-cycle RV32I Verilog implementation.' },
        { icon: 'studio', title: 'riscVisualizer Desktop Studio', detail: 'Created the interactive desktop app with 10 guided lessons and 512-cycle history.' },
        { icon: 'gpio', title: 'GPIO Board & Audio Feedback', detail: 'Built interactive switch/LED board controls and clock-edge sound cues.' }
      ],
      links: [['Single-cycle circuit', '#single'], ['Controls & history', '#controls'], ['Memory operations', '#memory']]
    },
    {
      id: 'seif',
      emblem: 'sh',
      cardIcon: 'alu',
      initials: 'SH',
      firstName: 'Seif',
      name: 'Seif Haytham',
      alias: 'SH',
      username: 'SEIF-HAYTHAM',
      github: 'https://github.com/SEIF-HAYTHAM',
      role: 'Arithmetic Core & Kernel Concurrency Architect',
      lead: false,
      focus: '32-Bit ALU · Operation Decoder · MiniOS Sync',
      summary: 'Engineered the processor’s execution heart — the 32-bit ALU and RV32I operation decoder — alongside MiniOS kernel services and task synchronization.',
      contributions: [
        { icon: 'alu', title: '32-Bit Arithmetic Logic Unit', detail: 'Designed the ALU executing every arithmetic, shift, and bitwise RV32I operation.' },
        { icon: 'decode', title: 'RV32I Operation Decoder', detail: 'Mapped funct3 and funct7 instruction fields cleanly into ALU control codes.' },
        { icon: 'sync', title: 'MiniOS Kernel Synchronization', detail: 'Engineered kernel services and inter-task synchronization queues for MiniOS.' },
        { icon: 'shield', title: 'Forwarding Datapath Verification', detail: 'Verified execution-stage arithmetic bypass paths across dependent chains.' }
      ],
      links: [['Single-cycle RTL', '#rtl'], ['Forwarding', '#forward'], ['MiniOS boot', '#kernel']]
    },
    {
      id: 'essmat',
      emblem: 'ae',
      cardIcon: 'timer',
      initials: 'AE',
      firstName: 'Abdelrahman',
      name: 'Abdelrahman Essmat',
      alias: 'AE',
      username: 'abdelrahmanessmat10',
      github: 'https://github.com/abdelrahmanessmat10',
      role: 'Fetch, CLINT Timing & Trap Systems Architect',
      lead: false,
      focus: 'PC & Fetch · 64-Bit CLINT · Timer IRQs',
      summary: 'Engineered instruction delivery (Program Counter, ROM, and datapath multiplexers) and the 64-bit CLINT timer trap path that preempts running software cleanly.',
      contributions: [
        { icon: 'fetch', title: 'Program Counter & Instruction Fetch', detail: 'Built sequential and redirect PC selection alongside instruction memory.' },
        { icon: 'mux', title: 'Datapath Multiplexers', detail: 'Designed core datapath muxes routing ALU operands and writeback buses.' },
        { icon: 'timer', title: '64-Bit CLINT Machine Timer', detail: 'Engineered memory-mapped mtime and mtimecmp deadline comparison hardware.' },
        { icon: 'bolt', title: 'Preemptive Machine Traps', detail: 'Implemented timer interrupts, mepc/mcause capture, and MRET trap return.' }
      ],
      links: [['Timer interrupts', '#timer'], ['System architecture', '#soc'], ['Pipelined circuit', '#pipeline']]
    },
    {
      id: 'allam',
      emblem: 'ma',
      cardIcon: 'terminal',
      initials: 'MA',
      firstName: 'Mohamed',
      name: 'Mohamed Allam',
      alias: 'MA',
      username: 'mohammedwagih2004-creator',
      github: 'https://github.com/mohammedwagih2004-creator',
      role: 'Instruction Decode & Serial I/O Systems Architect',
      lead: false,
      focus: 'ImmGen (I/S/B/U/J) · Control Unit · Virtual UART',
      summary: 'Engineered the decode front end that translates raw 32-bit machine words into immediates and control signals, plus the MiniOS virtual UART driver and serial console.',
      contributions: [
        { icon: 'imm', title: 'RV32I Immediate Generator', detail: 'Reconstructed sign-extended immediates across all I, S, B, U, and J formats.' },
        { icon: 'control', title: 'Main Control Unit', detail: 'Translated RV32I opcodes into branch, memory, ALU, and writeback controls.' },
        { icon: 'terminal', title: 'Virtual UART & Serial Console', detail: 'Engineered the 0x10000000 UART driver and interactive MiniOS terminal.' },
        { icon: 'shield', title: 'End-to-End I/O Validation', detail: 'Verified interactive serial traffic and memory offset decoding across tests.' }
      ],
      links: [['GPIO & UART', '#io'], ['Memory operations', '#memory'], ['Troubleshooting', '#support']]
    }
  ];
  const TEAM_IDS = TEAM_MEMBERS.map(m => m.id);

  function avatarHtml(m) {
    return `<span class="member-avatar" aria-hidden="true">${m.initials}<img src="https://github.com/${m.username}.png?size=128" alt="" loading="lazy" decoding="async" onerror="this.remove()"></span>`;
  }

  function avatarStackHtml(label = 'Made by the C7 Team') {
    return `<a class="avatar-stack" href="#people" aria-label="Meet the five C7 Team engineers" title="Made by the C7 Team: AG, Z7, Seif Haytham, Abdelrahman Essmat, Mohamed Allam">
      ${TEAM_MEMBERS.map(m => `<span class="mini-av">${m.initials}<img src="https://github.com/${m.username}.png?size=64" alt="" loading="lazy" decoding="async" onerror="this.remove()"></span>`).join('')}
      <span class="stack-lbl">${label}</span>
    </a>`;
  }

  const teamControllers = {};

  function renderTeamCards(container, scope = 'landing') {
    if (!container) return null;
    let selectedId = 'ag';
    const panelId = `team-panel-${scope}`;
    const shell = document.createElement('div');
    shell.className = 'team-shell';
    shell.innerHTML = `
      <div class="team-banner">
        <div class="team-banner-brand">
          <canvas class="emblem3d-canvas emblem3d-banner" data-emblem3d="c7" data-emblem-interactive="true" width="84" height="62" role="img" aria-label="C7 Team 3D logo"></canvas>
          <div>
            <h3>Made by the C7 Team</h3>
            <span class="team-thanks-pill">5 specialized architects · Hardware, RTL, Visualizer &amp; MiniOS</span>
          </div>
        </div>
      </div>
      <div class="team-cards" role="tablist" aria-label="C7 Team members"></div>
      <div class="member-spotlight" id="${panelId}" role="tabpanel" aria-live="polite" tabindex="-1"></div>`;

    const cardsWrap = shell.querySelector('.team-cards');
    const spotWrap = shell.querySelector('.member-spotlight');

    function draw() {
      const active = TEAM_MEMBERS.find(m => m.id === selectedId) || TEAM_MEMBERS[0];
      const activeTabId = `team-tab-${scope}-${active.id}`;
      spotWrap.setAttribute('aria-labelledby', activeTabId);

      cardsWrap.innerHTML = TEAM_MEMBERS.map(m => {
        const sel = m.id === active.id;
        const tabId = `team-tab-${scope}-${m.id}`;
        const fIcon = DOMAIN_ICONS[m.cardIcon] || DOMAIN_ICONS.chip;
        return `<button type="button" id="${tabId}" class="member-card ${sel ? 'is-selected' : ''} ${m.lead ? 'is-featured' : ''}" role="tab" aria-selected="${sel}" aria-controls="${panelId}" tabindex="${sel ? '0' : '-1'}" data-member="${m.id}">
          <div class="member-card-top">
            <span class="member-emblem-wrap" aria-hidden="true">
              <canvas class="emblem3d-canvas emblem3d-card" data-emblem3d="${m.emblem}" width="56" height="46"></canvas>
            </span>
            <div class="member-id">
              <span class="member-name">${m.name}</span>
              <span class="member-handle">@${m.username}</span>
            </div>
          </div>
          <span class="member-tag ${m.lead ? 'is-lead' : ''}">${m.role}</span>
          <div class="member-focus"><span class="member-focus-ico" aria-hidden="true">${fIcon}</span><span>${m.focus}</span></div>
          <span class="member-cta">${sel ? 'Selected' : 'Inspect work ▸'}</span>
        </button>`;
      }).join('');

      spotWrap.style.animation = 'none';
      void spotWrap.offsetWidth;
      spotWrap.style.animation = '';

      spotWrap.innerHTML = `
        <div class="spotlight-layout">
          <div class="spotlight-stage">
            <canvas class="emblem3d-canvas emblem3d-spot" data-emblem3d="${active.emblem}" data-emblem-interactive="true" width="156" height="124" role="img" aria-label="${active.initials} 3D monogram for ${active.name}"></canvas>
            <span class="spotlight-stage-cap">${active.initials}</span>
          </div>
          <div class="spotlight-main">
            <div class="spotlight-head">
              <div class="spotlight-who">
                ${avatarHtml(active)}
                <div>
                  <h4>${active.name} <span class="spot-alias">${active.initials}</span></h4>
                  <span class="spot-role-pill">${active.role}</span>
                </div>
              </div>
              <div class="spotlight-head-actions">
                <a class="gh-handle" href="${active.github}" target="_blank" rel="noopener">${ICONS.github}<span>@${active.username}</span><span aria-hidden="true">↗</span></a>
                <button type="button" class="spot-icon-btn" data-copy-member="${active.id}" aria-label="Share link to ${active.name}" title="Share profile link">${ICONS.link}</button>
              </div>
            </div>
            <p class="spotlight-summary">${active.summary}</p>
            <ul class="contrib-list">
              ${active.contributions.map(c => `
                <li class="contrib-tile">
                  <span class="contrib-ico" aria-hidden="true">${DOMAIN_ICONS[c.icon] || DOMAIN_ICONS.chip}</span>
                  <div class="contrib-body">
                    <strong>${c.title}</strong>
                    <span>${c.detail}</span>
                  </div>
                </li>`).join('')}
            </ul>
            <div class="spotlight-links">
              ${active.links.map(([label, href]) => `<a class="spot-ch-link" href="${href}">${ICONS.book}<span>${label}</span><span aria-hidden="true">›</span></a>`).join('')}
            </div>
          </div>
        </div>`;

      window.C7_3D?.mountAll(shell);
    }

    function selectMember(id, opts = {}) {
      if (!TEAM_IDS.includes(id)) return;
      selectedId = id;
      draw();
      if (opts.focusTab) {
        cardsWrap.querySelector(`[data-member="${selectedId}"]`)?.focus();
      }
      if (opts.syncUrl && scope === 'manual' && location.hash.startsWith('#people')) {
        try { history.replaceState(null, '', `#people/${selectedId}`); } catch {}
      }
    }

    cardsWrap.onclick = e => {
      const btn = e.target.closest('[data-member]');
      if (!btn) return;
      selectMember(btn.dataset.member, { focusTab: true, syncUrl: true });
    };
    cardsWrap.addEventListener('keydown', e => {
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const idx = TEAM_MEMBERS.findIndex(m => m.id === selectedId);
      let next = idx;
      if (e.key === 'ArrowRight') next = (idx + 1) % TEAM_MEMBERS.length;
      else if (e.key === 'ArrowLeft') next = (idx - 1 + TEAM_MEMBERS.length) % TEAM_MEMBERS.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = TEAM_MEMBERS.length - 1;
      selectMember(TEAM_MEMBERS[next].id, { focusTab: true, syncUrl: true });
    });

    spotWrap.addEventListener('click', async e => {
      const copyBtn = e.target.closest('[data-copy-member]');
      if (!copyBtn) return;
      const url = location.href.split('#')[0] + `#people/${copyBtn.dataset.copyMember}`;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(url);
        } else {
          const ta = document.createElement('textarea');
          ta.value = url;
          ta.style.cssText = 'position:fixed;opacity:0;left:-9999px';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        }
      } catch {}
      copyBtn.innerHTML = ICONS.check;
      copyBtn.classList.add('is-copied');
      clearTimeout(copyBtn._t);
      copyBtn._t = setTimeout(() => {
        copyBtn.innerHTML = ICONS.link;
        copyBtn.classList.remove('is-copied');
      }, 1600);
    });

    draw();
    container.innerHTML = '';
    container.append(shell);
    return { selectMember, getSelected: () => selectedId };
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
        <!-- 1. HERO -->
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
            <div class="cx-hero-emblem cx-blur-in" style="--d:0ms">
              <canvas class="emblem3d-canvas emblem3d-hero" data-emblem3d="c7" data-emblem-interactive="true" width="128" height="92" role="img" aria-label="C7 processor 3D logo"></canvas>
            </div>

            <div class="cx-pill cx-blur-in" style="--d:40ms">
              <span class="cx-dot" aria-hidden="true"></span>
              <span>${VERSION} · Windows x64 · Open RV32I RTL</span>
            </div>

            <h1 class="cx-h1 cx-blur-in" style="--d:70ms">
              See how a RISC-V processor<br><span class="cx-grad">executes an instruction.</span>
            </h1>

            <p class="cx-sub cx-blur-in" style="--d:140ms">
              Step through a live pipeline stall in your browser — or download the offline Windows simulator for ten guided lessons, custom HEX programs, and 512-cycle signal history.
            </p>

            <div class="cx-cta-row cx-hero-ctas cx-blur-in" style="--d:210ms">
              <button type="button" class="cx-btn cx-btn-try" id="tryPipelineBtn">
                ${ICONS.play}<span>Try the pipeline</span>
              </button>
              <a class="cx-btn cx-btn-primary cx-btn-dl" href="${EXE_URL}" aria-label="Download riscVisualizer ${VERSION} for Windows x64 (unsigned build)">
                ${ICONS.download}<span>Download for Windows x64</span>
              </a>
              <a class="cx-btn cx-btn-secondary" href="#start">
                <span>Read the manual</span>${ICONS.arrowRight}
              </a>
            </div>

            <div class="cx-micro cx-blur-in" style="--d:260ms">
              <span>${VERSION}</span>
              <span>·</span>
              <span class="cx-micro-status">${SIGNING_STATUS}</span>
              <span>·</span>
              <a href="${PDF_URL}">PDF (24 pp.)</a>
              <span>·</span>
              <a href="${RELEASE_URL}">Release notes</a>
              <span>·</span>
              <a href="${SHA_URL}">SHA-256</a>
              <span>·</span>
              <a href="${SIGNING_URL}">Signing policy</a>
            </div>

            <!-- Desktop App Preview Stage -->
            <div class="cx-stage cx-blur-in cx-spotlight" style="--d:310ms" id="heroStage">
              <div class="cx-stage-chrome">
                <div class="cx-chrome-dots" aria-hidden="true"><span></span><span></span><span></span></div>
                <span class="cx-chrome-label" id="heroStageLabel">Desktop preview · ${SHOWCASE_VIEWS[0].label}</span>
                <div class="cx-chrome-right">
                  <a class="cx-chrome-link" id="heroStageLink" href="${SHOWCASE_VIEWS[0].href}">${SHOWCASE_VIEWS[0].destLabel}</a>
                  <button type="button" class="cx-chrome-zoom" id="heroWinZoom" aria-label="Inspect full-size screenshot">${ICONS.zoom}</button>
                </div>
              </div>
              <div class="cx-stage-media">
                <img id="heroWinImg" src="${SHOWCASE_VIEWS[0].src}" alt="${SHOWCASE_VIEWS[0].alt}" width="1440" height="930" fetchpriority="high" decoding="async">
              </div>
              <div class="cx-stage-tabs" role="tablist" aria-label="Desktop simulator preview views">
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
        <section class="cx-sec" id="pipelineDemoSec" aria-labelledby="pipelineDemoHeading">
          <div class="cx-container">
            <div class="cx-head cx-reveal">
              <span class="cx-kicker">LIVE BROWSER TRACE · LOAD-USE STALL</span>
              <h2 id="pipelineDemoHeading" tabindex="-1">Five stages. One clock edge at a time.</h2>
              <p>A load computes its RAM address in Execute, but data arrives one stage later. Pick a cycle to freeze the pipeline and see why ADD waits — and how forwarding rescues it.</p>
            </div>

            <div class="cx-pipe-card cx-reveal cx-spotlight" id="heroPipeCard">
              <div class="cx-pipe-top">
                <div class="cx-pipe-meta">
                  <span class="cx-cyc-lbl" id="heroPipeCycleLbl">Cycle 5 · Selected</span>
                  <span class="cx-status is-caution" id="heroPipeStatus">HAZARD DETECTED</span>
                </div>
                <div class="cx-pipe-btns" role="group" aria-label="Pipeline trace cycles">
                  <button type="button" class="cx-cyc" data-hero-cycle="5" aria-pressed="true">Cycle 5</button>
                  <button type="button" class="cx-cyc" data-hero-cycle="6" aria-pressed="false">Cycle 6</button>
                  <button type="button" class="cx-cyc" data-hero-cycle="7" aria-pressed="false">Cycle 7</button>
                  <button type="button" class="cx-cyc cx-cyc-play" id="heroPipeToggle" aria-pressed="false">▸ Play</button>
                </div>
              </div>

              <div class="cx-pipe-prompt" id="heroPipePrompt"></div>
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
                <div class="cx-pipe-foot-actions">
                  <button type="button" class="cx-pipe-copy" id="heroCopyCycleBtn">${ICONS.link}<span>Copy this cycle</span></button>
                  <a id="heroExploreLink" href="#architecture/trace/5">Explore datapath ${ICONS.arrowRight}</a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 3. FOUR HARDWARE LAYERS -->
        <section class="cx-sec cx-sec-alt" aria-label="Four hardware layers">
          <div class="cx-container">
            <div class="cx-head cx-reveal">
              <span class="cx-kicker">ARCHITECTURE</span>
              <h2>From logic gates to an operating system.</h2>
              <p>Follow one RV32I processor across four views: ten guided lessons, hand-checked Logisim circuits, tested Verilog RTL, and a preemptive MiniOS demo. <a class="cx-inline-link" href="#results">Reproduced RTL results ›</a> · <a class="cx-inline-link" href="#pipeline">Manual Logisim checks ›</a></p>
            </div>

            <div class="cx-layers">
              <article class="cx-layer cx-reveal cx-spotlight">
                <a class="cx-layer-media-link" href="#guide" aria-label="Open Simulator quick start">
                  <div class="cx-layer-img"><img src="screenshots/visualizer/welcome.png" alt="Desktop simulator welcome screen" width="1440" height="930" loading="lazy" decoding="async"></div>
                </a>
                <div class="cx-layer-body">
                  <span class="cx-layer-num">01</span>
                  <h3><a href="#guide">Simulator</a></h3>
                  <p>10 guided lessons &amp; 512-cycle history tested against the bundled Verilator engine.</p>
                  <div class="cx-layer-links">
                    <a href="#guide">Quick start ›</a>
                  </div>
                </div>
              </article>

              <article class="cx-layer cx-reveal cx-spotlight" style="--rd:70ms">
                <a class="cx-layer-media-link" href="#pipeline" aria-label="Open Logisim pipeline chapter">
                  <div class="cx-layer-img is-light-bg is-contain"><img src="screenshots/pipe-Hazard_Detection_Unit.png" alt="Logisim load-use hazard detector showing RS1_D, RD_E, MemRead_E and LoadUSE_STALL" width="1920" height="1180" loading="lazy" decoding="async"></div>
                </a>
                <div class="cx-layer-body">
                  <span class="cx-layer-num">02</span>
                  <h3><a href="#pipeline">Logisim</a></h3>
                  <p>Hazard detector preview (checked by hand in Logisim-evolution 5.0.0 alongside Z7 &amp; AG CPUs).</p>
                  <div class="cx-layer-links">
                    <a href="#pipeline">Circuit guide ›</a>
                    <a href="screenshots/AGmain.png" target="_blank" rel="noopener">Open full circuit image ↗</a>
                  </div>
                </div>
              </article>

              <article class="cx-layer cx-reveal cx-spotlight" style="--rd:140ms">
                <div class="cx-layer-code-box" aria-label="Forwarding unit Verilog excerpt">
                  <div class="cx-layer-code-head">PipeLined_RTL/forwarding_unit.v</div>
                  <pre class="cx-layer-pre"><code>assign operandAE = (rs1E == 0) ? 0 :
  (writesM &amp;&amp; rdM == rs1E) ? (memReadM ? data1E : resultM) :
  (writesW &amp;&amp; rdW == rs1E) ? resultW : data1E;</code></pre>
                </div>
                <div class="cx-layer-body">
                  <span class="cx-layer-num">03</span>
                  <h3><a href="#forward">Verilog RTL</a></h3>
                  <p>Look for <code>writesM</code> before <code>writesW</code>: the younger Memory stage wins forwarding priority. Covered by 40 automated RTL runs.</p>
                  <div class="cx-layer-links">
                    <a href="#forward">Forwarding chapter ›</a>
                    <a href="${PROJECT}/blob/main/Hardware/PipeLined_RTL/forwarding_unit.v" target="_blank" rel="noopener">Source on GitHub ↗</a>
                  </div>
                </div>
              </article>

              <article class="cx-layer cx-reveal cx-spotlight" style="--rd:210ms">
                <a class="cx-layer-media-link" href="#kernel" aria-label="Open MiniOS SoC chapter">
                  <div class="cx-layer-img"><img src="screenshots/visualizer/tasks.png" alt="MiniOS Tasks view showing preemptive scheduler state" width="1440" height="930" loading="lazy" decoding="async"></div>
                </a>
                <div class="cx-layer-body">
                  <span class="cx-layer-num">04</span>
                  <h3><a href="#kernel">MiniOS SoC</a></h3>
                  <p>128 KiB RAM, virtual UART, GPIO &amp; 64-bit CLINT timer verified through cycle 858,124.</p>
                  <div class="cx-layer-links">
                    <a href="#kernel">MiniOS boot ›</a>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <!-- 3.5 AUDIENCE WORKFLOWS (STUDENTS · INSTRUCTORS · ENGINEERS) -->
        <section class="cx-sec" aria-label="Built for students, instructors, and engineers">
          <div class="cx-container">
            <div class="cx-aud-head cx-reveal">
              <div class="cx-head" style="margin-bottom:0">
                <span class="cx-kicker">BUILT FOR EVERY ROLE</span>
                <h2>Pick your starting point.</h2>
                <p id="audSubtitle">${AUDIENCE_TRACKS.students.subtitle}</p>
              </div>
              <div class="cx-seg cx-aud-tabs" role="tablist" aria-label="Choose audience role">
                <button type="button" class="cx-seg-btn is-active" role="tab" aria-selected="true" data-aud="students">Students</button>
                <button type="button" class="cx-seg-btn" role="tab" aria-selected="false" data-aud="instructors">Instructors</button>
                <button type="button" class="cx-seg-btn" role="tab" aria-selected="false" data-aud="engineers">Engineers</button>
              </div>
            </div>
            <div class="cx-aud-grid cx-reveal" id="audGrid" role="tabpanel" aria-live="polite"></div>
          </div>
        </section>

        <!-- 4. BENCHMARK COMPARISONS (EXPLICITLY SEPARATED BASELINES) -->
        <section class="cx-sec cx-sec-alt" aria-label="Benchmark performance">
          <div class="cx-container">
            <div class="cx-head cx-reveal">
              <span class="cx-kicker">MEASURED CYCLES VS. PROJECTED TIMING</span>
              <h2>Eliminate 256 stalls by moving one instruction.</h2>
              <p>Two questions, two baselines: instruction scheduling compares two loop orders on the same pipeline, while projected speedup compares single-cycle and pipelined cores at estimated FPGA clock speeds.</p>
            </div>

            <div class="cx-compare-pair cx-reveal">
              <article class="cx-compare-card cx-spotlight">
                <div class="cx-compare-kicker">INSTRUCTION SCHEDULING · SAME PIPELINE · MEASURED IN SIMULATION</div>
                <div class="cx-compare-metrics">
                  <div><strong>−${SCHED_DELTA.clockSavingsPct.toFixed(2)}%</strong><span>fewer clocks (${IMMED_WL.pipeCycles.toLocaleString()} → ${SCHED_WL.pipeCycles.toLocaleString()})</span></div>
                  <div><strong>+${SCHED_DELTA.throughputGainPct.toFixed(2)}%</strong><span>higher throughput (same frequency)</span></div>
                </div>
                <p>Placing the independent decrement between <code>lw</code> and <code>add</code> removes all <strong>${SCHED_DELTA.stallsSaved} load-use stalls</strong>. Both loops retire 1,283 instructions and compute the exact same sum, 32,896.</p>
                <a class="cx-compare-link" href="#bench">Inspect instruction scheduling ${ICONS.arrowRight}</a>
              </article>

              <article class="cx-compare-card cx-spotlight">
                <div class="cx-compare-kicker">PROCESSOR COMPARISON · ESTIMATED FPGA TIMING (ECP5-25K MEDIAN)</div>
                <div class="cx-compare-metrics">
                  <div><strong>${FPGA_MEDIAN_CMP.speedup.toFixed(2)}×</strong><span>projected speedup (scheduled sum)</span></div>
                  <div><strong>${FPGA_MEDIAN_CMP.scUs.toFixed(2)} → ${FPGA_MEDIAN_CMP.plUs.toFixed(2)} µs</strong><span>single-cycle @ ${DATA.FPGA_TIMING.singleMedianMhz} MHz vs. pipeline @ ${DATA.FPGA_TIMING.pipeMedianMhz} MHz</span></div>
                </div>
                <p>At equal clock frequencies the 1,283-cycle single-cycle core always finishes first; the pipeline pulls ahead once its clock frequency exceeds 1.40× the single-cycle rate.</p>
                <a class="cx-compare-link" href="#clocks">Explore clock assumptions ${ICONS.arrowRight}</a>
              </article>
            </div>

            <div class="cx-morph cx-reveal cx-spotlight" id="benchMorph">
              <div class="cx-morph-top">
                <div class="cx-seg" role="tablist" aria-label="Sum loop scheduling variant">
                  <button type="button" class="cx-seg-btn" data-bench="immediate" role="tab" aria-selected="false">Immediate use</button>
                  <button type="button" class="cx-seg-btn is-active" data-bench="scheduled" role="tab" aria-selected="true">Scheduled</button>
                </div>
                <a class="cx-morph-link" href="#results">All 5 matched workloads ${ICONS.arrowRight}</a>
              </div>

              <div class="cx-morph-grid">
                <pre class="cx-morph-code" id="morphCode">${BENCH_MODES.scheduled.code}</pre>
                <div class="cx-morph-meter">
                  <div class="cx-morph-nums">
                    <strong id="morphClocks">${BENCH_MODES.scheduled.clocks.toLocaleString()}</strong>
                    <span>pipeline clocks</span>
                    <em id="morphStalls" class="is-lime">${BENCH_MODES.scheduled.stalls}</em>
                  </div>
                  <div class="cx-morph-track">
                    <div class="cx-morph-fill is-lime" id="morphFill" style="width:${BENCH_MODES.scheduled.pct}%"></div>
                  </div>
                  <div class="cx-morph-delta" id="morphDetail">${BENCH_MODES.scheduled.detail}</div>
                  <div class="cx-morph-savings">
                    <strong>Savings from scheduling (same pipeline):</strong> Immediate ${IMMED_WL.pipeCycles.toLocaleString()} → Scheduled ${SCHED_WL.pipeCycles.toLocaleString()} clocks · −${SCHED_DELTA.stallsSaved} stalls · −${SCHED_DELTA.clockSavingsPct.toFixed(2)}% clocks · +${SCHED_DELTA.throughputGainPct.toFixed(2)}% throughput
                  </div>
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
              <h2>Made by the C7 Team.</h2>
              <p>Five engineers across digital circuits, Verilog RTL, desktop visualization, and MiniOS. Select any contributor to inspect their subsystems and links.</p>
            </div>
            <div id="landingTeamHost"></div>
          </div>
        </section>

        <!-- 6. CLOSING CTA -->
        <section class="cx-sec cx-sec-alt cx-close-sec" aria-label="Get started">
          <div class="cx-container cx-close-inner cx-reveal">
            <h2>Ready to trace every clock edge?</h2>
            <p>Download the offline Windows x64 simulator (${VERSION}, ${SIGNING_STATUS.toLowerCase()}) or study all 21 chapters right in your browser.</p>
            <div class="cx-cta-row">
              <a class="cx-btn cx-btn-primary" href="${EXE_URL}">${ICONS.download}<span>Download for Windows x64</span></a>
              <a class="cx-btn cx-btn-secondary" href="#start"><span>Open manual</span>${ICONS.arrowRight}</a>
              <a class="cx-btn cx-btn-star" href="${PROJECT}" target="_blank" rel="noopener">${ICONS.star}<span>Star on GitHub</span><span class="star-count-pill" data-gh-stars hidden></span></a>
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
        <a class="hdr-star" href="${PROJECT}" target="_blank" rel="noopener" aria-label="Star riscVisualizer on GitHub" title="Star repo on GitHub">
          ${ICONS.github}${ICONS.star}<span class="hdr-star-label">Star repo</span><span class="star-count-pill" data-gh-stars hidden></span>
        </a>
        <a class="hdr-dl" href="${EXE_URL}" aria-label="Download riscVisualizer ${VERSION} for Windows x64 (unsigned build)">
          ${ICONS.download}<span class="dl-full">Windows x64</span><span class="dl-short">Win x64</span>
        </a>
      </div>
      <div class="hdr-scroll-line" aria-hidden="true"><div class="hdr-scroll-fill" id="landingScrollFill"></div></div>
    </header>

    <div class="drawer-backdrop" id="drawerBackdrop" hidden></div>

    <nav class="mobile-nav-sheet" id="mobileNavSheet" aria-label="Mobile navigation" hidden>
      <a href="#home">Overview</a>
      <a href="#architecture/trace/5">Try pipeline trace</a>
      <a href="#start">Full Manual (21 ch.)</a>
      <a href="#results">Benchmarks</a>
      <a href="#people">C7 Team</a>
      <a href="${PDF_URL}">PDF (24 pp.)</a>
      <a href="${EXE_URL}">Download Windows x64</a>
      <a href="${PROJECT}">GitHub ↗</a>
    </nav>

    <div class="landing-host" id="landingHost" tabindex="-1">${buildLandingHtml()}</div>

    <div class="work" id="manualWork">
      <aside class="outline" aria-label="Manual chapters">
        <div class="outline-top">
          <div class="count"><span class="count-pos" id="sideCount">Chapter 1 of 21</span></div>
          <a class="back-home-link" href="#home">← Overview</a>
        </div>
        <div class="side-studied-box">
          <div class="side-studied-row" id="sideStudiedRow">
            <span id="sideStudiedText">0 of 21 studied</span>
            <button type="button" id="resetStudiedBtn" hidden>Reset</button>
          </div>
          <div class="side-prog" role="progressbar" aria-label="Chapters marked studied" aria-valuemin="0" aria-valuemax="21" aria-valuenow="0" id="sideProgBar"><i id="sideProgFill" style="width:0%"></i></div>
        </div>
        <div class="side-filter">
          <span class="side-filter-ico" aria-hidden="true">${ICONS.search}</span>
          <input id="courseSearch" type="search" placeholder="Filter 21 chapters…" aria-label="Filter chapter list">
          <button id="courseClear" type="button" class="clear-btn" aria-label="Clear sidebar filter" hidden>×</button>
        </div>
        <div id="sideFilterStatus" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></div>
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
              <div class="manual-subbar-inner">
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
                  <span class="sub-sep" aria-hidden="true"></span>
                  <div class="sub-step-pair" role="group" aria-label="Step chapters">
                    <button type="button" id="prevChBtn" class="sub-ghost sub-icon" aria-label="Previous chapter" title="Previous chapter ([)">${ICONS.chevLeft}</button>
                    <button type="button" id="nextChBtn" class="sub-ghost sub-icon" aria-label="Next chapter" title="Next chapter (])">${ICONS.chevRight}</button>
                  </div>
                  <span class="sub-sep focus-sep" aria-hidden="true"></span>
                  <button type="button" id="focusBtn" class="sub-ghost sub-icon focus-btn" aria-pressed="false" aria-label="Hide chapter sidebar" title="Hide chapter sidebar">
                    ${ICONS.sidebar}
                  </button>
                </div>
              </div>
            </div>
          </div>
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

  teamControllers.landing = renderTeamCards(document.getElementById('landingTeamHost'), 'landing');
  teamControllers.manual = renderTeamCards(document.getElementById('manualTeamHost'), 'manual');
  window.C7_3D?.mountAll(ui);
  C7.applyFontScale();

  // --- Clean Structured Search Index (excludes generated buttons, navigation, reading times, completion chrome) ---
  function extractCleanBlocks(sec) {
    const EXCLUDE = '.section-bar, .read-time-pill, .section-actions, .done-btn, .chapter-pager, footer, .zoom-hint, .copy-btn, .code-head, .soc-hint, .clock-lab, .results-table-tools, .team-print-only, .trace-head, button';
    const titleH1 = sec.querySelector('h1')?.textContent?.trim() || '';
    const headings = [...sec.querySelectorAll('h3')]
      .filter(h => !h.closest(EXCLUDE))
      .map(h => h.textContent.replace(/\s+/g, ' ').trim())
      .filter(Boolean);

    const blocks = [];
    const bodyNodes = sec.querySelectorAll('p, figcaption, pre, td, th, li');
    bodyNodes.forEach(node => {
      if (node.closest(EXCLUDE)) return;
      if (node.tagName === 'TH' || node.tagName === 'TD') return; // handled per-row below
      const clone = node.cloneNode(true);
      clone.querySelectorAll(EXCLUDE).forEach(el => el.remove());
      const txt = clone.textContent.replace(/\s+/g, ' ').trim();
      if (txt) blocks.push(txt);
    });
    sec.querySelectorAll('table tr').forEach(tr => {
      if (tr.closest(EXCLUDE)) return;
      const cells = [...tr.children].map(c => c.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean);
      if (cells.length) blocks.push(cells.join(' · '));
    });

    const sentences = [];
    const pushSentences = str => {
      str.split(/(?<=[.!?])\s+/).forEach(part => {
        const clean = part.replace(/\s+/g, ' ').trim();
        if (clean.length >= 6) sentences.push(clean);
      });
    };
    blocks.forEach(pushSentences);
    headings.forEach(h => sentences.push(h));

    return {
      titleH1,
      headingsText: headings.join(' '),
      bodyText: blocks.join(' '),
      sentences
    };
  }

  const CHAPTER_INDEX = chapters.map((sec, i) => {
    const grp = groups.find(([, a, b]) => i >= a && i < b)?.[0] || '';
    const num = chapterNums[i] ? `${chapterNums[i]} · ` : '';
    const extracted = extractCleanBlocks(sec);
    return {
      idx: i,
      id: sec.id,
      href: `#${sec.id}`,
      num: chapterNums[i] || '',
      title: `${num}${labels[i]}`,
      titlePlain: `${labels[i]} ${extracted.titleH1}`.trim(),
      group: grp,
      headingsText: extracted.headingsText,
      bodyText: extracted.bodyText,
      sentences: extracted.sentences
    };
  });

  // Warm-preload remaining showcase screenshots after idle for zero-flicker tab transitions
  if (typeof requestIdleCallback === 'function') {
    requestIdleCallback(() => SHOWCASE_VIEWS.slice(1).forEach(v => { const im = new Image(); im.src = v.src; }));
  } else {
    setTimeout(() => SHOWCASE_VIEWS.slice(1).forEach(v => { const im = new Image(); im.src = v.src; }), 1200);
  }

  const el = sel => ui.querySelector(sel);
  const search = el('#courseSearch');
  const clearSearchBtn = el('#courseClear');
  const sideFilterStatus = el('#sideFilterStatus');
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

  // --- Mouse-Tracking Radial Spotlight Glow ---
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

  // --- Auto-Advancing Desktop Preview Stage ---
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
    if (lbl) lbl.textContent = `Desktop preview · ${view.label}`;
    if (lnk) {
      lnk.href = view.href;
      lnk.textContent = view.destLabel;
    }

    let activeTab = null;
    ui.querySelectorAll('.cx-tab').forEach((tab, i) => {
      const active = i === idx;
      tab.classList.remove('is-active');
      tab.setAttribute('aria-selected', String(active));
      if (active) {
        void tab.offsetWidth;
        tab.classList.add('is-active');
        activeTab = tab;
      }
    });

    // Keep the horizontally scrollable tab strip synced with the active preview image on mobile/tablet
    const tabsStrip = el('.cx-stage-tabs');
    if (tabsStrip && activeTab && tabsStrip.scrollWidth > tabsStrip.clientWidth + 2) {
      const targetLeft = Math.max(0, activeTab.offsetLeft - (tabsStrip.clientWidth - activeTab.offsetWidth) / 2);
      tabsStrip.scrollTo({ left: targetLeft, behavior: reduceMotion ? 'auto' : 'smooth' });
    }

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

  // --- Live 5-Stage Pipeline Trace (manual selection is authoritative; never auto-overrides pause) ---
  const heroPipeStages = el('#heroPipeStages');
  const heroPipeStatus = el('#heroPipeStatus');
  const heroPipeCycleLbl = el('#heroPipeCycleLbl');
  const heroPipePrompt = el('#heroPipePrompt');
  const heroPipeExplain = el('#heroPipeExplain');
  const heroPipeSvg = el('#heroPipeSvg');
  const heroPipeToggle = el('#heroPipeToggle');
  const heroExploreLink = el('#heroExploreLink');
  let heroCycleIdx = 0;
  let heroAutoPlay = !reduceMotion;
  let heroTimer = null;

  function syncHeroPlayControl() {
    if (heroPipeToggle) {
      heroPipeToggle.setAttribute('aria-pressed', String(heroAutoPlay));
      heroPipeToggle.textContent = heroAutoPlay ? '❚❚ Pause' : '▸ Play';
      heroPipeToggle.setAttribute('aria-label', heroAutoPlay ? 'Pause cycle playback' : 'Play cycle animation');
    }
    // Avoid spamming screen readers during automatic playback
    if (heroPipeExplain) {
      heroPipeExplain.setAttribute('aria-live', heroAutoPlay ? 'off' : 'polite');
    }
  }

  function renderHeroPipe(idx) {
    heroCycleIdx = ((idx % HERO_TRACE.length) + HERO_TRACE.length) % HERO_TRACE.length;
    const frame = HERO_TRACE[heroCycleIdx] || HERO_TRACE[0];
    if (heroPipeCycleLbl) {
      heroPipeCycleLbl.textContent = `Cycle ${frame.cycle} · Selected`;
    }
    if (heroPipeStatus) {
      heroPipeStatus.textContent = frame.status;
      heroPipeStatus.className = `cx-status ${frame.statusClass}`;
    }
    if (heroPipePrompt) {
      heroPipePrompt.textContent = frame.prompt;
    }
    if (heroPipeStages) {
      heroPipeStages.innerHTML = frame.stages.map((st, sIdx) => `
        <div class="cx-stage-box ${st.state}">
          <span class="cx-st-code"><span class="cx-st-num">${st.num}</span> ${st.code} · ${st.name}</span>
          <strong class="cx-st-ins">${st.ins}</strong>
          <span class="cx-st-sub">${st.value}${st.signal ? ` <em class="cx-st-sig">(${st.signal})</em>` : ''}</span>
        </div>
        ${sIdx < 4 ? '<span class="cx-st-wire" aria-hidden="true"><i></i></span>' : ''}
      `).join('');
    }
    if (heroPipeSvg) heroPipeSvg.classList.toggle('is-firing', frame.fwd);
    if (heroPipeExplain) heroPipeExplain.textContent = `Cycle ${frame.cycle}: ${frame.evidence}`;
    if (heroExploreLink) heroExploreLink.href = `#architecture/trace/${frame.cycle}`;
    ui.querySelectorAll('[data-hero-cycle]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(+btn.dataset.heroCycle === frame.cycle));
    });
  }

  function stopHeroPlayback() {
    heroAutoPlay = false;
    clearInterval(heroTimer);
    heroTimer = null;
    syncHeroPlayControl();
  }

  function startHeroTimer() {
    clearInterval(heroTimer);
    heroTimer = null;
    if (!heroAutoPlay) return;
    // Note: Do not silently block explicit user Play under prefers-reduced-motion;
    // reduced motion starts paused, and explicit Play advances once per interval.
    heroTimer = setInterval(() => {
      if (viewMode === 'landing' && !document.hidden && heroAutoPlay) {
        renderHeroPipe((heroCycleIdx + 1) % HERO_TRACE.length);
      }
    }, 2600);
  }

  function selectHeroCycle(cycleNum, pausePlayback = true) {
    const idx = HERO_TRACE.findIndex(t => t.cycle === cycleNum);
    if (idx < 0) return;
    if (pausePlayback) stopHeroPlayback();
    renderHeroPipe(idx);
  }

  renderHeroPipe(0);
  syncHeroPlayControl();
  if (heroAutoPlay) startHeroTimer();

  const heroPipeCard = el('#heroPipeCard');
  if (heroPipeCard) {
    heroPipeCard.addEventListener('mouseenter', () => {
      clearInterval(heroTimer);
      heroTimer = null;
    });
    heroPipeCard.addEventListener('mouseleave', () => {
      if (heroAutoPlay) startHeroTimer();
    });
  }

  // --- Interactive Audience Track Selector (Students / Instructors / Engineers) ---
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
    const detail = el('#morphDetail');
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
    if (detail) detail.textContent = m.detail;
    ui.querySelectorAll('[data-bench]').forEach(b => {
      const act = b.dataset.bench === key;
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', String(act));
    });
  }

  // --- Scroll Reveal ---
  const cxReveals = [...landingHost.querySelectorAll('.cx-reveal')];
  if (reduceMotion || typeof IntersectionObserver === 'undefined') {
    cxReveals.forEach(n => n.classList.add('in-view'));
  } else {
    const cxObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in-view');
        cxObs.unobserve(entry.target);
      });
    }, { root: landingHost, threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    cxReveals.forEach(n => cxObs.observe(n));
  }

  // --- Manual Outline & Navigation ---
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
    if (sideCount) sideCount.textContent = `Chapter ${activeIx + 1} of ${chapters.length}`;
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

    let html = '';
    if (rawTerm) {
      // Ranked flat results when filtering so exact titles appear first
      const ranked = DATA.rankSearchItems(rawTerm, CHAPTER_INDEX, C7.SYNONYMS);
      if (sideFilterStatus) {
        sideFilterStatus.textContent = ranked.length
          ? `${ranked.length} chapter${ranked.length === 1 ? '' : 's'} matching ${rawTerm}`
          : `No chapters match ${rawTerm}`;
      }
      if (ranked.length) {
        html = `<div class="tree-search-head">${ranked.length} matching chapter${ranked.length === 1 ? '' : 's'}</div>` +
          ranked.map(it => {
            const isCur = it.idx === activeIx;
            const isDone = C7.studied.has(it.id);
            const excerpt = DATA.buildSearchExcerpt(it.sentences, rawTerm, C7.SYNONYMS);
            return `<a class="${isCur ? 'selected' : ''} ${isDone ? 'is-done' : ''}" href="#${it.id}" aria-current="${isCur ? 'location' : 'false'}">
              <span class="ch-num">${it.num || '•'}</span><span class="ch-lbl">${labels[it.idx]}</span>${isDone ? '<span class="ch-done" aria-label="Studied">✓</span>' : ''}
              ${excerpt ? `<span class="match-excerpt">${excerpt}</span>` : ''}
            </a>`;
          }).join('');
      }
    } else {
      if (sideFilterStatus) sideFilterStatus.textContent = '';
      html = groups.map(([title, a, b], j) => {
        const ids = labels.map((_, i) => i).slice(a, b);
        const isOpen = openGroups.has(j) || ids.includes(activeIx);
        return `<details data-grp="${j}" ${isOpen ? 'open' : ''}>
          <summary><span>0${j + 1}. ${title}</span><span class="grp-count">${b - a}</span></summary>
          ${ids.map(i => {
            const cid = chapters[i].id;
            const isCur = i === activeIx;
            const isDone = C7.studied.has(cid);
            return `<a class="${isCur ? 'selected' : ''} ${isDone ? 'is-done' : ''}" href="#${cid}" aria-current="${isCur ? 'location' : 'false'}">
              <span class="ch-num">${chapterNums[i] || '•'}</span><span class="ch-lbl">${labels[i]}</span>${isDone ? '<span class="ch-done" aria-label="Studied">✓</span>' : ''}
            </a>`;
          }).join('')}
        </details>`;
      }).join('');
    }

    treeEl.innerHTML = html || `<div class="tree-empty">
      No chapters match “${rawTerm.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}”.
      <div class="suggest-row">
        <button type="button" data-try="load-use stall">Try ‘load-use stall’</button>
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
    const total = Math.max(1, chapters.length);
    const pct = Math.round((cnt / total) * 100);
    const txt = el('#sideStudiedText');
    const resetBtn = el('#resetStudiedBtn');
    const progFill = el('#sideProgFill');
    const progBar = el('#sideProgBar');
    if (txt) txt.textContent = `${cnt} of ${chapters.length} studied`;
    if (resetBtn) resetBtn.hidden = cnt === 0;
    if (progFill) progFill.style.width = `${pct}%`;
    if (progBar) progBar.setAttribute('aria-valuenow', String(cnt));
    renderOutline();
  }
  C7.studied.subscribe(syncStudiedUi);
  syncStudiedUi();

  C7.initManualShell(
    manualPane,
    null,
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

  // --- Command Palette (Ctrl K / ⌘ K) with Tiered Ranking & Clean Excerpts ---
  const palette = document.getElementById('cmdPalette');
  const cmdInput = document.getElementById('cmdInput');
  const cmdList = document.getElementById('cmdList');
  const cmdClear = document.getElementById('cmdClear');
  const cmdClose = document.getElementById('cmdClose');
  const cmdStatus = document.getElementById('cmdStatus');
  const cmdFootCount = document.getElementById('cmdFootCount');
  let cmdIndex = 0;
  let cmdResults = [];
  let paletteOpener = null;

  const CMD_ICONS = {
    home: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>',
    pdf: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 15h6"/><path d="M9 11h2"/></svg>',
    download: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>',
    chapter: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>'
  };

  const QUICK_ACTIONS = [
    {
      id: '__home',
      href: '#home',
      isQuickAction: true,
      icon: 'home',
      meta: 'Overview',
      title: 'Overview · Landing page',
      titlePlain: 'Overview Landing page',
      group: 'Quick actions',
      headingsText: '',
      bodyText: 'home overview landing hero showcase try the pipeline',
      sentences: ['Return to the interactive pipeline demo and overview page.']
    },
    {
      id: '__pdf',
      href: PDF_URL,
      external: true,
      isQuickAction: true,
      icon: 'pdf',
      meta: 'PDF · 24 pp.',
      title: 'PDF technical manual (24 pp.)',
      titlePlain: 'PDF technical manual 24 pages',
      group: 'Quick actions',
      headingsText: '',
      bodyText: 'pdf manual print book 24 pages download offline',
      sentences: ['Download the complete 24-page riscVisualizer PDF manual.']
    },
    {
      id: '__exe',
      href: EXE_URL,
      external: true,
      isQuickAction: true,
      icon: 'download',
      meta: 'Win x64',
      title: `Download riscVisualizer ${VERSION} for Windows x64`,
      titlePlain: `Download riscVisualizer ${VERSION} Windows x64`,
      group: 'Quick actions',
      headingsText: '',
      bodyText: `download windows x64 exe installer desktop app ${VERSION} unsigned`,
      sentences: [`Download the ${VERSION} Windows x64 simulator (${SIGNING_STATUS}).`]
    }
  ];

  function updatePaletteActive(newIdx, scrollIntoView = false) {
    if (!cmdResults.length) return;
    cmdIndex = Math.max(0, Math.min(newIdx, cmdResults.length - 1));
    const rows = cmdList.querySelectorAll('.cmd-item');
    rows.forEach(row => {
      const active = Number(row.dataset.cmdIdx) === cmdIndex;
      row.classList.toggle('is-active', active);
      row.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    if (scrollIntoView) {
      cmdList.querySelector('.cmd-item.is-active')?.scrollIntoView({ block: 'nearest' });
    }
  }

  function renderPalette() {
    const raw = cmdInput.value.trim();
    cmdClear.hidden = !raw;

    if (!raw) {
      const recentItems = recentIds.map(id => {
        const it = CHAPTER_INDEX.find(c => c.id === id);
        return it ? { ...it, group: 'Recent', isRecent: true } : null;
      }).filter(Boolean);
      const seenIds = new Set(recentItems.map(r => r.id));
      cmdResults = [...recentItems, ...QUICK_ACTIONS, ...CHAPTER_INDEX.filter(c => !seenIds.has(c.id))];
    } else {
      const candidates = [...CHAPTER_INDEX, ...QUICK_ACTIONS];
      cmdResults = DATA.rankSearchItems(raw, candidates, C7.SYNONYMS);
    }

    cmdIndex = Math.min(cmdIndex, Math.max(0, cmdResults.length - 1));

    if (cmdStatus) {
      cmdStatus.textContent = raw
        ? (cmdResults.length ? `${cmdResults.length} result${cmdResults.length === 1 ? '' : 's'} for ${raw}` : `No matches for ${raw}`)
        : `${CHAPTER_INDEX.length} chapters available`;
    }
    if (cmdFootCount) {
      cmdFootCount.textContent = raw
        ? `${cmdResults.length} match${cmdResults.length === 1 ? '' : 'es'} · Technical manual`
        : `${CHAPTER_INDEX.length} chapters · Technical manual`;
    }

    if (!cmdResults.length) {
      const safeRaw = raw.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
      cmdList.innerHTML = `<div class="cmd-empty">
        <div class="cmd-empty-title">No matches for “${safeRaw}”</div>
        <div class="cmd-empty-sub">Try searching a signal, stage, or topic:</div>
        <div class="cmd-suggest-row">
          <button type="button" data-cmd-try="load-use stall">load-use stall</button>
          <button type="button" data-cmd-try="UART">UART</button>
          <button type="button" data-cmd-try="flushE">flushE</button>
          <button type="button" data-cmd-try="mepc">mepc</button>
          <button type="button" data-cmd-try="timer">timer</button>
        </div>
      </div>`;
      return;
    }

    let lastGroup = null;
    const htmlParts = [];
    cmdResults.forEach((it, i) => {
      if (!raw && it.group && it.group !== lastGroup) {
        lastGroup = it.group;
        htmlParts.push(`<div class="cmd-section" role="presentation">${it.group}</div>`);
      }
      const snippet = raw ? DATA.buildSearchExcerpt(it.sentences, raw, C7.SYNONYMS) : '';
      const displayTitle = it.num && it.title.startsWith(`${it.num} · `)
        ? it.title.slice(`${it.num} · `.length)
        : it.title;
      const badgeHtml = it.isQuickAction
        ? `<span class="cmd-badge is-icon" aria-hidden="true">${CMD_ICONS[it.icon] || CMD_ICONS.chapter}</span>`
        : `<span class="cmd-badge${it.isRecent ? ' is-recent' : ''}" aria-hidden="true">${it.num || CMD_ICONS.chapter}</span>`;
      const metaLabel = raw ? it.group : (it.meta || '');
      const actionLabel = it.external ? 'Open ↗' : 'Jump ↵';
      const idleArrow = it.external ? '↗' : '›';

      htmlParts.push(`<div class="cmd-item ${i === cmdIndex ? 'is-active' : ''}" role="option" aria-selected="${i === cmdIndex}" data-cmd-idx="${i}">
        ${badgeHtml}
        <div class="cmd-info">
          <div class="cmd-title">${displayTitle}</div>
          ${snippet ? `<div class="cmd-snippet">${snippet}</div>` : ''}
        </div>
        <div class="cmd-right">
          ${metaLabel ? `<span class="cmd-meta">${metaLabel}</span>` : ''}
          <span class="cmd-action" aria-hidden="true">${actionLabel}</span>
          <span class="cmd-chevron" aria-hidden="true">${idleArrow}</span>
        </div>
      </div>`);
    });

    cmdList.innerHTML = htmlParts.join('');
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
    // Clear opener before closing so Enter navigation does not refocus & re-click #openPalette
    paletteOpener = null;
    if (palette.open) palette.close();
    if (item.external) window.open(item.href, '_blank', 'noopener');
    else location.hash = item.href;
  }

  if (palette) {
    cmdInput.oninput = () => { cmdIndex = 0; renderPalette(); };
    cmdClear.onclick = () => { cmdInput.value = ''; cmdIndex = 0; renderPalette(); cmdInput.focus(); };
    cmdClose.onclick = () => palette.close();
    cmdList.addEventListener('pointermove', e => {
      const row = e.target.closest('.cmd-item[data-cmd-idx]');
      if (!row) return;
      const idx = Number(row.dataset.cmdIdx);
      if (idx !== cmdIndex) updatePaletteActive(idx, false);
    });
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
        if (cmdResults.length) updatePaletteActive((cmdIndex + 1) % cmdResults.length, true);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (cmdResults.length) updatePaletteActive((cmdIndex - 1 + cmdResults.length) % cmdResults.length, true);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        openPaletteResult(cmdIndex);
      }
    });
    palette.addEventListener('close', () => {
      if (paletteOpener && typeof paletteOpener.focus === 'function') paletteOpener.focus();
    });
  }

  // --- Routing (delegated to pure testable DATA.parseRoute) ---
  function resolveSubAnchor(anchor) {
    const parentSec = document.getElementById(anchor)?.closest('section');
    return parentSec ? parentSec.id : null;
  }

  function resolveRoute(h = location.hash) {
    return DATA.parseRoute(h, chapterIds, TEAM_IDS, resolveSubAnchor);
  }

  function closeDrawers() {
    ui.classList.remove('browse');
    navManualWrap?.classList.remove('is-open');
    if (palette && palette.open) { paletteOpener = null; palette.close(); }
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

    if (route.id === 'architecture' && route.traceCycle) {
      C7.showManualTrace(route.traceCycle, false);
    }
    if (route.id === 'people' && route.memberId && teamControllers.manual) {
      teamControllers.manual.selectMember(route.memberId, { focusTab: false, syncUrl: false });
    }

    const subTarget = route.subTarget || null;
    const jumpInstant = focusChapter || instant || modeChanged || Math.abs(activeIx - prevIx) > 3;
    C7.scrollToManualSection(route.id, jumpInstant, subTarget);
    const heading = chapters[activeIx]?.querySelector('h1')?.textContent || 'Technical manual';
    document.title = `${heading} · riscVisualizer`;
  }

  ui.onclick = e => {
    const a = e.target.closest('button, a');
    if (!a) return;

    if (a.id === 'tryPipelineBtn') {
      selectHeroCycle(5, true);
      const sec = el('#pipelineDemoSec');
      const heading = el('#pipelineDemoHeading');
      if (sec) {
        const y = sec.getBoundingClientRect().top - landingHost.getBoundingClientRect().top + landingHost.scrollTop - 14;
        landingHost.scrollTo({ top: Math.max(0, y), behavior: reduceMotion ? 'auto' : 'smooth' });
      }
      if (heading) {
        setTimeout(() => { try { heading.focus({ preventScroll: true }); } catch {} }, reduceMotion ? 0 : 280);
      }
      return;
    }
    if (a.matches('[data-hero-cycle]')) {
      selectHeroCycle(+a.dataset.heroCycle, true);
      return;
    }
    if (a.id === 'heroPipeToggle') {
      heroAutoPlay = !heroAutoPlay;
      syncHeroPlayControl();
      if (heroAutoPlay) startHeroTimer();
      else { clearInterval(heroTimer); heroTimer = null; }
      return;
    }
    if (a.id === 'heroCopyCycleBtn') {
      const cyc = (HERO_TRACE[heroCycleIdx] || HERO_TRACE[0]).cycle;
      const url = location.href.split('#')[0] + `#architecture/trace/${cyc}`;
      C7.copyText(url, a.querySelector('span') || a, 'Copied ✓');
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
      const items = SHOWCASE_VIEWS.map(s => ({ src: s.src, alt: `Desktop preview · ${s.label} — ${s.sub}` }));
      C7.openLightbox(v.src, `Desktop preview · ${v.label} — ${v.sub}`, a, items, showcaseIdx);
      return;
    }
    if (a.id === 'prevChBtn') { stepChapter(-1); return; }
    if (a.id === 'nextChBtn') { stepChapter(1); return; }
    if (a.id === 'openPalette') { openPalette(a); return; }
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
    const items = SHOWCASE_VIEWS.map(s => ({ src: s.src, alt: `Desktop preview · ${s.label} — ${s.sub}` }));
    C7.openLightbox(v.src, `Desktop preview · ${v.label} — ${v.sub}`, el('#heroWinZoom'), items, showcaseIdx);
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

  function initGitHubStars() {
    if (!REPO) return;
    const CACHE_KEY = 'c7_gh_stars_v1';
    const FRESH_MS = 15 * 60 * 1000;
    const STALE_MS = 24 * 60 * 60 * 1000;

    const formatCount = (n) => (
      n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '')}k` : String(n)
    );

    const renderStars = (count) => {
      if (typeof count !== 'number' || !Number.isFinite(count) || count < 0) return;
      const formatted = formatCount(count);
      const unit = count === 1 ? 'star' : 'stars';
      ui.querySelectorAll('[data-gh-stars]').forEach(badge => {
        badge.textContent = formatted;
        badge.hidden = false;
        const link = badge.closest('a');
        if (link) {
          link.setAttribute('aria-label', `Star riscVisualizer on GitHub (${count.toLocaleString()} ${unit})`);
        }
      });
    };

    let cached = null;
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.count === 'number' && typeof parsed.ts === 'number') {
          cached = parsed;
        }
      }
    } catch {}

    const now = Date.now();
    if (cached && now - cached.ts < FRESH_MS) {
      renderStars(cached.count);
      return;
    }

    if (typeof fetch !== 'function') {
      if (cached && now - cached.ts < STALE_MS) renderStars(cached.count);
      return;
    }

    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 4000) : null;

    fetch(`https://api.github.com/repos/${REPO}`, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (data && typeof data.stargazers_count === 'number') {
          const count = data.stargazers_count;
          renderStars(count);
          try {
            localStorage.setItem(CACHE_KEY, JSON.stringify({ count, ts: Date.now() }));
          } catch {}
        } else if (cached && now - cached.ts < STALE_MS) {
          renderStars(cached.count);
        }
      })
      .catch(() => {
        if (cached && now - cached.ts < STALE_MS) renderStars(cached.count);
      })
      .finally(() => {
        if (timer) clearTimeout(timer);
      });
  }

  addEventListener('hashchange', () => navigate(false));
  navigate(true);
  initGitHubStars();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => moveNavGlide(true));
  }
})();
