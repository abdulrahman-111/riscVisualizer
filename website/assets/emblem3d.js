/* Zero-dependency interactive 3D faceted emblem engine for C7 logo and AG/Z7/SH/AE/MA monograms */
(() => {
  const TAU = Math.PI * 2;
  const reduceMotionQuery = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  const isReducedMotion = () => !!(reduceMotionQuery && reduceMotionQuery.matches);
  const isLightTheme = () => document.documentElement.classList.contains('light');

  // Unified C7 emerald & lime hardware palette shared across C7 logo and all member monograms
  const UNIFIED_PALETTE = Object.freeze({
    darkEdge: '#c3fc57',
    darkWire: '#83dabc',
    darkFace: [34, 84, 72],
    darkSide: [18, 52, 45],
    lightEdge: '#006c4c',
    lightWire: '#1d9b74',
    lightFace: [208, 240, 227],
    lightSide: [148, 206, 184]
  });

  const ACCENTS = {
    c7: UNIFIED_PALETTE,
    ag: UNIFIED_PALETTE,
    z7: UNIFIED_PALETTE,
    sh: UNIFIED_PALETTE,
    ae: UNIFIED_PALETTE,
    ma: UNIFIED_PALETTE
  };

  // Helper: build an extruded 3D mesh from a list of 2D convex/simple polygon pieces + optional internal facet lines
  // Coordinates are in abstract units; buildModel normalizes them cleanly around (0, 0) into [-1, 1] scale.
  function buildModel(polygons, facetLines, depth = 0.24, ring = true) {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    polygons.forEach(poly => poly.forEach(([x, y]) => {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }));
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const span = Math.max(maxX - minX, maxY - minY, 1);
    const scale = 1.68 / span;

    const normPt = ([x, y]) => [(x - cx) * scale, (y - cy) * scale];
    const hz = depth / 2;

    const faces = [];
    const outlines = [];
    const wires = [];

    polygons.forEach(rawPoly => {
      const pts = rawPoly.map(normPt);
      const n = pts.length;
      if (n < 3) return;

      // Ensure consistent winding (signed area in screen Y-down coords)
      let area = 0;
      for (let i = 0; i < n; i++) {
        const [x1, y1] = pts[i];
        const [x2, y2] = pts[(i + 1) % n];
        area += x1 * y2 - x2 * y1;
      }
      const ordered = area < 0 ? pts.slice().reverse() : pts;

      // Front and back polygons (fan-triangulated from centroid for subtle crystal facet lighting)
      let mx = 0, my = 0;
      ordered.forEach(([x, y]) => { mx += x; my += y; });
      mx /= n;
      my /= n;

      // Store whole front/back cap faces (plus subtle normal perturbation per fan tri for crystalline look)
      for (let i = 0; i < n; i++) {
        const p1 = ordered[i];
        const p2 = ordered[(i + 1) % n];
        const tilt = ((i % 3) - 1) * 0.06;
        faces.push({
          kind: 'front',
          verts: [[mx, my, hz], [p1[0], p1[1], hz], [p2[0], p2[1], hz]],
          nBias: [tilt, -tilt * 0.7, 1]
        });
        faces.push({
          kind: 'back',
          verts: [[mx, my, -hz], [p2[0], p2[1], -hz], [p1[0], p1[1], -hz]],
          nBias: [-tilt, tilt * 0.7, -1]
        });
      }

      // Extruded side walls
      for (let i = 0; i < n; i++) {
        const p1 = ordered[i];
        const p2 = ordered[(i + 1) % n];
        faces.push({
          kind: 'side',
          verts: [
            [p1[0], p1[1], hz],
            [p1[0], p1[1], -hz],
            [p2[0], p2[1], -hz],
            [p2[0], p2[1], hz]
          ]
        });
      }

      // Front & back perimeter wireframes
      outlines.push(ordered.map(([x, y]) => [x, y, hz]));
      outlines.push(ordered.map(([x, y]) => [x, y, -hz]));
    });

    (facetLines || []).forEach(line => {
      const pts = line.map(normPt);
      wires.push(pts.map(([x, y]) => [x, y, hz + 0.004]));
      wires.push(pts.map(([x, y]) => [x, y, -hz - 0.004]));
    });

    // Optional subtle chamfered silicon/hex framing ring behind the monogram
    const halo = [];
    if (ring) {
      const sides = 8;
      const r = 1.18;
      for (let i = 0; i < sides; i++) {
        const a = (i / sides) * TAU + Math.PI / 8;
        halo.push([Math.cos(a) * r, Math.sin(a) * r * 0.84, -hz * 1.15]);
      }
    }

    return { faces, outlines, wires, halo };
  }

  // --- Exact C7 SVG geometry (split cleanly into convex/simple crystal polygons matching website/assets/c7.svg) ---
  function createC7Model() {
    // Exact C7 outer 'C' decomposed into clean faceted strips following the exact c7.svg vertices
    const cPieces = [
      // Top-right cap of C
      [[192, 87], [269, 131], [241, 166], [193, 139]],
      // Upper-left crown of C
      [[111, 132], [192, 87], [193, 139], [159, 136]],
      // Upper-left cheek of C
      [[83, 212], [111, 132], [159, 136], [124, 248]],
      // Lower-left cheek of C
      [[83, 212], [124, 248], [159, 293], [112, 294]],
      // Bottom base of C
      [[112, 294], [159, 293], [193, 286], [193, 337]],
      // Bottom-right jaw of C
      [[193, 286], [241, 260], [272, 295], [193, 337]]
    ];
    // Exact '7' from c7.svg decomposed into top bar + diagonal stem
    const sevenPieces = [
      [[274, 92], [423, 92], [423, 138], [274, 138]],
      [[374, 138], [423, 138], [332, 337], [280, 337]]
    ];
    // Exact internal facet lines from c7.svg
    const facetLines = [
      [[111, 132], [159, 136], [192, 87], [241, 166], [193, 139], [83, 212], [159, 136]],
      [[83, 212], [159, 293], [111, 132], [193, 139], [269, 131]],
      [[124, 248], [112, 294], [193, 286], [272, 295]],
      [[193, 337], [241, 260], [193, 286], [159, 293], [193, 337]],
      [[274, 92], [374, 138], [423, 92], [274, 138]],
      [[332, 337], [374, 138], [423, 138], [280, 337]]
    ];
    return buildModel([...cPieces, ...sevenPieces], facetLines, 0.28, false);
  }

  // --- Low-Poly Faceted Geometric Letter Primitives (200 x 240 local grid per glyph, matching C7 aesthetic) ---
  function shift(polys, dx, dy = 0) {
    return polys.map(poly => poly.map(([x, y]) => [x + dx, y + dy]));
  }
  function shiftLines(lines, dx, dy = 0) {
    return lines.map(line => line.map(([x, y]) => [x + dx, y + dy]));
  }

  const GLYPHS = {
    A: {
      polys: [
        [[72, 0], [118, 0], [140, 42], [50, 42]],          // apex cap
        [[50, 42], [92, 42], [44, 230], [0, 230]],         // left leg
        [[98, 42], [140, 42], [190, 230], [146, 230]],     // right leg
        [[42, 132], [148, 132], [158, 170], [32, 170]]     // crossbar
      ],
      wires: [
        [[72, 0], [92, 42], [42, 132], [0, 230]],
        [[118, 0], [98, 42], [148, 132], [190, 230]],
        [[50, 42], [140, 42]]
      ]
    },
    G: {
      polys: [
        [[52, 0], [174, 0], [186, 40], [42, 40]],          // top bar
        [[10, 40], [54, 40], [46, 190], [0, 190]],         // left spine
        [[0, 190], [174, 190], [186, 230], [42, 230]],     // bottom bar
        [[134, 112], [186, 112], [186, 214], [138, 214]],  // right lower jaw
        [[92, 108], [186, 108], [186, 146], [92, 146]]     // inner spur
      ],
      wires: [
        [[52, 0], [42, 40], [0, 190], [42, 230]],
        [[174, 0], [134, 112], [186, 146], [174, 190]]
      ]
    },
    Z: {
      polys: [
        [[4, 0], [184, 0], [184, 42], [4, 42]],            // top bar
        [[126, 42], [184, 42], [62, 188], [4, 188]],       // diagonal slash
        [[4, 188], [184, 188], [184, 230], [4, 230]]       // bottom bar
      ],
      wires: [
        [[4, 0], [126, 42], [4, 188]],
        [[184, 0], [62, 188], [184, 230]]
      ]
    },
    '7': {
      polys: [
        [[4, 0], [184, 0], [184, 44], [4, 44]],            // top bar
        [[126, 44], [184, 44], [86, 230], [28, 230]]       // diagonal stem
      ],
      wires: [
        [[4, 0], [126, 44], [184, 0]],
        [[86, 230], [126, 44], [184, 44], [28, 230]]
      ]
    },
    S: {
      polys: [
        [[28, 0], [176, 0], [176, 40], [16, 40]],          // top bar
        [[6, 40], [54, 40], [54, 102], [6, 102]],          // upper-left vertical
        [[16, 94], [168, 94], [180, 134], [26, 134]],      // mid bar
        [[134, 130], [182, 130], [182, 192], [134, 192]],  // lower-right vertical
        [[8, 190], [172, 190], [158, 230], [8, 230]]       // bottom bar
      ],
      wires: [
        [[28, 0], [54, 40], [16, 94], [168, 94]],
        [[180, 134], [134, 192], [158, 230]]
      ]
    },
    H: {
      polys: [
        [[4, 0], [52, 0], [52, 230], [4, 230]],            // left pillar
        [[136, 0], [184, 0], [184, 230], [136, 230]],      // right pillar
        [[52, 92], [136, 92], [136, 136], [52, 136]]       // bridge
      ],
      wires: [
        [[4, 0], [52, 92], [136, 136], [184, 230]],
        [[52, 0], [4, 230]],
        [[136, 0], [184, 230]]
      ]
    },
    E: {
      polys: [
        [[4, 0], [52, 0], [52, 230], [4, 230]],            // spine
        [[52, 0], [178, 0], [178, 40], [52, 40]],          // top arm
        [[52, 94], [154, 94], [154, 134], [52, 134]],      // middle arm
        [[52, 190], [178, 190], [178, 230], [52, 230]]     // bottom arm
      ],
      wires: [
        [[4, 0], [52, 40], [4, 114], [52, 190], [4, 230]],
        [[52, 0], [178, 40]],
        [[52, 190], [178, 230]]
      ]
    },
    M: {
      polys: [
        [[0, 0], [46, 0], [46, 230], [0, 230]],            // left pillar
        [[46, 0], [104, 116], [104, 168], [46, 62]],       // left chevron
        [[104, 116], [162, 0], [162, 62], [104, 168]],     // right chevron
        [[162, 0], [208, 0], [208, 230], [162, 230]]       // right pillar
      ],
      wires: [
        [[0, 0], [46, 62], [0, 230]],
        [[208, 0], [162, 62], [208, 230]],
        [[46, 0], [104, 168], [162, 0]]
      ]
    }
  };

  function createPairModel(leftChar, rightChar) {
    const gL = GLYPHS[leftChar];
    const gR = GLYPHS[rightChar];
    const gap = leftChar === 'M' ? 236 : 216;
    const polys = [...shift(gL.polys, 0), ...shift(gR.polys, gap)];
    const wires = [...shiftLines(gL.wires, 0), ...shiftLines(gR.wires, gap)];
    return buildModel(polys, wires, 0.28, true);
  }

  const MODELS = {
    c7: createC7Model(),
    ag: createPairModel('A', 'G'),
    z7: createPairModel('Z', '7'),
    sh: createPairModel('S', 'H'),
    ae: createPairModel('A', 'E'),
    ma: createPairModel('M', 'A')
  };

  // --- 3D Vector Math ---
  function rotatePt([x, y, z], rx, ry) {
    // Rotate around Y (yaw) then X (pitch)
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const x1 = x * cy + z * sy;
    const z1 = -x * sy + z * cy;
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const y2 = y * cx - z1 * sx;
    const z2 = y * sx + z1 * cx;
    return [x1, y2, z2];
  }

  function cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }

  function normalize(v) {
    const len = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / len, v[1] / len, v[2] / len];
  }

  const LIGHT_MAIN = normalize([-0.42, -0.58, 0.72]);
  const LIGHT_RIM = normalize([0.65, 0.35, 0.45]);

  // --- Active Canvas Registry ---
  const instances = new Map();
  let rafId = 0;

  const observer = typeof IntersectionObserver !== 'undefined'
    ? new IntersectionObserver(entries => {
        entries.forEach(entry => {
          const inst = instances.get(entry.target);
          if (inst) {
            inst.visible = entry.isIntersecting;
            if (inst.visible) ensureLoop();
          }
        });
      }, { threshold: 0.02 })
    : null;

  function renderInstance(inst, now) {
    const { canvas, ctx, model, palette, interactive } = inst;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width || parseInt(canvas.getAttribute('width'), 10) || 80));
    const h = Math.max(1, Math.round(rect.height || parseInt(canvas.getAttribute('height'), 10) || 64));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const reduced = isReducedMotion();
    const t = (now - inst.t0) * 0.001 + inst.phase;

    if (inst.dragging) {
      // User directly orbiting
    } else if (reduced) {
      inst.rx += (inst.targetRx - inst.rx) * 0.16;
      inst.ry += (inst.targetRy - inst.ry) * 0.16;
    } else {
      // Inertia decay + gentle idle sinusoidal sway
      inst.vx *= 0.92;
      inst.vy *= 0.92;
      inst.userRx += inst.vx;
      inst.userRy += inst.vy;
      // Gently relax pitch back toward neutral
      inst.userRx *= 0.985;
      const idleAmpY = interactive ? 0.36 : 0.28;
      const idleAmpX = interactive ? 0.13 : 0.10;
      const idleRy = Math.sin(t * 0.85) * idleAmpY;
      const idleRx = Math.cos(t * 0.62) * idleAmpX + 0.09;
      inst.ry = inst.userRy + idleRy + inst.hoverRy;
      inst.rx = Math.max(-1.05, Math.min(1.05, inst.userRx + idleRx + inst.hoverRx));
    }

    const light = isLightTheme();
    const edgeColor = light ? palette.lightEdge : palette.darkEdge;
    const wireColor = light ? palette.lightWire : palette.darkWire;
    const baseFace = light ? palette.lightFace : palette.darkFace;
    const baseSide = light ? palette.lightSide : palette.darkSide;

    const fov = 3.85;
    const scale = Math.min(w, h) * (inst.key === 'c7' ? 0.56 : 0.53);
    const cx = w / 2;
    const cy = h / 2 + (reduced ? 0 : Math.sin(t * 1.35) * (interactive ? 2.2 : 1.1));

    const project = ([x, y, z]) => {
      const p = fov / (fov - z);
      return [cx + x * scale * p, cy + y * scale * p, z, p];
    };

    // Soft ambient radial glow behind emblem
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, Math.min(w, h) * 0.5);
    if (light) {
      grad.addColorStop(0, 'rgba(0, 108, 76, 0.14)');
      grad.addColorStop(1, 'rgba(0, 108, 76, 0)');
    } else {
      grad.addColorStop(0, 'rgba(195, 252, 87, 0.16)');
      grad.addColorStop(0.55, 'rgba(131, 218, 188, 0.06)');
      grad.addColorStop(1, 'rgba(131, 218, 188, 0)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Optional framing octagonal silicon halo
    if (model.halo && model.halo.length) {
      ctx.beginPath();
      model.halo.forEach((pt, idx) => {
        const [px, py] = project(rotatePt(pt, inst.rx * 0.85, inst.ry * 0.85));
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.strokeStyle = light ? 'rgba(0, 108, 76, 0.22)' : 'rgba(131, 218, 188, 0.24)';
      ctx.lineWidth = interactive ? 1.2 : 0.9;
      ctx.stroke();
    }

    // Transform, light, and depth-sort all 3D faces
    const drawList = [];
    for (let i = 0; i < model.faces.length; i++) {
      const f = model.faces[i];
      const rVerts = f.verts.map(v => rotatePt(v, inst.rx, inst.ry));
      const a = rVerts[0], b = rVerts[1], c = rVerts[2];
      const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = normalize(cross(ab, ac));
      if (f.nBias) {
        const rb = rotatePt(f.nBias, inst.rx, inst.ry);
        n = normalize([n[0] * 0.72 + rb[0] * 0.28, n[1] * 0.72 + rb[1] * 0.28, n[2] * 0.72 + rb[2] * 0.28]);
      }

      // Cull back-facing polygons cleanly (camera looks from +Z toward origin)
      const facing = n[2];
      if (facing < -0.18 && f.kind !== 'side') continue;

      let avgZ = 0;
      const pVerts = rVerts.map(v => {
        avgZ += v[2];
        return project(v);
      });
      avgZ /= rVerts.length;

      const ndl = Math.max(0, n[0] * LIGHT_MAIN[0] + n[1] * LIGHT_MAIN[1] + n[2] * LIGHT_MAIN[2]);
      const rim = Math.max(0, n[0] * LIGHT_RIM[0] + n[1] * LIGHT_RIM[1] + n[2] * LIGHT_RIM[2]);
      const base = f.kind === 'side' ? baseSide : baseFace;
      const gain = f.kind === 'side'
        ? (light ? 0.68 + ndl * 0.34 : 0.58 + ndl * 0.85 + rim * 0.32)
        : (light ? 0.82 + ndl * 0.2 : 0.66 + ndl * 0.72 + rim * 0.24);

      const r = Math.min(255, Math.round(base[0] * gain));
      const g = Math.min(255, Math.round(base[1] * gain));
      const bl = Math.min(255, Math.round(base[2] * gain));

      drawList.push({
        z: avgZ,
        pVerts,
        fill: `rgb(${r},${g},${bl})`,
        isSide: f.kind === 'side'
      });
    }

    drawList.sort((a, b) => a.z - b.z);

    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    for (let i = 0; i < drawList.length; i++) {
      const item = drawList[i];
      ctx.beginPath();
      item.pVerts.forEach(([px, py], idx) => {
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fillStyle = item.fill;
      ctx.fill();
      if (item.isSide) {
        ctx.strokeStyle = light ? 'rgba(0, 108, 76, 0.28)' : 'rgba(131, 218, 188, 0.22)';
        ctx.lineWidth = 0.75;
        ctx.stroke();
      }
    }

    // Draw internal crystal facet wireframe on front-facing side
    const frontFacing = rotatePt([0, 0, 1], inst.rx, inst.ry)[2] >= 0;
    ctx.strokeStyle = wireColor;
    ctx.globalAlpha = light ? 0.68 : 0.62;
    ctx.lineWidth = interactive ? 1.15 : 0.85;
    model.wires.forEach((line, idx) => {
      const isFrontWire = idx % 2 === 0;
      if (isFrontWire !== frontFacing) return;
      ctx.beginPath();
      line.forEach((pt, pIdx) => {
        const [px, py] = project(rotatePt(pt, inst.rx, inst.ry));
        if (pIdx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    });

    // Crisp luminous outer perimeter edge (signature C7 lime/emerald glow)
    ctx.globalAlpha = 1;
    ctx.strokeStyle = edgeColor;
    ctx.lineWidth = interactive ? (w > 110 ? 2.1 : 1.7) : 1.35;
    model.outlines.forEach((poly, idx) => {
      const isFrontOutline = idx % 2 === 0;
      if (isFrontOutline !== frontFacing) return;
      ctx.beginPath();
      poly.forEach((pt, pIdx) => {
        const [px, py] = project(rotatePt(pt, inst.rx, inst.ry));
        if (pIdx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.stroke();
    });
  }

  function tick(now) {
    rafId = 0;
    // Prune detached canvases
    for (const [canvas, inst] of instances.entries()) {
      if (!canvas.isConnected) {
        if (observer) observer.unobserve(canvas);
        instances.delete(canvas);
        continue;
      }
      if (!inst.visible || document.hidden) continue;
      renderInstance(inst, now);
    }

    const needMore = !document.hidden && [...instances.values()].some(
      inst => inst.visible && (!isReducedMotion() || inst.dragging || Math.abs(inst.vx) > 0.0005 || Math.abs(inst.vy) > 0.0005)
    );
    if (needMore) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function ensureLoop() {
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function mountCanvas(canvas) {
    if (!canvas || instances.has(canvas)) return;
    const key = (canvas.dataset.emblem3d || 'c7').toLowerCase();
    const model = MODELS[key] || MODELS.c7;
    const palette = ACCENTS[key] || ACCENTS.c7;
    const interactive = canvas.dataset.emblemInteractive === 'true';
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const inst = {
      canvas,
      ctx,
      key,
      model,
      palette,
      interactive,
      visible: true,
      t0: performance.now(),
      phase: (['c7', 'ag', 'z7', 'sh', 'ae', 'ma'].indexOf(key) + 1) * 0.9,
      rx: 0.18,
      ry: -0.32,
      targetRx: 0.18,
      targetRy: -0.32,
      userRx: 0,
      userRy: 0,
      hoverRx: 0,
      hoverRy: 0,
      vx: 0,
      vy: 0,
      dragging: false,
      lastX: 0,
      lastY: 0
    };

    if (interactive) {
      canvas.style.touchAction = 'none';
      canvas.addEventListener('pointerdown', e => {
        inst.dragging = true;
        inst.lastX = e.clientX;
        inst.lastY = e.clientY;
        inst.vx = 0;
        inst.vy = 0;
        try { canvas.setPointerCapture(e.pointerId); } catch {}
        canvas.classList.add('is-dragging');
        ensureLoop();
      });
      canvas.addEventListener('pointermove', e => {
        if (inst.dragging) {
          const dx = e.clientX - inst.lastX;
          const dy = e.clientY - inst.lastY;
          inst.lastX = e.clientX;
          inst.lastY = e.clientY;
          inst.vy = dx * 0.012;
          inst.vx = dy * 0.012;
          inst.ry += inst.vy;
          inst.rx = Math.max(-1.1, Math.min(1.1, inst.rx + inst.vx));
          inst.userRy = inst.ry;
          inst.userRx = inst.rx;
          inst.targetRx = inst.rx;
          inst.targetRy = inst.ry;
          ensureLoop();
        } else {
          const r = canvas.getBoundingClientRect();
          const nx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
          const ny = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
          inst.hoverRy = nx * 0.35;
          inst.hoverRx = ny * 0.22;
          if (isReducedMotion()) {
            inst.targetRy = -0.32 + inst.hoverRy;
            inst.targetRx = 0.18 + inst.hoverRx;
            ensureLoop();
          }
        }
      });
      const endDrag = e => {
        if (!inst.dragging) return;
        inst.dragging = false;
        canvas.classList.remove('is-dragging');
        try { canvas.releasePointerCapture(e.pointerId); } catch {}
      };
      canvas.addEventListener('pointerup', endDrag);
      canvas.addEventListener('pointercancel', endDrag);
      canvas.addEventListener('pointerleave', () => {
        inst.hoverRx = 0;
        inst.hoverRy = 0;
        if (isReducedMotion()) {
          inst.targetRx = 0.18;
          inst.targetRy = -0.32;
          ensureLoop();
        }
      });
    }

    instances.set(canvas, inst);
    if (observer) observer.observe(canvas);
    renderInstance(inst, performance.now());
    ensureLoop();
  }

  function mountAll(root = document) {
    // Clean up any detached canvases first
    for (const canvas of [...instances.keys()]) {
      if (!canvas.isConnected) {
        if (observer) observer.unobserve(canvas);
        instances.delete(canvas);
      }
    }
    root.querySelectorAll('canvas[data-emblem3d]').forEach(mountCanvas);
  }

  function redrawAll() {
    const now = performance.now();
    instances.forEach(inst => {
      if (inst.canvas.isConnected) renderInstance(inst, now);
    });
    ensureLoop();
  }

  // Sync automatically with theme toggle and tab visibility
  new MutationObserver(redrawAll).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) ensureLoop(); });
  if (reduceMotionQuery && reduceMotionQuery.addEventListener) {
    reduceMotionQuery.addEventListener('change', redrawAll);
  }

  window.C7_3D = { mountAll, redrawAll, MODELS };
})();
