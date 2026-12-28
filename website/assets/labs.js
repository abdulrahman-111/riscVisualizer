/* Interactive chapter widgets, visual reference labs, and benchmark comparison */
(() => {
  const PROJECT = 'https://github.com/abdulrahman-111/riscVisualizer';
  const RELEASE_TAG = 'v1.0.1';
  const EXE_URL = `${PROJECT}/releases/download/${RELEASE_TAG}/riscVisualizer.exe`;
  const SHA_URL = `${PROJECT}/releases/download/${RELEASE_TAG}/riscVisualizer.exe.sha256`;
  const NOTES_URL = `${PROJECT}/releases/tag/${RELEASE_TAG}`;
  const ISSUE_URL = `${PROJECT}/issues/new?title=Bug+report:+&body=**Release%20version:**%20v1.0.1%0A**Model:**%20(Windows%20app%20/%20Website%20/%20Logisim%20/%20Verilog)%0A**Lesson%20%26%20checkpoint:**%20%0A**Expected%20result:**%20%0A**Observed%20result:**%20%0A%0A*(Please%20remove%20any%20personal%20details%20from%20screenshots%20or%20logs.)*`;

  // Per-chapter actionable prompt + expected checkpoint shown ABOVE background detail
  const CHAPTER_META = {
    start: {
      prompt: 'Step through all five stages of add x3, x1, x2 (or edit x1 and x2) and predict x3 before Writeback.',
      check: 'x3 receives x1 + x2 (19 for the default 12 + 7).',
      calloutLabel: 'Why it matters'
    },
    guide: {
      prompt: 'Choose Explore in browser or Run on Windows · x64, then verify Five-instruction warmup.',
      check: 'At cycle 9: x1 = 10, x2 = 20, x3 = 30, x4 = 40, x5 = 50.',
      calloutLabel: 'Check your result'
    },
    controls: {
      prompt: 'Compare Guided, Manual and History modes below before switching modes in the desktop app.',
      check: 'Returning to Guided resets manual changes and replays scripted inputs.',
      calloutLabel: 'Common mistake'
    },
    architecture: {
      prompt: 'Compare single-instruction latency (5 stages) against pipelined throughput (1 result per clock), then open the cycle 5–7 trace.',
      check: 'Latency stays 5 stages; steady-state throughput reaches 1 instruction/clock.',
      calloutLabel: 'Why it matters'
    },
    single: {
      prompt: 'Highlight each datapath block on the Z7 single-cycle circuit and trace 5 + 10 = 15 back to x3.',
      check: 'x1 = 5, x2 = 10, x3 = 15, x4 = 15, x5 = 42.',
      calloutLabel: 'Check your result'
    },
    pipeline: {
      prompt: 'Toggle Before vs After a taken branch to see why younger instructions in IF and ID are flushed.',
      check: 'In Branch flush, x6 = 1 and x7 stays 0 (writes of 9 and 10 are cancelled).',
      calloutLabel: 'Common mistake'
    },
    rtl: {
      prompt: 'Select an instruction type below to inspect ResultSrc and Next-PC multiplexer select values in cpu.v.',
      check: 'LW selects ReadData (01), JAL selects PC+4 (10), ADD selects ALUResult (00).',
      calloutLabel: 'Why it matters'
    },
    forward: {
      prompt: 'Pick a producer stage (MEM vs WB) to see why MEM has priority and how EX receives uncommitted operands.',
      check: 'Cycle 4: WB→A (12), MEM→B (7) → x3 = 19; final x7 = 63, 0 stalls.',
      calloutLabel: 'Why it matters'
    },
    hazard: {
      prompt: 'Toggle the interlock inputs—including rdE = x0—to test when the processor holds Decode vs advances.',
      check: 'Stall fires only when validE & memReadE & rdE != x0 & Decode actually reads rdE.',
      calloutLabel: 'Common mistake'
    },
    stall: {
      prompt: 'Read the three-instruction sequence, predict what happens at cycle 6, then launch the interactive Pipeline lab.',
      check: 'Bubble enters EX at cycle 6; WB forwards 42 at cycle 7; final x4 = 84 with 1 stall.',
      calloutLabel: 'Check your result'
    },
    memory: {
      prompt: 'Inspect the 4 little-endian bytes of 0x123480FE at 0x80000100 and compare LB, LBU, LH, LHU, SB and SH.',
      check: 'Bytes +0..+3 are FE, 80, 34, 12; word at 0x80000104 becomes 80FE00FE.',
      calloutLabel: 'Common mistake'
    },
    soc: {
      prompt: 'Select any address range in the C7 SoC memory map to trace access direction, width and a sample transaction.',
      check: 'RAM starts at 0x80000000; UART at 0x10000000; GPIO at 0x10010000; Timer at 0x02004000/BFF8.',
      calloutLabel: 'Why it matters'
    },
    io: {
      prompt: 'Toggle switches without clocking the CPU to see why input A5 coexists with LEDs 55, then encode a UART byte.',
      check: 'Cycle 13 (2nd stop): Switches = A5, LEDs = 55; UART "C" = 0x43 = 01000011.',
      calloutLabel: 'Check your result'
    },
    timer: {
      prompt: 'Toggle mtime >= mtimecmp, mie.MTIE and mstatus.MIE to predict whether the timer interrupt fires.',
      check: 'Cycle 40 traps to mtvec; mepc = 0x80000028, mcause = 0x80000007; at cycle 54: x7 = 1, x8 = 8.',
      calloutLabel: 'Why it matters'
    },
    kernel: {
      prompt: 'Step through the MiniOS boot milestones and inspect sample console commands (help, ps, sync).',
      check: 'At cycle 858,124 the C7> prompt appears; timer ticks advance and tasks preempt.',
      calloutLabel: 'Check your result'
    },
    methods: {
      prompt: 'Review all five reproducibility invariants before comparing single-cycle and pipelined cycle counts.',
      check: 'Identical machine words, zeroed 1,024-word RAM, and the same x4 completion marker.',
      calloutLabel: 'Why it matters'
    },
    results: {
      prompt: 'Compare Immediate vs Scheduled first (identical 1,283 retired instructions), then expand the full dataset or export CSV.',
      check: 'Scheduled sum cuts 256 stalls (2,053 → 1,797 cycles) with zero change in retired count.',
      calloutLabel: 'Check your result'
    },
    bench: {
      prompt: 'Compare the aligned loop bodies below and spot why moving addi x1, x1, -1 eliminates 256 bubbles safely.',
      check: '256 fewer cycles = 12.47% less time and 14.25% higher throughput at the same clock.',
      calloutLabel: 'Why it matters'
    },
    clocks: {
      prompt: 'Adjust the workload and frequency preset right beside the Projected runtime readout.',
      check: 'At 25.93 / 58.44 MHz median routed periods, Scheduled sum drops from 49.48 µs to 30.75 µs (1.61×).',
      calloutLabel: 'Common mistake'
    },
    support: {
      prompt: 'Select the symptom you see to get the model-specific check and exact next action.',
      check: 'Always confirm which model (Windows app, Logisim, or standalone RTL) matches your HEX file.',
      calloutLabel: 'Common mistake'
    },
    people: {
      prompt: 'Explore each C7 Team contributor, jump to their subsystem chapters, or open the MIT license and GitHub links.',
      check: 'Made by the C7 Team · Special thanks to AG (Abdelrahman Gomaa) and Z7 (Ziad Ahmed).',
      calloutLabel: 'Why it matters'
    }
  };

  function getReleasePanelHtml() {
    const pdfHref = window.C7_PDF_URL || '../docs/riscVisualizer.pdf';
    return `<div class="release-panel">
      <div class="lab-card-head">
        <h3>Download riscVisualizer for Windows · x64</h3>
        <div class="pill-group">
          <a class="cta" href="${EXE_URL}">↓ Download for Windows · x64</a>
          <a class="pdf" href="${pdfHref}">View PDF manual (24 pp.)</a>
        </div>
      </div>
      <div class="release-meta">
        <span>Version: <strong>${RELEASE_TAG}</strong></span>
        <span>Platform: <strong>Windows 10 / 11 x64</strong></span>
        <span>Size: <strong>11.7 MB</strong></span>
        <span>Offline: <strong>All 10 lessons + Python/Tk + C7 simulator</strong></span>
      </div>
      <div class="trust-note">Unsigned Windows build (${RELEASE_TAG}). SmartScreen may show a warning. Verify the file hash against the published checksum before running.</div>
      <div class="release-meta">
        <a href="${NOTES_URL}" target="_blank" rel="noopener">Release notes (${RELEASE_TAG}) ↗</a>
        <a href="${SHA_URL}" target="_blank" rel="noopener">SHA-256 checksum ↗</a>
        <a href="${PROJECT}/blob/main/docs/signing.md" target="_blank" rel="noopener">Signing &amp; privacy policy ↗</a>
        <a href="${ISSUE_URL}" target="_blank" rel="noopener">Report a problem ↗</a>
      </div>
    </div>`;
  }

  // Render interactive widget for a specific chapter (mounted inside .art)
  function renderChapterWidget(chapterId, step, container, helpers) {
    const data = window.C7.BENCHMARK_DATA;

    if (chapterId === 'guide') {
      const box = document.createElement('div');
      box.className = 'lab-card';
      box.innerHTML = `<div class="lab-card-head">
          <h3>Choose how to run</h3>
          <div class="pill-group" role="group" aria-label="Platform path">
            <button type="button" data-path="browser" aria-pressed="true">Explore in browser</button>
            <button type="button" data-path="windows" aria-pressed="false">Run on Windows · x64</button>
          </div>
        </div>
        <div id="guidePathBody"></div>`;
      container.prepend(box);
      const body = box.querySelector('#guidePathBody');
      const setPath = mode => {
        box.querySelectorAll('[data-path]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.path === mode)));
        if (mode === 'browser') {
          body.innerHTML = `<div class="lab-output">
            <strong>Works immediately on any OS (no install):</strong>
            <ol style="margin:6px 0 8px;padding-left:20px">
              <li>Trace <code>add x3, x1, x2</code> in <a href="#/start/1">Chapter 1.1 Introduction</a>.</li>
              <li>Step cycles 5–7 in the <a href="#/architecture/3">Pipeline lab (Load-use stall)</a>.</li>
              <li>Compare schedules in <a href="#/results/1">Measured results</a> and test yourself in the <a href="#/quiz/1">Quiz</a>.</li>
            </ol>
          </div>`;
        } else {
          body.innerHTML = `<div class="lab-output" style="margin-bottom:10px">
            <strong>Three-step Windows checklist (Five-instruction warmup):</strong>
            <ol style="margin:6px 0 8px;padding-left:20px">
              <li>Double-click <code>riscVisualizer.exe</code> and select <b>Get started</b>.</li>
              <li>Open the scenario menu beside the logo and choose <b>Five-instruction warmup</b>.</li>
              <li>Use <b>Next checkpoint</b> through cycle 9 and verify <code>x1=10, x2=20, x3=30, x4=40, x5=50</code>.</li>
            </ol>
          </div>${getReleasePanelHtml()}`;
        }
      };
      box.onclick = e => {
        const b = e.target.closest('[data-path]');
        if (b) setPath(b.dataset.path);
      };
      setPath(step === 0 ? 'windows' : 'browser');
      return;
    }

    if (chapterId === 'controls') {
      const box = document.createElement('div');
      box.className = 'lab-card';
      const modes = {
        guided: ['Guided mode', 'Replays scripted checkpoints from reset to a measured cycle. Best for classroom walkthroughs.', 'Switching back to Guided reconstructs the checkpoint from reset—any manual switch toggles or UART keystrokes must be reapplied.'],
        manual: ['Manual mode', 'Starts from the current cycle so you can single-step (Right), set fetch breakpoints, toggle GPIO switches or type into UART.', 'Changes persist until you press R (Reset) or return to Guided mode.'],
        history: ['History review', 'Left / Back inspects up to 512 recorded snapshots without altering the live CPU state. Fast jumps keep the last 16 cycles per batch.', 'Click Follow or Run to jump back to the latest simulated rising edge. Terminal output remains live.']
      };
      box.innerHTML = `<div class="lab-card-head">
          <h3>Mode behavior reference</h3>
          <div class="pill-group">
            <button type="button" data-m="guided" aria-pressed="true">Guided</button>
            <button type="button" data-m="manual" aria-pressed="false">Manual</button>
            <button type="button" data-m="history" aria-pressed="false">History</button>
          </div>
        </div>
        <div class="lab-output" id="ctrlOut"></div>`;
      container.prepend(box);
      const showM = k => {
        box.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === k)));
        const [title, desc, warn] = modes[k];
        box.querySelector('#ctrlOut').innerHTML = `<strong>${title}:</strong> ${desc}<div style="margin-top:6px;color:var(--mint)"><b>Watch out:</b> ${warn}</div>`;
      };
      box.onclick = e => { const b = e.target.closest('[data-m]'); if (b) showM(b.dataset.m); };
      showM('guided');
      return;
    }

    if (chapterId === 'architecture' && step !== 2) {
      const box = document.createElement('div');
      box.className = 'lab-card';
      box.innerHTML = `<div class="lab-card-head">
          <h3>Latency vs. throughput (5 independent instructions)</h3>
          <a class="cta" href="#/architecture/3" style="padding:6px 12px;font-size:13px">Open Cycle 5–7 Pipeline lab ›</a>
        </div>
        <div class="lab-grid">
          <div class="stat-tile"><span>Single instruction latency</span><strong>5 stages (5 clocks)</strong></div>
          <div class="stat-tile"><span>Serial (5 × 5 slots)</span><strong>25 clocks</strong></div>
          <div class="stat-tile highlight"><span>Pipelined overlap</span><strong>9 clocks (2.78×)</strong></div>
        </div>
        <div class="lab-output">Every instruction still passes through all 5 stages (<b>IF → ID → EX → MEM → WB</b>). Pipelining does not shorten one instruction’s latency; it increases <b>throughput</b> to 1 retired instruction per clock once the pipe is full.</div>`;
      container.prepend(box);
      return;
    }

    if (chapterId === 'single') {
      const box = document.createElement('div');
      box.className = 'lab-card';
      const parts = {
        pc: ['Program Counter (PC)', 'Holds the current byte address (starts at 0x00000000 in Logisim). Increments by +4 each clock unless Branch/Jump redirects it.'],
        imem: ['Instruction Memory (ROM)', 'Combinational read returns the 32-bit word for PC. For <code>add x3, x1, x2</code> it outputs <code>0x002081B3</code>.'],
        rf: ['Register File', 'Reads two 32-bit sources (<code>rs1=x1 → 5</code>, <code>rs2=x2 → 10</code>) combinationally; writes <code>rd=x3</code> on the rising clock edge when <code>RegWrite = 1</code>.'],
        alu: ['ALU', 'Computes <code>5 + 10 = 15</code> under <code>ALUcontrol</code> from the ALU decoder.'],
        wb: ['Writeback Path', 'ResultSrc mux chooses <code>ALUResult (15)</code> over RAM data or PC+4 and routes it back into Register File <code>Data</code> for <code>x3</code>.']
      };
      box.innerHTML = `<div class="lab-card-head">
          <h3>Trace the Z7 single-cycle datapath</h3>
          <div class="pill-group">
            <button type="button" data-p="pc" aria-pressed="true">1 · PC</button>
            <button type="button" data-p="imem" aria-pressed="false">2 · IMEM</button>
            <button type="button" data-p="rf" aria-pressed="false">3 · RegFile</button>
            <button type="button" data-p="alu" aria-pressed="false">4 · ALU</button>
            <button type="button" data-p="wb" aria-pressed="false">5 · Writeback</button>
          </div>
        </div>
        <div class="lab-output" id="singleOut"></div>`;
      container.prepend(box);
      const showP = k => {
        box.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === k)));
        box.querySelector('#singleOut').innerHTML = `<strong>${parts[k][0]}:</strong> ${parts[k][1]}`;
      };
      box.onclick = e => { const b = e.target.closest('[data-p]'); if (b) showP(b.dataset.p); };
      showP('pc');
      return;
    }

    if (chapterId === 'pipeline') {
      const box = document.createElement('div');
      box.className = 'lab-card';
      box.innerHTML = `<div class="lab-card-head">
          <h3>Taken branch snapshot (BEQ at cycle 13 → 14)</h3>
          <div class="pill-group">
            <button type="button" data-br="before" aria-pressed="true">Before redirect (Cycle 13)</button>
            <button type="button" data-br="after" aria-pressed="false">After flush (Cycle 14)</button>
          </div>
        </div>
        <div id="brSnap" class="lab-output"></div>`;
      container.prepend(box);
      const showBr = mode => {
        box.querySelectorAll('[data-br]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.br === mode)));
        box.querySelector('#brSnap').innerHTML = mode === 'before'
          ? `<div class="lab-grid">
              <div class="stat-tile"><span>IF (wrong path)</span><strong>addi x7, x0, 10</strong></div>
              <div class="stat-tile"><span>ID (wrong path)</span><strong>addi x7, x0, 9</strong></div>
              <div class="stat-tile highlight"><span>EX (resolves)</span><strong>BEQ taken → 0x80000018</strong></div>
            </div><p style="margin:8px 0 0">Two younger writes to <code>x7</code> were speculatively fetched. Because BEQ is taken in EX, <code>redirectE = 1</code> asserts <code>flushD</code> and <code>flushE</code>.</p>`
          : `<div class="lab-grid">
              <div class="stat-tile highlight"><span>IF (target PC)</span><strong>0x80000018 · addi x6, x6, 1</strong></div>
              <div class="stat-tile"><span>ID (flushed)</span><strong style="text-decoration:line-through;color:var(--caution)">Bubble (was x7=10)</strong></div>
              <div class="stat-tile"><span>EX (flushed)</span><strong style="text-decoration:line-through;color:var(--caution)">Bubble (was x7=9)</strong></div>
            </div><p style="margin:8px 0 0">Both younger slots are cleared before reaching MEM/WB, so <code>x7</code> remains <code>0</code> while <code>x6</code> commits <code>1</code>.</p>`;
      };
      box.onclick = e => { const b = e.target.closest('[data-br]'); if (b) showBr(b.dataset.br); };
      showBr('before');
      return;
    }

    if (chapterId === 'rtl') {
      const box = document.createElement('div');
      box.className = 'lab-card';
      const ops = {
        ADD: { rs: '00', wb: 'ALUResult', red: '0', pc: 'PC + 4', verilog: 'assign Result = ALUResult; // ResultSrc == 2\'b00' },
        LW: { rs: '01', wb: 'ReadData (from LSU)', red: '0', pc: 'PC + 4', verilog: 'assign Result = ReadData;  // ResultSrc == 2\'b01' },
        JAL: { rs: '10', wb: 'PCplus_four (link)', red: '1', pc: 'PC + ImmOut', verilog: 'assign TargetPC = PC + ImmOut; // JALR == 0, redirect == 1' },
        JALR: { rs: '10', wb: 'PCplus_four (link)', red: '1', pc: '{ALUResult[31:1], 1\'b0}', verilog: 'assign TargetPC = {ALUResult[31:1], 1\'b0}; // JALR == 1' }
      };
      box.innerHTML = `<div class="lab-card-head">
          <h3>Multiplexer inspector (Single_cycle_RTL/cpu.v)</h3>
          <div class="pill-group">
            ${Object.keys(ops).map((k, i) => `<button type="button" data-op="${k}" aria-pressed="${i === 0}">${k}</button>`).join('')}
          </div>
        </div>
        <div id="rtlOut" class="lab-output"></div>`;
      container.prepend(box);
      const showOp = k => {
        const o = ops[k];
        box.querySelectorAll('[data-op]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.op === k)));
        box.querySelector('#rtlOut').innerHTML = `<div class="lab-grid">
          <div class="stat-tile highlight"><span>ResultSrc</span><strong>2'b${o.rs} → ${o.wb}</strong></div>
          <div class="stat-tile"><span>redirect</span><strong>${o.red}</strong></div>
          <div class="stat-tile"><span>Next PC</span><strong>${o.pc}</strong></div>
        </div><pre style="margin:10px 0 0">${o.verilog}</pre>`;
      };
      box.onclick = e => { const b = e.target.closest('[data-op]'); if (b) showOp(b.dataset.op); };
      showOp('ADD');
      return;
    }

    if (chapterId === 'forward') {
      const box = document.createElement('div');
      box.className = 'lab-card';
      const cases = {
        both: {
          title: 'Cycle 4 · Two bypasses at once (add x3, x1, x2)',
          mem: 'rdM = x2 (7)', wb: 'rdW = x1 (12)', ex: 'rs1E = x1, rs2E = x2',
          win: 'Input A ← WB (12) · Input B ← MEM (7) → ALU produces 19 (0 stalls).'
        },
        priority: {
          title: 'Priority test · Both MEM and WB write x3',
          mem: 'rdM = x3 (19 · newer)', wb: 'rdW = x3 (5 · older)', ex: 'rs1E = x3',
          win: 'MEM wins over WB because the instruction in MEM is younger. operandAE receives 19.'
        },
        load: {
          title: 'Special case · Load in MEM',
          mem: 'rdM = x3 (memReadM = 1, ALU holds address)', wb: '—', ex: 'Cannot use address as data',
          win: 'Forwarding never sends a load’s address from MEM; the hazard unit stalled the consumer 1 cycle earlier so it reads from WB next.'
        }
      };
      box.innerHTML = `<div class="lab-card-head">
          <h3>Producer → consumer bypass explorer</h3>
          <div class="pill-group">
            <button type="button" data-fw="both" aria-pressed="true">Cycle 4 (MEM + WB)</button>
            <button type="button" data-fw="priority" aria-pressed="false">MEM vs WB priority</button>
            <button type="button" data-fw="load" aria-pressed="false">Load in MEM</button>
          </div>
        </div>
        <div id="fwOut" class="lab-output"></div>`;
      container.prepend(box);
      const showFw = k => {
        const c = cases[k];
        box.querySelectorAll('[data-fw]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fw === k)));
        box.querySelector('#fwOut').innerHTML = `<strong>${c.title}</strong>
          <div class="lab-grid" style="margin:8px 0">
            <div class="stat-tile"><span>EX needs</span><strong>${c.ex}</strong></div>
            <div class="stat-tile highlight"><span>MEM stage</span><strong>${c.mem}</strong></div>
            <div class="stat-tile"><span>WB stage</span><strong>${c.wb}</strong></div>
          </div><div>${c.win}</div>`;
      };
      box.onclick = e => { const b = e.target.closest('[data-fw]'); if (b) showFw(b.dataset.fw); };
      showFw('both');
      return;
    }

    if (chapterId === 'hazard') {
      const box = document.createElement('div');
      box.className = 'lab-card';
      let state = { memReadE: true, rdE: 3, rs1D: 3, redirectE: false };
      box.innerHTML = `<div class="lab-card-head">
          <h3>Interactive interlock evaluator</h3>
          <div class="pill-group">
            <button type="button" data-hz="loadUse">Load-use match (x3)</button>
            <button type="button" data-hz="x0">Target x0 (never stalls)</button>
            <button type="button" data-hz="alu">ALU producer (no stall)</button>
            <button type="button" data-hz="redirect">Branch redirect wins</button>
          </div>
        </div>
        <div id="hzOut" class="lab-output"></div>`;
      container.prepend(box);
      const renderHz = active => {
        box.querySelectorAll('[data-hz]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.hz === active)));
        const condMem = state.memReadE;
        const condNz = state.rdE !== 0;
        const condMatch = state.rs1D === state.rdE;
        const loadUse = condMem && condNz && condMatch;
        const pcWrite = state.redirectE || !loadUse;
        const flushD = state.redirectE;
        const flushE = state.redirectE || loadUse;
        const decision = state.redirectE ? 'Redirect PC (flush IF/ID and ID/EX)'
          : loadUse ? 'HOLD Decode & Fetch (1-cycle bubble in EX)'
          : 'Advance normally (no stall)';
        box.querySelector('#hzOut').innerHTML = `<div class="lab-grid" style="margin-bottom:8px">
          <div class="stat-tile ${condMem ? 'highlight' : ''}"><span>memReadE</span><strong>${condMem ? '1 (LW)' : '0 (ALU)'}</strong></div>
          <div class="stat-tile ${condNz ? 'highlight' : ''}"><span>rdE != x0</span><strong>x${state.rdE} (${condNz ? 'true' : 'false'})</strong></div>
          <div class="stat-tile ${condMatch ? 'highlight' : ''}"><span>rs1D == rdE</span><strong>x${state.rs1D} == x${state.rdE} (${condMatch ? 'true' : 'false'})</strong></div>
          <div class="stat-tile"><span>pcWrite / flushE</span><strong>${+pcWrite} / ${+flushE} (flushD=${+flushD})</strong></div>
        </div><strong>Decision:</strong> ${decision}`;
      };
      box.onclick = e => {
        const b = e.target.closest('[data-hz]');
        if (!b) return;
        const k = b.dataset.hz;
        if (k === 'loadUse') state = { memReadE: true, rdE: 3, rs1D: 3, redirectE: false };
        if (k === 'x0') state = { memReadE: true, rdE: 0, rs1D: 0, redirectE: false };
        if (k === 'alu') state = { memReadE: false, rdE: 3, rs1D: 3, redirectE: false };
        if (k === 'redirect') state = { memReadE: true, rdE: 3, rs1D: 3, redirectE: true };
        renderHz(k);
      };
      renderHz('loadUse');
      return;
    }

    if (chapterId === 'stall') {
      const box = document.createElement('div');
      box.className = 'lab-card';
      box.innerHTML = `<div class="lab-card-head">
          <h3>Predict cycle 6 before opening the trace</h3>
          <a class="cta" href="#/architecture/3" style="padding:6px 12px;font-size:13px">Launch Pipeline lab (Cycles 5–7) ›</a>
        </div>
        <div class="lab-output">
          <code>sw x2, 256(x1)</code> → stores 42 · <code>lw x3, 256(x1)</code> → loads x3 · <code>add x4, x3, x2</code> → needs x3 immediately.
          <div class="pill-group" style="margin-top:8px">
            <button type="button" data-pr="wrong">Forward EX address at cycle 5</button>
            <button type="button" data-pr="right">Hold ADD 1 cycle, forward 42 from WB at cycle 7</button>
          </div>
          <div id="stallPred" style="margin-top:8px;color:var(--mint)" role="status">Choose what the pipeline must do.</div>
        </div>`;
      container.prepend(box);
      box.onclick = e => {
        const b = e.target.closest('[data-pr]');
        if (!b) return;
        box.querySelectorAll('[data-pr]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        box.querySelector('#stallPred').textContent = b.dataset.pr === 'right'
          ? 'Correct! Holding ADD inserts one bubble at cycle 6, then WB forwards 42 so EX computes 42 + 42 = 84.'
          : 'Try again: at cycle 5 LW only has the address 0x80000100, not the value 42 yet.';
      };
      return;
    }

    if (chapterId === 'memory') {
      const box = document.createElement('div');
      box.className = 'lab-card';
      const modes = {
        LW: { hits: [0, 1, 2, 3], reg: '0x123480FE', dec: '305,430,782', desc: 'Reads all 4 bytes in little-endian order (+0 is LSB FE, +3 is MSB 12).' },
        LB: { hits: [0], reg: '0xFFFFFFFE', dec: '−2 (signed)', desc: 'Reads byte +0 (0xFE). Bit 7 is 1, so LB sign-extends upper 24 bits with 1s.' },
        LBU: { hits: [0], reg: '0x000000FE', dec: '254 (unsigned)', desc: 'Reads byte +0 (0xFE) and zero-extends upper 24 bits to 0.' },
        LH: { hits: [0, 1], reg: '0xFFFF80FE', dec: '−32,514 (signed)', desc: 'Reads bytes +0..+1 (0x80FE). Bit 15 is 1, so LH sign-extends with 1s.' },
        LHU: { hits: [0, 1], reg: '0x000080FE', dec: '33,022 (unsigned)', desc: 'Reads bytes +0..+1 (0x80FE) and zero-extends upper 16 bits.' },
        SH: { hits: [2, 3], reg: '0x80FE00FE (at +104)', dec: 'Partial lanes', desc: 'After SB wrote FE to +0, SH writes 80FE to bytes +2..+3 while byte +1 stays 00.' }
      };
      const bytes = [['+0 (LSB)', 'FE'], ['+1', '80'], ['+2', '34'], ['+3 (MSB)', '12']];
      box.innerHTML = `<div class="lab-card-head">
          <h3>Little-endian byte explorer · 0x80000100 = 0x123480FE</h3>
          <div class="pill-group">${Object.keys(modes).map((m, i) => `<button type="button" data-mem="${m}" aria-pressed="${i === 0}">${m}</button>`).join('')}</div>
        </div>
        <div class="byte-lanes">${bytes.map(([addr, val], i) => `<button type="button" class="byte-cell" data-byte="${i}"><small>0x100${addr}</small><strong>${val}</strong></button>`).join('')}</div>
        <div id="memOut" class="lab-output"></div>`;
      container.prepend(box);
      const showMem = m => {
        const info = modes[m];
        box.querySelectorAll('[data-mem]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mem === m)));
        box.querySelectorAll('.byte-cell').forEach((c, i) => c.classList.toggle('hit', info.hits.includes(i)));
        box.querySelector('#memOut').innerHTML = `<strong>${m} result:</strong> <code>${info.reg}</code> (${info.dec}) — ${info.desc}`;
      };
      box.onclick = e => {
        const b = e.target.closest('[data-mem]');
        if (b) showMem(b.dataset.mem);
        const cell = e.target.closest('[data-byte]');
        if (cell) showMem(+cell.dataset.byte === 0 ? 'LB' : +cell.dataset.byte === 1 ? 'LH' : 'LW');
      };
      showMem('LW');
      return;
    }

    if (chapterId === 'soc') {
      const box = document.createElement('div');
      box.className = 'lab-card';
      const devs = {
        ram: { addr: '0x80000000–0x8001FFFF', dir: 'Read / Write (Byte, Half, Word)', tx: 'sw x2, 256(x1) writes 42 into unified 128 KiB RAM at 0x80000100.' },
        uart: { addr: '0x10000000 (Data) · 0x10000005 (Status)', dir: 'Byte R/W (Data) · Byte Read (Status)', tx: 'lbu checks status bit 0; sb 0x43 to 0x10000000 transmits "C" to the terminal.' },
        gpio: { addr: '0x10010000 (LEDs) · 0x10010004 (Switches)', dir: 'Word R/W (LEDs) · Word Read (Switches)', tx: 'lw reads switch state from 0x10010004; sw latches LEDs at 0x10010000.' },
        timer: { addr: '0x02004000/4 (mtimecmp) · 0x0200BFF8/C (mtime)', dir: 'Word R/W (64-bit split)', tx: 'When mtime >= mtimecmp, timer_irq rises to machine.v independently of the data bus.' }
      };
      box.innerHTML = `<div class="lab-card-head">
          <h3>Interactive C7 SoC address decode</h3>
          <div class="pill-group">
            <button type="button" data-dev="ram" aria-pressed="true">RAM (128 KiB)</button>
            <button type="button" data-dev="uart" aria-pressed="false">UART</button>
            <button type="button" data-dev="gpio" aria-pressed="false">GPIO</button>
            <button type="button" data-dev="timer" aria-pressed="false">Timer (CLINT)</button>
          </div>
        </div>
        <div id="socOut" class="lab-output"></div>`;
      container.prepend(box);
      const showDev = k => {
        const d = devs[k];
        box.querySelectorAll('[data-dev]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.dev === k)));
        box.querySelector('#socOut').innerHTML = `<div><strong>Address:</strong> <code>${d.addr}</code></div>
          <div><strong>Access:</strong> ${d.dir}</div>
          <div style="margin-top:4px;color:var(--mint)"><strong>Sample transaction:</strong> ${d.tx}</div>`;
      };
      box.onclick = e => { const b = e.target.closest('[data-dev]'); if (b) showDev(b.dataset.dev); };
      showDev('ram');
      return;
    }

    if (chapterId === 'io') {
      const box = document.createElement('div');
      box.className = 'lab-card';
      let sw = 0xA5, leds = 0x55;
      box.innerHTML = `<div class="lab-card-head">
          <h3>Switches (0x10010004) vs. LEDs (0x10010000) &amp; UART byte encoder</h3>
          <div class="pill-group">
            <button type="button" id="ioC13a">Cycle 13 · Commit 0x55</button>
            <button type="button" id="ioC13b" aria-pressed="true">Cycle 13 · Switch to 0xA5</button>
            <button type="button" id="ioClock">Run CPU loop → Latch LEDs</button>
          </div>
        </div>
        <div id="ioState" class="lab-output"></div>
        <div class="lab-output" style="display:flex;flex-wrap:wrap;align-items:center;gap:10px">
          <label for="uartChar"><strong>UART character:</strong></label>
          <input id="uartChar" type="text" maxlength="1" value="C" style="width:54px;margin:0;text-align:center;font-family:var(--font-mono);font-weight:700">
          <span id="uartEnc" style="font-family:var(--font-mono);color:var(--accent)"></span>
        </div>`;
      container.prepend(box);
      const renderIo = () => {
        const bits = v => Array.from({ length: 8 }, (_, i) => (v >> (7 - i)) & 1);
        box.querySelector('#ioState').innerHTML = `
          <div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between">
            <div><small style="display:block;margin-bottom:4px">INPUT SWITCHES: <code>0x${sw.toString(16).toUpperCase().padStart(2, '0')}</code> (click bit to toggle)</small>
              <div class="bit-row">${bits(sw).map((b, i) => `<button type="button" class="bit-btn ${b ? 'on' : ''}" data-bit="${7 - i}" aria-pressed="${!!b}">${b}</button>`).join('')}</div>
            </div>
            <div><small style="display:block;margin-bottom:4px">OUTPUT LEDs: <code>0x${leds.toString(16).toUpperCase().padStart(2, '0')}</code></small>
              <div class="bit-row">${bits(leds).map(b => `<span class="led-dot ${b ? 'lit' : ''}">${b}</span>`).join('')}</div>
            </div>
          </div>
          <div style="margin-top:8px;font-size:13px;color:var(--muted)">${sw !== leds ? 'Switches changed while paused — LEDs stay at 0x' + leds.toString(16).toUpperCase().padStart(2, '0') + ' until software polls and stores the new word.' : 'Software stored the masked input to 0x10010000: LEDs now mirror switches.'}</div>`;
      };
      const renderUart = () => {
        const ch = (box.querySelector('#uartChar').value || 'C').charCodeAt(0) & 0xff;
        box.querySelector('#uartEnc').textContent = `'${String.fromCharCode(ch)}' → Dec ${ch} · Hex 0x${ch.toString(16).toUpperCase().padStart(2, '0')} · Bin ${ch.toString(2).padStart(8, '0')}`;
      };
      box.onclick = e => {
        const bit = e.target.closest('[data-bit]');
        if (bit) { sw ^= (1 << +bit.dataset.bit); renderIo(); return; }
        if (e.target.id === 'ioC13a') { sw = 0x55; leds = 0x55; renderIo(); }
        if (e.target.id === 'ioC13b') { sw = 0xA5; leds = 0x55; renderIo(); }
        if (e.target.id === 'ioClock') { leds = sw; renderIo(); }
      };
      box.querySelector('#uartChar').oninput = renderUart;
      renderIo();
      renderUart();
      return;
    }

    if (chapterId === 'timer') {
      const box = document.createElement('div');
      box.className = 'lab-card';
      let g = { reached: true, mtie: true, mie: true };
      box.innerHTML = `<div class="lab-card-head">
          <h3>Timer interrupt gate predictor</h3>
          <div class="pill-group">
            <button type="button" data-g="reached" aria-pressed="true">mtime &ge; mtimecmp (40)</button>
            <button type="button" data-g="mtie" aria-pressed="true">mie.MTIE = 1</button>
            <button type="button" data-g="mie" aria-pressed="true">mstatus.MIE = 1</button>
          </div>
        </div>
        <div id="tmOut" class="lab-output"></div>`;
      container.prepend(box);
      const renderTm = () => {
        Object.keys(g).forEach(k => box.querySelector(`[data-g="${k}"]`).setAttribute('aria-pressed', String(g[k])));
        const fires = g.reached && g.mtie && g.mie;
        box.querySelector('#tmOut').innerHTML = `<div class="lab-grid" style="margin-bottom:8px">
          <div class="stat-tile ${fires ? 'highlight' : ''}"><span>Trap status</span><strong>${fires ? 'TAKEN → mtvec' : 'Not taken'}</strong></div>
          <div class="stat-tile"><span>x7 (handler count)</span><strong>${fires ? '0 → 1' : 'stays 0'}</strong></div>
          <div class="stat-tile"><span>x8 (main loop)</span><strong>${fires ? 'retried at mepc → 8' : 'keeps counting'}</strong></div>
        </div><div>${fires ? 'All three conditions hold at a valid EX instruction: hardware saves <code>mepc = 0x80000028</code>, sets <code>mcause = 0x80000007</code>, clears <code>MIE</code>, and jumps to <code>mtvec</code>.' : 'All three gates (deadline reached, <code>mie.MTIE</code>, and global <code>mstatus.MIE</code>) must be active for the interrupt to preempt EX.'}</div>`;
      };
      box.onclick = e => {
        const b = e.target.closest('[data-g]');
        if (!b) return;
        g[b.dataset.g] = !g[b.dataset.g];
        renderTm();
      };
      renderTm();
      return;
    }

    if (chapterId === 'kernel') {
      const box = document.createElement('div');
      box.className = 'lab-card';
      const steps = [
        { cyc: '0', label: 'Reset & boot', desc: 'RAM initializes, trap vector installs, task contexts are built.' },
        { cyc: '123,575', label: 'probe-a selected', desc: 'Scheduler writes probe-a TCB pointer to 0x80006A04.' },
        { cyc: '223,483', label: 'Timer preempt', desc: 'Timer trap fires in EX; kernel saves registers and increments tick counter.' },
        { cyc: '224,145', label: 'probe-b selected', desc: 'Kernel tick = 1; running pointer switches to probe-b.' },
        { cyc: '858,124', label: 'C7> shell ready', desc: 'Console prompt arrives over UART. Try help, ps or sync.' }
      ];
      box.innerHTML = `<div class="lab-card-head"><h3>MiniOS boot milestones &amp; sample commands</h3></div>
        <div class="pill-group">${steps.map((s, i) => `<button type="button" data-ms="${i}" aria-pressed="${i === 4}">${s.label}</button>`).join('')}</div>
        <div id="msOut" class="lab-output"></div>
        <div class="lab-output"><small style="display:block;margin-bottom:6px;color:var(--mint)">SAMPLE TERMINAL OUTPUT (EXAMPLE ONLY — RUN IN WINDOWS APP FOR LIVE SHELL)</small>
        <pre style="margin:0">C7&gt; ps
TASK       STATE     TICKS
probe-a    READY     12
probe-b    READY     12
shell      RUNNING   8</pre></div>`;
      container.prepend(box);
      const showMs = i => {
        const s = steps[i];
        box.querySelectorAll('[data-ms]').forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
        box.querySelector('#msOut').innerHTML = `<strong>Cycle ${s.cyc} · ${s.label}:</strong> ${s.desc}`;
      };
      box.onclick = e => { const b = e.target.closest('[data-ms]'); if (b) showMs(+b.dataset.ms); };
      showMs(4);
      window.C7.enhanceCodeBlocks(box);
      return;
    }

    if (chapterId === 'methods') {
      const box = document.createElement('div');
      box.className = 'lab-card';
      const checks = [
        'Identical RV32I machine words loaded into both standalone CPUs',
        '1,024-word data RAM zero-initialized before each run',
        'Timing starts after reset and stops on the same x4 = 1 completion marker',
        'All 31 writable registers, all RAM words and event counters verified',
        'Measured simulation cycles kept strictly separate from projected FPGA periods'
      ];
      box.innerHTML = `<div class="lab-card-head"><h3>Reproducibility checklist</h3></div>
        <div class="lab-output">${checks.map(c => `<div style="padding:3px 0">✓ ${c}</div>`).join('')}</div>`;
      container.prepend(box);
      return;
    }

    if (chapterId === 'results') {
      const box = document.createElement('div');
      box.className = 'bench-card';
      const imm = data.workloads[3];
      const sch = data.workloads[4];
      box.innerHTML = `<div class="lab-card-head">
          <h3>Key comparison · Immediate vs. Scheduled sum</h3>
          <div class="pill-group">
            <button type="button" id="toggleFullTbl" aria-expanded="false">View full table (5 workloads)</button>
            <button type="button" id="exportCsv">Export CSV</button>
          </div>
        </div>
        <div class="bench-table-wrap compact-cmp" tabindex="0" aria-label="Immediate versus Scheduled comparison">
          <table>
            <thead><tr><th scope="col">Metric</th><th scope="col">Immediate</th><th scope="col">Scheduled</th><th scope="col">Diff</th></tr></thead>
            <tbody>
              <tr><th scope="row">Retired</th><td>${imm.retired.toLocaleString()}</td><td>${sch.retired.toLocaleString()}</td><td>0</td></tr>
              <tr><th scope="row">Pipeline cycles</th><td>${imm.pipe.toLocaleString()}</td><td>${sch.pipe.toLocaleString()}</td><td style="color:var(--accent);font-weight:700">−256 (−12.5%)</td></tr>
              <tr><th scope="row">Load stalls</th><td>${imm.stalls}</td><td>${sch.stalls}</td><td style="color:var(--accent);font-weight:700">−256</td></tr>
              <tr><th scope="row">Taken branches</th><td>${imm.taken}</td><td>${sch.taken}</td><td>0</td></tr>
            </tbody>
          </table>
        </div>
        <div class="metric-defs">
          <span><strong>Measured cycles</strong> (Icarus Verilog RTL)</span>
          <span><strong>CPI</strong> = cycles / retired instructions</span>
          <span><strong>IPC</strong> = retired instructions / cycles</span>
        </div>
        <div id="fullBenchWrap" hidden>
          <div class="scroll-cue"><span>Full 5-workload dataset (scroll horizontally on small screens)</span><span>Workload column stays pinned</span></div>
          <div class="bench-table-wrap sticky-first" tabindex="0" aria-label="Full benchmark table">
            <table>
              <thead><tr><th scope="col">Workload</th><th scope="col">Retired</th><th scope="col">Single-cycle</th><th scope="col">Pipeline cycles</th><th scope="col">CPI</th><th scope="col">IPC</th><th scope="col">Stalls</th><th scope="col">Taken branches</th></tr></thead>
              <tbody>${data.workloads.map(w => `<tr><th scope="row">${w.short}</th><td>${w.retired.toLocaleString()}</td><td>${w.single.toLocaleString()}</td><td>${w.pipe.toLocaleString()}</td><td>${w.cpi.toFixed(3)}</td><td>${w.ipc.toFixed(3)}</td><td>${w.stalls}</td><td>${w.taken}</td></tr>`).join('')}</tbody>
            </table>
          </div>
        </div>`;
      container.prepend(box);
      const toggleBtn = box.querySelector('#toggleFullTbl');
      const fullWrap = box.querySelector('#fullBenchWrap');
      toggleBtn.onclick = () => {
        const open = fullWrap.hidden;
        fullWrap.hidden = !open;
        toggleBtn.setAttribute('aria-expanded', String(open));
        toggleBtn.textContent = open ? 'Hide full table' : 'View full table (5 workloads)';
      };
      box.querySelector('#exportCsv').onclick = () => {
        const header = 'Workload,Retired,SingleCycleClocks,PipelineCycles,CPI,IPC,LoadStalls,TakenBranches\n';
        const rows = data.workloads.map(w => `"${w.name}",${w.retired},${w.single},${w.pipe},${w.cpi},${w.ipc},${w.stalls},${w.taken}`).join('\n');
        const blob = new Blob([header + rows + '\n'], { type: 'text/csv;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'c7-benchmarks.csv';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      };
      return;
    }

    if (chapterId === 'bench') {
      const box = document.createElement('div');
      box.className = 'lab-card';
      box.innerHTML = `<div class="lab-card-head">
          <h3>Aligned loop comparison (256 iterations)</h3>
          <span style="font:700 12px var(--font-mono);color:var(--accent)">2,053 → 1,797 cycles (−12.47% time / +14.25% throughput)</span>
        </div>
        <div class="code-compare">
          <div class="code-col">
            <h4>Immediate use (256 stalls)</h4>
            <div class="code-line">1  sw   x1, 0(x0)</div>
            <div class="code-line">2  lw   x3, 0(x0)</div>
            <div class="code-line stall-tag">   [1-cycle load-use bubble]</div>
            <div class="code-line">3  add  x2, x2, x3</div>
            <div class="code-line">4  addi x1, x1, -1</div>
            <div class="code-line">5  bne  x1, x0, loop</div>
          </div>
          <div class="code-col">
            <h4>Scheduled (0 stalls)</h4>
            <div class="code-line">1  sw   x1, 0(x0)</div>
            <div class="code-line">2  lw   x3, 0(x0)</div>
            <div class="code-line moved">3  addi x1, x1, -1  ← fills load delay</div>
            <div class="code-line">4  add  x2, x2, x3  ← x3 ready via WB</div>
            <div class="code-line">5  bne  x1, x0, loop</div>
          </div>
        </div>`;
      container.prepend(box);
      return;
    }

    if (chapterId === 'clocks') {
      const params = helpers?.query || {};
      const box = document.createElement('div');
      box.className = 'clockLab';
      box.innerHTML = `<label>Workload
          <select id="workload">${data.workloads.map((w, i) => `<option value="${i}">${w.name}</option>`).join('')}</select>
        </label>
        <label>Clock frequency preset (Single / Pipeline)
          <select id="preset">${data.presets.map((p, i) => `<option value="${i}">${p.label}</option>`).join('')}</select>
        </label>
        <div class="clock-result">
          <span class="proj-tag">Projected runtime · Lattice ECP5-25K static timing</span>
          <output id="clockOut" aria-live="polite"></output>
          <small id="clockFormula"></small>
        </div>`;
      container.prepend(box);
      const wSel = box.querySelector('#workload');
      const pSel = box.querySelector('#preset');
      wSel.value = String(Math.min(4, Math.max(0, Number.isInteger(params.w) ? params.w : 4)));
      pSel.value = String(Math.min(2, Math.max(0, Number.isInteger(params.p) ? params.p : 2)));
      const update = () => {
        const w = data.workloads[+wSel.value];
        const p = data.presets[+pSel.value];
        const singleUs = w.single / p.singleMHz;
        const pipeUs = w.pipe / p.pipeMHz;
        const speedup = singleUs / pipeUs;
        box.querySelector('#clockOut').textContent =
          `Projected: Single ${singleUs.toFixed(2)} µs (${p.singleMHz.toFixed(2)} MHz)  vs  Pipeline ${pipeUs.toFixed(2)} µs (${p.pipeMHz.toFixed(2)} MHz)  ·  Speedup ${speedup.toFixed(2)}×`;
        box.querySelector('#clockFormula').textContent =
          `Formula: time (µs) = cycles / MHz (${w.single.toLocaleString()} / ${p.singleMHz.toFixed(2)} vs ${w.pipe.toLocaleString()} / ${p.pipeMHz.toFixed(2)}). ${p.note}`;
        if (helpers?.onClockChange) helpers.onClockChange(+wSel.value, +pSel.value);
      };
      wSel.onchange = update;
      pSel.onchange = update;
      update();
      return;
    }

    if (chapterId === 'support') {
      const box = document.createElement('div');
      box.className = 'lab-card';
      const syms = [
        { k: 'reg', label: 'Wrong register value', model: 'Desktop / RTL', check: 'Check whether the instruction is still in Writeback (commits on the NEXT rising edge), or whether x0 was targeted.' },
        { k: 'hex', label: 'HEX / ROM mismatch', model: 'Desktop vs Logisim', check: 'Desktop expects raw 32-bit hex words based at 0x80000000 (no v2.0 raw header). Logisim uses v2.0 raw images based at 0x00000000.' },
        { k: 'uart', label: 'Blank terminal', model: 'Desktop UART / MiniOS', check: 'Switch to Terminal view and verify the clock is running (Space or Run). Typing into a paused terminal resumes Turbo.' },
        { k: 'cyc', label: 'Unexpected cycle / no progress', model: 'Desktop history', check: 'You may be inspecting recorded history. Click Follow and Step, or Reset to replay from cycle 0.' },
        { k: 'rtl', label: 'RTL edit had no effect', model: 'Desktop engine', check: 'riscVisualizer runs its own RTL snapshot in Hardware/Visualizer/simulator/rtl/. Rebuild c7-sim.exe with simulator/rebuild.ps1.' }
      ];
      box.innerHTML = `<div class="lab-card-head">
          <h3>Symptom checker</h3>
          <a href="${ISSUE_URL}" target="_blank" rel="noopener" style="font-size:13px">Report a problem ↗</a>
        </div>
        <div class="pill-group">${syms.map((s, i) => `<button type="button" data-sym="${i}" aria-pressed="${i === 0}">${s.label}</button>`).join('')}</div>
        <div id="symOut" class="lab-output"></div>`;
      container.prepend(box);
      const showSym = i => {
        const s = syms[i];
        box.querySelectorAll('[data-sym]').forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
        box.querySelector('#symOut').innerHTML = `<strong>Model:</strong> ${s.model}<div style="margin-top:4px">${s.check}</div>`;
      };
      box.onclick = e => { const b = e.target.closest('[data-sym]'); if (b) showSym(+b.dataset.sym); };
      showSym(0);
      return;
    }

    if (chapterId === 'people') {
      const box = document.createElement('div');
      box.className = 'lab-card';
      const members = [
        {
          name: 'Abdelrahman Gomaa · AG',
          github: 'https://github.com/abdulrahman-111',
          handle: '@abdulrahman-111',
          badge: 'Special thanks',
          role: 'Branch logic, processor integration, five-stage Logisim & Verilog pipeline, Pipeline Lab, UART demo, and CPU benchmarks.',
          links: [['Pipelined circuit', '#/pipeline/1'], ['Benchmarks', '#/results/1']]
        },
        {
          name: 'Ziad Ahmed · Z7',
          github: 'https://github.com/Ziad-7',
          handle: '@Ziad-7',
          badge: 'Special thanks',
          role: 'Register file, data memory, extended single-cycle CPU, guided riscVisualizer app, pipeline history, GPIO controls, and sound effects.',
          links: [['Single-cycle circuit', '#/single/1'], ['Controls & history', '#/controls/1']]
        },
        {
          name: 'Seif Haytham',
          github: 'https://github.com/SEIF-HAYTHAM',
          handle: '@SEIF-HAYTHAM',
          role: 'Arithmetic logic unit (ALU), ALU decoder, MiniOS kernel services, and task synchronization.',
          links: [['Single-cycle RTL', '#/rtl/1'], ['MiniOS boot', '#/kernel/1']]
        },
        {
          name: 'Abdelrahman Essmat',
          github: 'https://github.com/abdelrahmanessmat10',
          handle: '@abdelrahmanessmat10',
          role: 'Program counter, instruction memory, multiplexers, machine timer, and interrupt handling.',
          links: [['Timer interrupts', '#/timer/1'], ['System architecture', '#/soc/1']]
        },
        {
          name: 'Mohamed Allam',
          github: 'https://github.com/mohammedwagih2004-creator',
          handle: '@mohammedwagih2004-creator',
          role: 'Immediate generator, main control unit, MiniOS UART driver, interactive console, and simulator tests.',
          links: [['Memory operations', '#/memory/1'], ['GPIO & UART', '#/io/1']]
        }
      ];
      box.innerHTML = `<div class="lab-card-head">
          <h3>Made by the C7 Team</h3>
          <span class="team-thanks-pill">Special thanks to <a href="https://github.com/abdulrahman-111" target="_blank" rel="noopener">AG</a> &amp; <a href="https://github.com/Ziad-7" target="_blank" rel="noopener">Z7</a></span>
        </div>
        <div class="lab-output" style="font-size:13px">
          The project grew out of a university computer architecture processor design by the <strong>C7 Team</strong>. Special thanks to <strong>Abdelrahman Gomaa (AG)</strong> and <strong>Ziad Ahmed (Z7)</strong> for connecting the hardware implementations to the interactive visualizer, guided lessons, and benchmarks.
        </div>
        <div class="team-grid">${members.map(m => `<div class="member ${m.badge ? 'member-featured' : ''}">
          <div class="member-head">
            <b>${m.name}</b>
            ${m.badge ? `<span class="member-tag">${m.badge}</span>` : ''}
          </div>
          <a class="gh-handle btn-link" href="${m.github}" target="_blank" rel="noopener">GitHub · ${m.handle} ↗</a>
          <div style="font-size:13px;color:var(--muted);line-height:1.45">${m.role}</div>
          <div class="member-chapters">${m.links.map(([l, h]) => `<a href="${h}">${l}</a>`).join(' · ')}</div>
        </div>`).join('')}</div>
        <div class="pill-group" style="padding-top:4px">
          <a class="cta" href="${PROJECT}" target="_blank" rel="noopener">☆ Star riscVisualizer on GitHub</a>
          <a class="pdf" href="https://github.com/Ziad-7/C7" target="_blank" rel="noopener">Original C7 project ↗</a>
          <a class="pdf" href="${ISSUE_URL}" target="_blank" rel="noopener">Report an issue</a>
          <a class="pdf" href="${PROJECT}/blob/main/CONTRIBUTING.md" target="_blank" rel="noopener">Contribute</a>
          <a class="pdf" href="${PROJECT}/blob/main/LICENSE" target="_blank" rel="noopener">MIT license</a>
        </div>`;
      container.innerHTML = '';
      container.append(box);
    }
  }

  window.C7_LABS = { CHAPTER_META, renderChapterWidget, getReleasePanelHtml, EXE_URL, ISSUE_URL };
})();
