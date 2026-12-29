/* Single source of truth for riscVisualizer release metadata, benchmark counters, FPGA timing estimates, route parsing, and search ranking */
((root) => {
  const REPO = 'abdulrahman-111/riscVisualizer';
  const PROJECT = `https://github.com/${REPO}`;
  const VERSION = 'v1.0.1';

  const RELEASE = Object.freeze({
    version: VERSION,
    repo: REPO,
    projectUrl: PROJECT,
    exeUrl: `${PROJECT}/releases/download/${VERSION}/riscVisualizer.exe`,
    releaseUrl: `${PROJECT}/releases/tag/${VERSION}`,
    shaUrl: `${PROJECT}/releases/download/${VERSION}/riscVisualizer.exe.sha256`,
    signingUrl: `${PROJECT}/blob/main/docs/signing.md`,
    signingStatus: 'Unsigned Windows build',
    c7OrigUrl: 'https://github.com/Ziad-7/C7',
    // Rewritten to 'riscVisualizer.pdf' during GitHub Pages staging
    pdfUrl: '../docs/riscVisualizer.pdf',
    editionDate: 'December 2026',
    compatibilityNote: `Second edition · ${VERSION} · Matches the ${VERSION} web lessons and Windows x64 simulator.`
  });

  // Measured RTL simulation counters (reproducible via `python benchmarks/comparison/run.py`)
  const BENCHMARKS = Object.freeze([
    Object.freeze({
      id: 'independent',
      shortLabel: 'Independent',
      label: 'Independent ADDI',
      retired: 61,
      singleCycles: 61,
      pipeCycles: 65,
      loadStalls: 0,
      takenBranches: 0
    }),
    Object.freeze({
      id: 'dependent',
      shortLabel: 'Dependent',
      label: 'Dependent ADDI',
      retired: 61,
      singleCycles: 61,
      pipeCycles: 65,
      loadStalls: 0,
      takenBranches: 0
    }),
    Object.freeze({
      id: 'countdown',
      shortLabel: 'Countdown',
      label: 'Countdown',
      retired: 514,
      singleCycles: 514,
      pipeCycles: 1028,
      loadStalls: 0,
      takenBranches: 255
    }),
    Object.freeze({
      id: 'immediate',
      shortLabel: 'Immediate',
      label: 'Immediate sum',
      retired: 1283,
      singleCycles: 1283,
      pipeCycles: 2053,
      loadStalls: 256,
      takenBranches: 255
    }),
    Object.freeze({
      id: 'scheduled',
      shortLabel: 'Scheduled',
      label: 'Scheduled sum',
      retired: 1283,
      singleCycles: 1283,
      pipeCycles: 1797,
      loadStalls: 0,
      takenBranches: 255
    })
  ]);

  // Projected static timing estimates (separate provenance from measured simulation counts)
  const FPGA_TIMING = Object.freeze({
    device: 'Lattice ECP5-25K (CABGA381, speed grade 6)',
    toolchain: 'Yosys + nextpnr-ecp5 (3 paired routing seeds, 50 MHz target)',
    singleMedianNs: 38.569,
    singleMedianMhz: 25.93,
    pipeMedianNs: 17.111,
    pipeMedianMhz: 58.44,
    sameFrequencyMhz: 50.0
  });

  const ALLOWED_TRACE_CYCLES = Object.freeze([5, 6, 7]);

  // Shared Cycle 5-7 load-use stall frames (used by Landing trace & Chapter 2.1 inline trace)
  const TRACE_FRAMES = Object.freeze([
    Object.freeze({
      cycle: 5,
      status: 'HAZARD DETECTED',
      statusClass: 'is-caution',
      prompt: 'Why can’t ADD use x3 yet?',
      evidence: 'LW is still computing the RAM address in Execute (0x80000100), so x3 is not ready yet. Decode must hold ADD for one clock edge.',
      manualStages: ['ADDI', 'ADD', 'LW', 'SW', 'ADDI'],
      stages: [
        { num: 1, code: 'IF', name: 'Fetch', ins: 'ADDI', value: '0x80000018', signal: '', state: '' },
        { num: 2, code: 'ID', name: 'Decode', ins: 'ADD x4, x3, x2', value: 'needs x3', signal: 'hold next', state: 'is-warn' },
        { num: 3, code: 'EX', name: 'Execute', ins: 'LW x3, 256(x1)', value: 'addr calc', signal: 'memReadE = 1', state: 'is-active' },
        { num: 4, code: 'MEM', name: 'Memory', ins: 'SW x2, 256(x1)', value: 'writes 42', signal: '', state: '' },
        { num: 5, code: 'WB', name: 'Writeback', ins: 'ADDI x2', value: 'commits 42', signal: '', state: '' }
      ],
      fwd: false
    }),
    Object.freeze({
      cycle: 6,
      status: 'STALL · BUBBLE',
      statusClass: 'is-caution',
      prompt: 'What pauses, and what keeps moving?',
      evidence: 'Fetch and Decode hold still while Execute runs an empty bubble. Meanwhile, Memory reads 42 from RAM.',
      manualStages: ['ADDI', 'ADD', 'Bubble', 'LW', 'SW'],
      stages: [
        { num: 1, code: 'IF', name: 'Fetch', ins: 'ADDI', value: 'PC held', signal: 'pcWrite = 0', state: 'is-held' },
        { num: 2, code: 'ID', name: 'Decode', ins: 'ADD x4, x3, x2', value: 'held 1 clock', signal: 'ifIdWrite = 0', state: 'is-held' },
        { num: 3, code: 'EX', name: 'Execute', ins: 'BUBBLE', value: 'empty slot', signal: 'flushE = 1', state: 'is-bubble' },
        { num: 4, code: 'MEM', name: 'Memory', ins: 'LW x3', value: 'reads 42', signal: '', state: 'is-active' },
        { num: 5, code: 'WB', name: 'Writeback', ins: 'SW x2', value: 'retires', signal: '', state: '' }
      ],
      fwd: false
    }),
    Object.freeze({
      cycle: 7,
      status: 'WB → EX FORWARD',
      statusClass: 'is-lime',
      prompt: 'Can ADD use 42 before the register file updates?',
      evidence: 'Yes — Writeback forwards 42 directly into Execute. ADD computes 42 + 42 = 84 now; writeback updates x4 two cycles later.',
      manualStages: ['Next', 'ADDI', 'ADD', 'Bubble', 'LW'],
      stages: [
        { num: 1, code: 'IF', name: 'Fetch', ins: 'NEXT', value: 'resumed', signal: '', state: '' },
        { num: 2, code: 'ID', name: 'Decode', ins: 'ADDI', value: 'decoded', signal: '', state: '' },
        { num: 3, code: 'EX', name: 'Execute', ins: 'ADD x4, x3, x2', value: '42 + 42 = 84', signal: 'forwardA', state: 'is-active' },
        { num: 4, code: 'MEM', name: 'Memory', ins: 'BUBBLE', value: 'nop', signal: '', state: 'is-bubble' },
        { num: 5, code: 'WB', name: 'Writeback', ins: 'LW x3 = 42', value: 'forwards 42 → EX', signal: '', state: 'is-fwd' }
      ],
      fwd: true
    })
  ]);

  function deriveSchedulingDelta() {
    const imm = BENCHMARKS.find(b => b.id === 'immediate');
    const sch = BENCHMARKS.find(b => b.id === 'scheduled');
    const clocksSaved = imm.pipeCycles - sch.pipeCycles;
    const stallsSaved = imm.loadStalls - sch.loadStalls;
    const clockSavingsPct = (clocksSaved / imm.pipeCycles) * 100;
    const throughputGainPct = (imm.pipeCycles / sch.pipeCycles - 1) * 100;
    return {
      immediateClocks: imm.pipeCycles,
      scheduledClocks: sch.pipeCycles,
      clocksSaved,
      stallsSaved,
      clockSavingsPct,
      throughputGainPct,
      immediateCpi: imm.pipeCycles / imm.retired,
      scheduledCpi: sch.pipeCycles / sch.retired
    };
  }

  function computeClockComparison(workload, scMhz, plMhz) {
    const scNs = 1000 / scMhz;
    const plNs = 1000 / plMhz;
    const scUs = (workload.singleCycles * scNs) / 1000;
    const plUs = (workload.pipeCycles * plNs) / 1000;
    const speedup = scUs / plUs;
    const breakEven = workload.pipeCycles / workload.singleCycles;
    return { scNs, plNs, scUs, plUs, speedup, breakEven, freqRatio: plMhz / scMhz };
  }

  function parseTraceCycle(raw) {
    const n = parseInt(String(raw || ''), 10);
    return ALLOWED_TRACE_CYCLES.includes(n) ? n : null;
  }

  /**
   * Parse URL hash into a structured route.
   * Supports:
   * - '' / '#' / '#home' -> landing
   * - '#architecture/trace/7' or '#/architecture/trace/7' -> manual chapter 'architecture', subTarget 'load-use-trace', traceCycle 7
   * - '#/architecture/3' (legacy step-3 exercise link) -> manual chapter 'architecture', subTarget 'load-use-trace'
   * - '#people/z7' -> manual chapter 'people', memberId 'z7'
   * - '#<chapterId>' -> manual chapter
   * - '#<subId>' (via resolveSubAnchor) -> manual chapter + subTarget
   */
  function parseRoute(hash, chapterIds, teamIds = [], resolveSubAnchor = null) {
    const h = String(hash || '').trim();
    if (!h || h === '#' || h === '#home') return { mode: 'landing', id: 'home' };

    const isLegacySlash = h.startsWith('#/');
    const stripped = isLegacySlash ? h.slice(2) : h.slice(1);
    const cleanPath = stripped.split('?')[0].replace(/\/+$/, '');
    const parts = cleanPath.split('/').filter(Boolean);
    const first = parts[0] || '';

    // Deep links with sub-paths: #architecture/trace/7, #/architecture/3, #people/z7
    if (parts.length >= 2) {
      if (first === 'architecture') {
        if (parts[1] === 'trace') {
          const cyc = parseTraceCycle(parts[2]) || 6;
          return { mode: 'manual', id: 'architecture', subTarget: 'load-use-trace', traceCycle: cyc };
        }
        // Legacy shared exercise link #/architecture/3 -> jump directly to trace exercise
        if (parts[1] === '3') {
          return { mode: 'manual', id: 'architecture', subTarget: 'load-use-trace', traceCycle: 6 };
        }
      }
      if (first === 'people' && teamIds.includes(parts[1])) {
        return { mode: 'manual', id: 'people', memberId: parts[1] };
      }
      if (chapterIds.includes(first)) {
        return { mode: 'manual', id: first };
      }
    }

    if (isLegacySlash) {
      return { mode: 'manual', id: chapterIds.includes(first) ? first : 'start' };
    }

    if (chapterIds.includes(cleanPath)) {
      return { mode: 'manual', id: cleanPath };
    }

    if (typeof resolveSubAnchor === 'function') {
      const parentId = resolveSubAnchor(cleanPath);
      if (parentId && chapterIds.includes(parentId)) {
        return { mode: 'manual', id: parentId, subTarget: cleanPath };
      }
    }

    return { mode: 'landing', id: 'home' };
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[ch]));
  }

  function expandQueryTerms(raw, synonyms) {
    const clean = String(raw || '').toLowerCase().trim();
    if (!clean) return { clean: '', literalTokens: [], synonymTerms: [] };
    const literalTokens = clean.split(/\s+/).filter(Boolean);
    const synSet = new Set();
    for (const [k, list] of Object.entries(synonyms || {})) {
      const matchKey = clean === k || literalTokens.includes(k) || (k.includes(' ') && clean.includes(k));
      const matchVal = list.some(s => clean === s || literalTokens.includes(s) || (s.includes(' ') && clean.includes(s)));
      if (matchKey || matchVal) {
        if (!literalTokens.includes(k) && clean !== k) synSet.add(k);
        list.forEach(s => {
          if (!literalTokens.includes(s) && clean !== s) synSet.add(s);
        });
      }
    }
    return { clean, literalTokens, synonymTerms: [...synSet] };
  }

  function hasWord(hay, term) {
    if (!term) return false;
    return new RegExp(`(?:^|[^a-z0-9])${escapeRegex(term)}(?:$|[^a-z0-9])`, 'i').test(hay);
  }

  /**
   * Score and rank searchable items:
   * 1. Exact title phrase match (600)
   * 2. Title word / substring match (420..520)
   * 3. Heading (h3) match (300..360)
   * 4. Literal body match (180..260)
   * 5. Synonym match in title/headings (110) or body (40..70)
   * Ties broken by original chapter order.
   */
  function scoreSearchItem(item, queryInfo) {
    const { clean, literalTokens, synonymTerms } = queryInfo;
    if (!clean) return 1;
    const title = (item.titlePlain || item.title || '').toLowerCase();
    const num = (item.num || '').toLowerCase();
    const headings = (item.headingsText || '').toLowerCase();
    const body = (item.bodyText || '').toLowerCase();

    let score = 0;

    // 1. Exact title phrase or exact chapter number
    if (title === clean || num === clean) {
      score = Math.max(score, 700);
    } else if (hasWord(title, clean)) {
      score = Math.max(score, 620);
    } else if (title.includes(clean)) {
      score = Math.max(score, 560);
    }

    // 2. Title tokens
    if (literalTokens.length > 0) {
      const matchedTitleWords = literalTokens.filter(t => hasWord(title, t));
      const matchedTitleSub = literalTokens.filter(t => title.includes(t));
      if (matchedTitleWords.length === literalTokens.length) {
        score = Math.max(score, 520);
      } else if (matchedTitleSub.length === literalTokens.length) {
        score = Math.max(score, 470);
      } else if (matchedTitleWords.length > 0) {
        score = Math.max(score, 420 + matchedTitleWords.length * 10);
      } else if (matchedTitleSub.length > 0) {
        score = Math.max(score, 390 + matchedTitleSub.length * 10);
      }
    }

    // 3. Heading matches
    if (hasWord(headings, clean)) {
      score = Math.max(score, 360);
    } else if (headings.includes(clean)) {
      score = Math.max(score, 330);
    } else if (literalTokens.length > 0 && literalTokens.every(t => headings.includes(t))) {
      score = Math.max(score, 310);
    } else if (literalTokens.some(t => hasWord(headings, t))) {
      score = Math.max(score, 285);
    }

    // 4. Literal body matches
    if (hasWord(body, clean)) {
      score = Math.max(score, 250);
    } else if (body.includes(clean)) {
      score = Math.max(score, 220);
    } else if (literalTokens.length > 1 && literalTokens.every(t => (title + ' ' + headings + ' ' + body).includes(t))) {
      score = Math.max(score, 200);
    } else if (literalTokens.length > 0 && literalTokens.some(t => hasWord(body, t))) {
      score = Math.max(score, 175);
    } else if (literalTokens.length > 0 && literalTokens.some(t => body.includes(t))) {
      score = Math.max(score, 150);
    }

    // 5. Synonym matches (strictly lower weight than literal matches)
    if (score === 0 && synonymTerms.length > 0) {
      if (synonymTerms.some(s => hasWord(title, s))) {
        score = 120;
      } else if (synonymTerms.some(s => title.includes(s) || hasWord(headings, s))) {
        score = 95;
      } else if (synonymTerms.some(s => hasWord(body, s))) {
        score = 65;
      } else if (synonymTerms.some(s => body.includes(s))) {
        score = 40;
      }
    }

    // Slight boost for chapters over quick-action shortcuts when score is close on literal query
    if (score > 0 && item.isQuickAction && score < 560) {
      score -= 15;
    }

    return score;
  }

  function rankSearchItems(rawQuery, items, synonyms) {
    const queryInfo = expandQueryTerms(rawQuery, synonyms);
    if (!queryInfo.clean) return items.slice();
    return items
      .map((item, idx) => ({ item, idx, score: scoreSearchItem(item, queryInfo) }))
      .filter(entry => entry.score > 0)
      .sort((a, b) => (b.score - a.score) || (a.idx - b.idx))
      .map(entry => entry.item);
  }

  function buildSearchExcerpt(sentences, rawQuery, synonyms) {
    const { clean, literalTokens, synonymTerms } = expandQueryTerms(rawQuery, synonyms);
    if (!clean || !Array.isArray(sentences) || !sentences.length) return '';
    const orderedTerms = [clean, ...literalTokens.filter(t => t !== clean), ...synonymTerms];

    let chosenSentence = '';
    let matchedTerm = '';

    // Prefer a sentence containing the literal query or literal token before falling back to synonyms
    for (const term of orderedTerms) {
      const wordRe = new RegExp(`(?:^|[^a-z0-9])${escapeRegex(term)}(?:$|[^a-z0-9])`, 'i');
      const foundWord = sentences.find(s => wordRe.test(s));
      if (foundWord) {
        chosenSentence = foundWord;
        matchedTerm = term;
        break;
      }
      const foundSub = sentences.find(s => s.toLowerCase().includes(term));
      if (foundSub) {
        chosenSentence = foundSub;
        matchedTerm = term;
        break;
      }
    }

    if (!chosenSentence) return '';
    let text = chosenSentence.replace(/\s+/g, ' ').trim();
    if (text.length > 132) {
      const pos = text.toLowerCase().indexOf(matchedTerm.toLowerCase());
      const start = pos >= 0 ? Math.max(0, pos - 36) : 0;
      const end = Math.min(text.length, start + 124);
      text = (start > 0 ? '…' : '') + text.slice(start, end).trim() + (end < text.length ? '…' : '');
    }
    const safe = escapeHtml(text);
    const hiRe = new RegExp(`(${escapeRegex(matchedTerm)})`, 'i');
    return safe.replace(hiRe, '<mark>$1</mark>');
  }

  const exported = {
    RELEASE,
    BENCHMARKS,
    FPGA_TIMING,
    ALLOWED_TRACE_CYCLES,
    TRACE_FRAMES,
    deriveSchedulingDelta,
    computeClockComparison,
    parseTraceCycle,
    parseRoute,
    expandQueryTerms,
    scoreSearchItem,
    rankSearchItems,
    buildSearchExcerpt
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    root.C7_DATA = exported;
    root.C7_PDF_URL = RELEASE.pdfUrl;
  }
})(typeof window !== 'undefined' ? window : globalThis);
