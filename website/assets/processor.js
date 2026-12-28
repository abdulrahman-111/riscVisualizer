/* Interactive isometric 5-stage processor diagram for Chapter 1.1 */
(() => {
  function stageModel(opA = 12, opB = 7) {
    const sum = (opA + opB) | 0;
    return {
      opA,
      opB,
      sum,
      stages: [
        {
          x: 144, y: 244, name: 'Fetch', short: 'IF', detail: 'PC + 4', color: '#9aced1',
          wireValue: '0x002081B3', wirePos: [255, 174],
          inputs: 'PC = 0x80000000', op: 'Read IMEM · PC + 4', result: 'add x3, x1, x2',
          labelPos: [-52, 90], detailPos: [-52, 111],
          alt: `Fetch reads instruction add x3, x1, x2 at PC and computes PC + 4.`
        },
        {
          x: 368, y: 112, name: 'Decode', short: 'ID', detail: `x1=${opA}, x2=${opB}`, color: '#8ce0bd',
          wireValue: `${opA}, ${opB}`, wirePos: [368, 192],
          inputs: 'rs1 = x1, rs2 = x2', op: 'Read register file', result: `${opA} and ${opB}`,
          labelPos: [-122, -42], detailPos: [-122, -21],
          alt: `Decode identifies ADD, reads x1 = ${opA} and x2 = ${opB}, and targets destination x3.`
        },
        {
          x: 368, y: 264, name: 'Execute', short: 'EX', detail: `${opA} + ${opB} = ${sum}`, color: '#6ed8af',
          wireValue: `${sum}`, wirePos: [480, 294],
          inputs: `${opA} and ${opB}`, op: 'ALU Add', result: `${sum}`,
          labelPos: [122, -84], detailPos: [122, -63],
          alt: `Execute adds ${opA} and ${opB} in the ALU to produce ${sum}.`
        },
        {
          x: 592, y: 244, name: 'Memory', short: 'MEM', detail: 'Pass through', color: '#a3c7a6',
          wireValue: `x3 ← ${sum}`, wirePos: [498, 355],
          inputs: `ALU = ${sum}`, op: 'Bypass RAM (no load/store)', result: `${sum} → WB`,
          labelPos: [54, 90], detailPos: [54, 111],
          alt: `Memory passes ALU result ${sum} onward without reading or writing RAM.`
        },
        {
          x: 368, y: 414, name: 'Writeback', short: 'WB', detail: `x3 = ${sum}`, color: '#96cde5',
          wireValue: `x3 = ${sum}`, wirePos: [368, 464],
          inputs: `${sum}`, op: 'Write register', result: `x3 = ${sum}`,
          labelPos: [0, 88], detailPos: [0, 108],
          alt: `Writeback commits ${sum} to destination register x3 on the rising clock edge.`
        }
      ]
    };
  }

  function block(x, y, w, h, z, c) {
    const l = x - w, r = x + w, t = y - h, b = y + h;
    return `<g stroke="#173831" stroke-width="1.15" stroke-linejoin="round">
      <path fill="${c}" d="M${l} ${y}l${w} ${h} ${w} -${h}v${z}l-${w} ${h} -${w} -${h}Z"/>
      <path fill="#0b241f" opacity=".16" d="M${r} ${y}l-${w} ${h}v${z}l${w} -${h}Z"/>
      <path fill="${c}" d="M${l} ${y}L${x} ${t} ${r} ${y} ${x} ${b}Z"/>
      <path d="M${x} ${b}v${z}"/></g>`;
  }

  const list = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

  function icon(i, c) {
    if (i === 0) return list(3, k => block(0, -24 - k * 12, 54, 28, 10, k === 2 ? c : '#d4f3ea')) + '<text y="-43">PC</text>';
    if (i === 1) return list(4, k => block(-36 + 23 * k, -14 - 11 * k, 34, 17, 12, k % 2 ? c : '#b6e2d5')) +
      list(4, k => `<circle cx="${-37 + 23 * k}" cy="${-15 - 11 * k}" r="4" fill="#185848"/>`);
    if (i === 2) return list(9, k => [-1, 1].map(d => block(d * (13 + 6 * k), 12 - k * 3, 5, 3, 7, '#749a8c')).join('')) +
      block(0, -20, 65, 33, 18, c) + block(0, -44, 54, 28, 11, '#ceffe9') + '<text y="-39">ALU</text>';
    if (i === 3) return `<g transform="matrix(1 .5 0 1 -49 -67)" stroke="#344a43"><rect width="98" height="48" rx="3" fill="${c}"/>` +
      `${list(4, k => `<rect x="${6 + 23 * k}" y="8" width="17" height="25" fill="#42564e"/>`)}` +
      `${list(15, k => `<rect x="${4 + 6 * k}" y="41" width="3" height="7" stroke="none" fill="#c3fc57"/>`)}</g>`;
    return list(4, k => block(0, -23 - k * 11, 54, 27, 9, k === 3 ? c : '#d1eee4')) + '<text y="-50">x3</text>';
  }

  const WIRES = [
    'M58 202L144 245',
    'M144 245L368 113',
    'M368 113V264',
    'M368 264L470 314L592 244',
    'M592 244V303L368 414'
  ];

  function processor(active, opA = 12, opB = 7, hideResult = false) {
    const model = stageModel(opA, opB);
    const cur = model.stages[active] || model.stages[0];
    const displaySum = hideResult && active < 4 ? '?' : String(model.sum);

    const wiresHtml = WIRES.map((d, i) => {
      const isLive = active === i;
      const isDone = i < active;
      return `<path d="${d}" stroke="var(--rail)" fill="none" stroke-width="7" stroke-linecap="round"/>` +
        `<path class="wire ${isLive ? 'live' : isDone ? 'done-wire' : ''}" d="${d}" stroke-width="3.2" fill="none" marker-end="${isLive ? 'url(#chipArrowLive)' : 'url(#chipArrow)'}"/>`;
    }).join('');

    const activeWireVal = active === 0 ? 'PC = 0x80000000'
      : active === 1 ? `x1=${opA}, x2=${opB}`
      : active === 2 ? `${opA} + ${opB}`
      : active === 3 ? (hideResult ? 'ALU → WB' : `ALU = ${model.sum}`)
      : `x3 ← ${model.sum}`;
    const pillPos = [[98, 210], [250, 174], [368, 192], [486, 294], [500, 355]][active];
    const pillW = Math.max(82, activeWireVal.length * 8.4 + 18);

    const nodesHtml = model.stages.map((st, i) => {
      const isChosen = i === active;
      const detailTxt = i === 2 && hideResult ? `${opA} + ${opB} = ?`
        : i === 4 && hideResult && active < 4 ? 'x3 = ?'
        : st.detail;
      return `<g class="node ${isChosen ? 'chosen' : ''}" transform="translate(${st.x} ${st.y})" tabindex="0" role="button" aria-pressed="${isChosen}" aria-label="Stage ${i + 1}: ${st.name}. ${detailTxt}" data-go="${i}">
        <ellipse class="focus-ring" cy="-6" rx="108" ry="56" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-dasharray="6 4"/>
        <ellipse cy="24" rx="101" ry="46" fill="#082820" opacity=".10"/>
        ${block(0, 0, 99, 49, 16, isChosen ? '#8cc34a' : '#649289')}
        ${block(0, -9, 99, 49, 9, isChosen ? '#c3fc57' : '#a9d4c7')}
        ${icon(i, st.color)}
        <g transform="translate(${st.labelPos[0] - 48} ${st.labelPos[1] - 14})">
          <rect class="stage-badge" width="22" height="19" rx="4"/>
          <text class="stage-badge-txt" x="11" y="13.5">${i + 1}</text>
        </g>
        <text class="stageLabel" x="${st.labelPos[0] + 10}" y="${st.labelPos[1]}">${st.name}</text>
        <text class="detail" x="${st.detailPos[0]}" y="${st.detailPos[1]}">${detailTxt}</text>
      </g>`;
    }).join('');

    const ioInputs = cur.inputs;
    const ioOp = cur.op;
    const ioRes = (active >= 2 && hideResult && active < 4) ? '? (predict x3 below)' : cur.result;

    return `<div class="intro-bar">
        <span class="intro-inst">add x3, x1, x2</span>
        <span class="op-inputs">
          <label>x1 <input type="number" id="opA" value="${opA}" min="-999" max="999" aria-label="Source register x1 value"></label>
          <label>x2 <input type="number" id="opB" value="${opB}" min="-999" max="999" aria-label="Source register x2 value"></label>
          <button type="button" id="resetOps" title="Reset operands to 12 and 7">Reset 12 + 7</button>
        </span>
      </div>
      <div class="chip-wrap">
        <svg class="chip" viewBox="0 0 736 535" role="img" aria-label="Interactive five-stage processor following add x3, x1, x2 with x1=${opA} and x2=${opB}. Active stage: ${active + 1} ${cur.name}.">
          <defs>
            <pattern width="48" height="24" id="grid" patternUnits="userSpaceOnUse"><path d="M0 0L48 24M48 0L0 24" stroke="currentColor" opacity=".10" stroke-width=".8"/></pattern>
            <radialGradient id="fade"><stop offset="50%" stop-color="white"/><stop offset="100%" stop-color="white" stop-opacity="0"/></radialGradient>
            <mask id="mask"><rect width="100%" height="100%" fill="url(#fade)"/></mask>
            <marker id="chipArrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path fill="var(--rail)" d="M0 0L7 3.5L0 7Z"/></marker>
            <marker id="chipArrowLive" markerWidth="8" markerHeight="8" refX="6.5" refY="4" orient="auto"><path fill="var(--accent)" d="M0 0L8 4L0 8Z"/></marker>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" mask="url(#mask)"/>
          ${wiresHtml}
          ${nodesHtml}
          <g class="wire-pill" transform="translate(${pillPos[0] - pillW / 2} ${pillPos[1] - 13})">
            <rect class="wire-val-bg" width="${pillW}" height="24" rx="12"/>
            <text class="wire-val" x="${pillW / 2}" y="16">${activeWireVal}</text>
          </g>
        </svg>
      </div>
      <div class="io-strip" aria-live="polite">
        <div><span>Inputs</span><strong>${ioInputs}</strong></div>
        <div><span>Operation</span><strong>${ioOp}</strong></div>
        <div><span>Result</span><strong>${ioRes}</strong></div>
      </div>
      <div class="predict-bar">
        <label for="predictX3"><strong>Predict x3</strong> before Writeback:</label>
        <input id="predictX3" type="number" placeholder="?" aria-label="Predict destination register x3 value">
        <button type="button" id="checkPredict">Check</button>
        <span id="predictMsg" class="predict-msg" role="status">${hideResult && active < 4 ? 'Enter your sum or step to Writeback to reveal x3.' : `x3 = ${displaySum}`}</span>
      </div>
      <details class="sr-alt">
        <summary>Text summary of all 5 stages (active: ${active + 1} · ${cur.name})</summary>
        <ul>${model.stages.map((st, i) => `<li><strong>${i + 1}. ${st.name} (${st.short})${i === active ? ' — Active' : ''}:</strong> ${st.alt}</li>`).join('')}</ul>
      </details>`;
  }

  window.processor = processor;
  window.processorModel = stageModel;
})();
