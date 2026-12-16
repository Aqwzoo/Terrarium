const TRUNK_PALETTES = {
  NW: {
    id: 'NW',
    name: 'Violet',
    hex: '#a855f7',
    core: '#d8b4fe',
    rgb: '168, 85, 247',
    coreRgb: '216, 180, 254',
    angle: (-3 * Math.PI) / 4
  },
  NE: {
    id: 'NE',
    name: 'Indigo',
    hex: '#818cf8',
    core: '#c7d2fe',
    rgb: '129, 140, 248',
    coreRgb: '199, 210, 254',
    angle: -Math.PI / 4
  },
  W: {
    id: 'W',
    name: 'Rose',
    hex: '#f43f5e',
    core: '#fda4af',
    rgb: '244, 63, 94',
    coreRgb: '253, 164, 175',
    angle: Math.PI
  },
  SW: {
    id: 'SW',
    name: 'Emerald',
    hex: '#10b981',
    core: '#6ee7b7',
    rgb: '16, 185, 129',
    coreRgb: '110, 231, 183',
    angle: (3 * Math.PI) / 4
  },
  S: {
    id: 'S',
    name: 'Cyan',
    hex: '#06b6d4',
    core: '#67e8f9',
    rgb: '6, 182, 212',
    coreRgb: '103, 232, 249',
    angle: Math.PI / 2
  },
  SE: {
    id: 'SE',
    name: 'Amber',
    hex: '#f59e0b',
    core: '#fcd34d',
    rgb: '245, 158, 11',
    coreRgb: '252, 211, 77',
    angle: Math.PI / 4
  },
  SOMA: {
    id: 'SOMA',
    name: 'Soma',
    hex: '#f59e0b',
    core: '#fef3c7',
    rgb: '245, 158, 11',
    coreRgb: '254, 243, 199',
    angle: 0
  }
};

const TRUNK_SECTOR_LIST = [
  TRUNK_PALETTES.NW,
  TRUNK_PALETTES.NE,
  TRUNK_PALETTES.W,
  TRUNK_PALETTES.SW,
  TRUNK_PALETTES.S,
  TRUNK_PALETTES.SE
];

function classifyTrunkByAngle(x, y) {
  const theta = Math.atan2(y, x);
  let best = TRUNK_PALETTES.S;
  let minDiff = Infinity;

  for (let i = 0; i < TRUNK_SECTOR_LIST.length; i++) {
    const trunk = TRUNK_SECTOR_LIST[i];
    let diff = Math.abs(theta - trunk.angle);
    if (diff > Math.PI) diff = Math.PI * 2 - diff;
    if (diff < minDiff) {
      minDiff = diff;
      best = trunk;
    }
  }
  return best;
}

function hashEdgeSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

export class BioluminescentCanvasRenderer {
  constructor(canvas, store, physics, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.store = store;
    this.physics = physics;
    this.onSelectNode = callbacks.onSelectNode || (() => {});
    this.onNodeMoved = callbacks.onNodeMoved || (() => {});

    this.cam = {
      x: 0,
      y: 0,
      zoom: 0.72,
      targetX: 0,
      targetY: 0,
      targetZoom: 0.72,
      isAnimatingTarget: false,
      panVx: 0,
      panVy: 0
    };

    this.pointer = {
      isDown: false,
      moved: false,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      lastMoveTime: 0,
      dragNodeId: null
    };

    this.selectedNodeId = null;
    this.hoveredNodeId = null;
    this.packets = [];
    this.frameCounter = 0;
    this.twigCache = new Map();
    this.zoomReadoutEl = document.getElementById('zoomLevelReadout');

    this.bindEvents();
    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';
  }

  screenToWorld(sx, sy) {
    return {
      x: (sx - window.innerWidth * 0.5) / this.cam.zoom + this.cam.x,
      y: (sy - window.innerHeight * 0.5) / this.cam.zoom + this.cam.y
    };
  }

  worldToScreen(wx, wy) {
    return {
      x: (wx - this.cam.x) * this.cam.zoom + window.innerWidth * 0.5,
      y: (wy - this.cam.y) * this.cam.zoom + window.innerHeight * 0.5
    };
  }

  getNodeRadius(node) {
    const d = node.depth || 0;
    if (d === 0) return 11.5;
    if (d === 1) return 6.8;
    if (d === 2) return 4.8;
    if (d === 3) return 3.4;
    return 2.5;
  }

  getBranchStrokeWidth(targetDepth, isDirect) {
    const boost = isDirect ? 1.24 : 1.0;
    if (targetDepth <= 1) return 3.2 * boost;
    if (targetDepth === 2) return 2.1 * boost;
    if (targetDepth === 3) return 1.35 * boost;
    return 0.72 * boost;
  }

  resolveNodeTrunkPalette(node, cache) {
    if (!node) return TRUNK_PALETTES.S;
    if (cache.has(node.id)) return cache.get(node.id);

    const depth = node.depth || 0;
    if (depth === 0) {
      cache.set(node.id, TRUNK_PALETTES.SOMA);
      return TRUNK_PALETTES.SOMA;
    }

    let cursor = node;
    const visited = new Set([cursor.id]);
    while (cursor && cursor.parentId) {
      const parent = this.store.nodeMap.get(cursor.parentId);
      if (!parent || visited.has(parent.id)) break;
      if ((parent.depth || 0) === 0) break;
      visited.add(parent.id);
      cursor = parent;
    }

    const trunkPal = classifyTrunkByAngle(cursor.x || 0, cursor.y || 0);
    cache.set(node.id, trunkPal);
    return trunkPal;
  }

  getEdgeTwigs(linkId, isPrimary) {
    if (this.twigCache.has(linkId)) {
      return this.twigCache.get(linkId);
    }

    const baseSeed = hashEdgeSeed(linkId);
    const twigCount = isPrimary ? 6 : 3;
    const twigs = [];

    for (let i = 0; i < twigCount; i++) {
      const s1 = hashEdgeSeed(linkId + '_t_' + i);
      const s2 = hashEdgeSeed(linkId + '_a_' + i);
      const s3 = hashEdgeSeed(linkId + '_l_' + i);

      const tPos = 0.22 + ((i + s1 * 0.65) / twigCount) * 0.64;
      const side = (i % 2 === 0 ? 1 : -1) * (baseSeed > 0.5 ? 1 : -1);
      const branchAngle = side * (0.48 + s2 * 0.44);
      const length = (isPrimary ? 24 : 15) + s3 * (isPrimary ? 22 : 14);
      const hasSubFork = isPrimary && s2 > 0.55;

      twigs.push({
        t: Math.min(0.88, Math.max(0.18, tPos)),
        angle: branchAngle,
        length,
        bend: side * (0.18 + s1 * 0.22),
        hasSubFork
      });
    }

    this.twigCache.set(linkId, twigs);
    return twigs;
  }

  hitTest(sx, sy) {
    const world = this.screenToWorld(sx, sy);
    const pad = 12 / this.cam.zoom;
    let closest = null;
    let bestDist = Infinity;

    for (let i = this.store.vault.nodes.length - 1; i >= 0; i--) {
      const n = this.store.vault.nodes[i];
      const r = this.getNodeRadius(n) + pad;
      const d = Math.hypot(world.x - n.x, world.y - n.y);
      if (d <= r && d < bestDist) {
        closest = n;
        bestDist = d;
      }
    }
    return closest;
  }

  fitOverview() {
    const nodes = this.store.vault.nodes;
    this.cam.panVx = 0;
    this.cam.panVy = 0;

    if (nodes.length === 0) {
      this.cam.targetX = 0;
      this.cam.targetY = 0;
      this.cam.targetZoom = 0.72;
      this.cam.isAnimatingTarget = true;
      return;
    }

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.x < minX) minX = n.x;
      if (n.x > maxX) maxX = n.x;
      if (n.y < minY) minY = n.y;
      if (n.y > maxY) maxY = n.y;
    }

    const cx = (minX + maxX) * 0.5;
    const cy = (minY + maxY) * 0.5;
    const spanX = Math.max(360, maxX - minX + 320);
    const spanY = Math.max(360, maxY - minY + 320);
    const zx = (window.innerWidth * 0.80) / spanX;
    const zy = (window.innerHeight * 0.80) / spanY;

    this.cam.targetX = cx;
    this.cam.targetY = cy;
    this.cam.targetZoom = Math.min(1.35, Math.max(0.18, Math.min(zx, zy)));
    this.cam.isAnimatingTarget = true;
  }

  focusNode(node, rightDrawerOpen = false, leftDrawerOpen = false) {
    if (!node) return;
    this.cam.panVx = 0;
    this.cam.panVy = 0;
    const nextZoom = Math.min(2.4, Math.max(this.cam.targetZoom, 0.96));
    const offsetX = (rightDrawerOpen ? -145 : 0) + (leftDrawerOpen ? 120 : 0);
    this.cam.targetZoom = nextZoom;
    this.cam.targetX = node.x - offsetX / nextZoom;
    this.cam.targetY = node.y;
    this.cam.isAnimatingTarget = true;
  }

  burstNodePulses(nodeId) {
    const speedScale = this.store.vault.settings?.optics?.packetSpeed || 1.10;
    const trunkCache = new Map();

    for (let i = 0; i < this.store.links.length; i++) {
      const link = this.store.links[i];
      if (link.source === nodeId || link.target === nodeId) {
        const src = this.store.nodeMap.get(link.source);
        const dst = this.store.nodeMap.get(link.target);
        const reverse = link.target === nodeId && link.source !== nodeId;
        const activeNode = reverse ? dst : src;
        const pal = this.resolveNodeTrunkPalette(activeNode, trunkCache);

        this.packets.push({
          linkId: link.id,
          progress: 0,
          speed: (0.015 + Math.random() * 0.007) * speedScale,
          color: pal.core,
          glowHex: pal.hex,
          size: 2.8,
          reverse
        });
      }
    }

    if (this.packets.length > 130) {
      this.packets.splice(0, this.packets.length - 130);
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize());

    this.canvas.addEventListener('pointerdown', (e) => {
      this.pointer.isDown = true;
      this.pointer.moved = false;
      this.pointer.startX = e.clientX;
      this.pointer.startY = e.clientY;
      this.pointer.lastX = e.clientX;
      this.pointer.lastY = e.clientY;
      this.pointer.lastMoveTime = performance.now();

      // Stop any ongoing glide immediately on touch/click for zero-latency control
      this.cam.panVx = 0;
      this.cam.panVy = 0;
      this.cam.isAnimatingTarget = false;

      const hit = e.button === 0 ? this.hitTest(e.clientX, e.clientY) : null;
      if (hit) {
        this.pointer.dragNodeId = hit.id;
        this.physics.beginTemporaryDrag(hit.id);
        this.canvas.style.cursor = 'grabbing';
      } else {
        this.pointer.dragNodeId = null;
        this.canvas.classList.add('grabbing');
      }
      this.canvas.setPointerCapture(e.pointerId);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const now = performance.now();
      const dx = e.clientX - this.pointer.lastX;
      const dy = e.clientY - this.pointer.lastY;
      this.pointer.lastX = e.clientX;
      this.pointer.lastY = e.clientY;
      this.pointer.lastMoveTime = now;

      if (this.pointer.isDown) {
        if (Math.hypot(e.clientX - this.pointer.startX, e.clientY - this.pointer.startY) > 3) {
          this.pointer.moved = true;
        }

        if (this.pointer.dragNodeId) {
          const worldPt = this.screenToWorld(e.clientX, e.clientY);
          this.physics.moveTemporaryDrag(this.pointer.dragNodeId, worldPt.x, worldPt.y);
        } else {
          // 1:1 immediate zero-lag cursor displacement + smoothed velocity sampling
          const worldDx = dx / this.cam.zoom;
          const worldDy = dy / this.cam.zoom;
          this.cam.x -= worldDx;
          this.cam.y -= worldDy;
          this.cam.targetX = this.cam.x;
          this.cam.targetY = this.cam.y;

          this.cam.panVx = this.cam.panVx * 0.45 + (-worldDx) * 0.55;
          this.cam.panVy = this.cam.panVy * 0.45 + (-worldDy) * 0.55;
        }
        return;
      }

      const hoverNode = this.hitTest(e.clientX, e.clientY);
      this.hoveredNodeId = hoverNode ? hoverNode.id : null;
      this.canvas.style.cursor = hoverNode ? 'pointer' : 'grab';
    });

    this.canvas.addEventListener('pointerup', (e) => {
      if (this.canvas.hasPointerCapture(e.pointerId)) {
        this.canvas.releasePointerCapture(e.pointerId);
      }

      // If pointer rested > 55ms before release, zero momentum so stopped drags don't drift
      if (performance.now() - this.pointer.lastMoveTime > 55) {
        this.cam.panVx = 0;
        this.cam.panVy = 0;
      }

      const wasMoved = this.pointer.moved;
      const draggedId = this.pointer.dragNodeId;

      this.pointer.isDown = false;
      this.pointer.dragNodeId = null;
      this.physics.endTemporaryDrag();
      this.canvas.classList.remove('grabbing');

      if (draggedId && wasMoved) {
        this.onNodeMoved(draggedId);
      } else if (!wasMoved && e.button === 0) {
        const clicked = this.hitTest(e.clientX, e.clientY);
        if (clicked) {
          this.burstNodePulses(clicked.id);
          this.onSelectNode(clicked.id);
        }
      }

      const hoverNow = this.hitTest(e.clientX, e.clientY);
      this.canvas.style.cursor = hoverNow ? 'pointer' : 'grab';
    });

    this.canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.cam.panVx = 0;
        this.cam.panVy = 0;
        const worldBefore = this.screenToWorld(e.clientX, e.clientY);
        const factor = Math.exp(-e.deltaY * 0.0025);
        const nextZoom = Math.min(4.5, Math.max(0.08, this.cam.targetZoom * factor));

        this.cam.targetZoom = nextZoom;
        this.cam.targetX = worldBefore.x - (e.clientX - window.innerWidth * 0.5) / nextZoom;
        this.cam.targetY = worldBefore.y - (e.clientY - window.innerHeight * 0.5) / nextZoom;
        this.cam.isAnimatingTarget = true;
      },
      { passive: false }
    );
  }

  start() {
    const loop = () => {
      this.renderFrame();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  sampleCatmullRomChain(joints, subdivisions = 6) {
    const n = joints.length;
    if (n < 2) return [];
    const pts = [];

    for (let i = 0; i < n - 1; i++) {
      const p0 = joints[Math.max(0, i - 1)];
      const p1 = joints[i];
      const p2 = joints[i + 1];
      const p3 = joints[Math.min(n - 1, i + 2)];

      const steps = i === n - 2 ? subdivisions : subdivisions;
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        const t2 = t * t;
        const t3 = t2 * t;

        const x =
          0.5 *
          (2 * p1.x +
            (-p0.x + p2.x) * t +
            (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
            (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
        const y =
          0.5 *
          (2 * p1.y +
            (-p0.y + p2.y) * t +
            (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
            (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);

        pts.push({ x, y });
      }
    }

    pts.push({ x: joints[n - 1].x, y: joints[n - 1].y });
    return pts;
  }

  samplePolylineAt(samples, t) {
    if (!samples || samples.length === 0) return { x: 0, y: 0, tx: 1, ty: 0 };
    if (samples.length === 1) return { x: samples[0].x, y: samples[0].y, tx: 1, ty: 0 };

    const clamped = Math.max(0, Math.min(1, t));
    const exactIdx = clamped * (samples.length - 1);
    const i0 = Math.floor(exactIdx);
    const i1 = Math.min(samples.length - 1, i0 + 1);
    const frac = exactIdx - i0;

    const a = samples[i0];
    const b = samples[i1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.max(0.001, Math.hypot(dx, dy));

    return {
      x: a.x + dx * frac,
      y: a.y + dy * frac,
      tx: dx / len,
      ty: dy / len
    };
  }

  renderDendriticLayer(ctx, zoom, curveCache, trunkCache, litSet, focusId, motionOffsetX, motionOffsetY, alphaScale) {
    const tendrilOpacity = (this.store.vault.settings?.optics?.tendrilOpacity || 0.82) * alphaScale;
    const auraScale = this.store.vault.settings?.optics?.auraScale || 1.30;

    ctx.save();
    ctx.translate(motionOffsetX, motionOffsetY);

    // 1. Render Tapered Catmull-Rom Worm Spines + Deterministic Sub-Branch Twigs
    for (let idx = 0; idx < this.store.links.length; idx++) {
      const link = this.store.links[idx];
      const src = this.store.nodeMap.get(link.source);
      const dst = this.store.nodeMap.get(link.target);
      if (!src || !dst) continue;

      const samples = curveCache.get(link.id);
      if (!samples || samples.length < 2) continue;

      const isDirect = focusId && (src.id === focusId || dst.id === focusId);
      const isLit = focusId && litSet.has(src.id) && litSet.has(dst.id);

      let targetAlpha = tendrilOpacity * (link.isPrimary ? 0.88 : 0.42);
      if (focusId) {
        targetAlpha = isDirect
          ? Math.min(1.0, tendrilOpacity * 1.15)
          : isLit
          ? tendrilOpacity * 0.65
          : 0.12 * alphaScale;
      }

      if (alphaScale === 1) {
        if (typeof link._alpha !== 'number') link._alpha = targetAlpha;
        link._alpha += (targetAlpha - link._alpha) * 0.22;
      }
      const drawAlpha = alphaScale === 1 ? link._alpha : targetAlpha;
      if (drawAlpha <= 0.01) continue;

      const palB = this.resolveNodeTrunkPalette(dst, trunkCache);
      const maxDepth = Math.max(src.depth || 0, dst.depth || 0);
      const baseStroke = this.getBranchStrokeWidth(maxDepth, isDirect);
      const zoomScale = 1 / Math.pow(zoom, 0.30);

      // Soft Saturated Halo Stroke (source-over, preserving true hue without white-out)
      ctx.beginPath();
      ctx.moveTo(samples[0].x, samples[0].y);
      for (let s = 1; s < samples.length; s++) {
        ctx.lineTo(samples[s].x, samples[s].y);
      }
      ctx.strokeStyle = 'rgba(' + palB.rgb + ', ' + (drawAlpha * 0.24).toFixed(3) + ')';
      ctx.lineWidth = baseStroke * 2.5 * zoomScale;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Tapered Inner Filament Polygon (3.2px at trunk tapering smoothly to 0.7px at terminals)
      const wStart = baseStroke * 0.56 * zoomScale;
      const wEnd = Math.max(0.28, baseStroke * 0.22) * zoomScale;
      const leftPts = [];
      const rightPts = [];

      for (let s = 0; s < samples.length; s++) {
        const prev = samples[Math.max(0, s - 1)];
        const next = samples[Math.min(samples.length - 1, s + 1)];
        const dx = next.x - prev.x;
        const dy = next.y - prev.y;
        const len = Math.max(0.001, Math.hypot(dx, dy));
        const nx = -dy / len;
        const ny = dx / len;
        const t = s / (samples.length - 1);
        const halfW = wStart + (wEnd - wStart) * t;
        leftPts.push({ x: samples[s].x + nx * halfW, y: samples[s].y + ny * halfW });
        rightPts.push({ x: samples[s].x - nx * halfW, y: samples[s].y - ny * halfW });
      }

      ctx.fillStyle = 'rgba(' + palB.rgb + ', ' + Math.min(0.98, drawAlpha * 0.94).toFixed(3) + ')';
      ctx.beginPath();
      ctx.moveTo(leftPts[0].x, leftPts[0].y);
      for (let s = 1; s < leftPts.length; s++) {
        ctx.lineTo(leftPts[s].x, leftPts[s].y);
      }
      for (let s = rightPts.length - 1; s >= 0; s--) {
        ctx.lineTo(rightPts[s].x, rightPts[s].y);
      }
      ctx.closePath();
      ctx.fill();

      // Bright Thin Axial Core Thread
      ctx.beginPath();
      ctx.moveTo(samples[0].x, samples[0].y);
      for (let s = 1; s < samples.length; s++) {
        ctx.lineTo(samples[s].x, samples[s].y);
      }
      ctx.strokeStyle = 'rgba(' + palB.coreRgb + ', ' + Math.min(0.92, drawAlpha * 0.68).toFixed(3) + ')';
      ctx.lineWidth = Math.max(0.45, baseStroke * 0.28) * zoomScale;
      ctx.stroke();

      // Deterministic Secondary Dendritic Twigs & Micro-Synapse Tips (only on primary pass & zoom >= 0.32)
      if (alphaScale === 1 && zoom >= 0.30) {
        const twigs = this.getEdgeTwigs(link.id, link.isPrimary);
        const twigAlpha = drawAlpha * Math.min(1, (zoom - 0.28) / 0.25) * 0.72;
        if (twigAlpha > 0.03) {
          for (let tw = 0; tw < twigs.length; tw++) {
            const twig = twigs[tw];
            const anchor = this.samplePolylineAt(samples, twig.t);
            const baseTheta = Math.atan2(anchor.ty, anchor.tx) + twig.angle;
            const lenScaled = twig.length * (1 - twig.t * 0.35);

            const midTheta = baseTheta + twig.bend * 0.5;
            const endTheta = baseTheta + twig.bend;

            const mx = anchor.x + Math.cos(midTheta) * (lenScaled * 0.52);
            const my = anchor.y + Math.sin(midTheta) * (lenScaled * 0.52);
            const ex = anchor.x + Math.cos(endTheta) * lenScaled;
            const ey = anchor.y + Math.sin(endTheta) * lenScaled;

            ctx.beginPath();
            ctx.moveTo(anchor.x, anchor.y);
            ctx.quadraticCurveTo(mx, my, ex, ey);
            ctx.strokeStyle = 'rgba(' + palB.rgb + ', ' + twigAlpha.toFixed(3) + ')';
            ctx.lineWidth = Math.max(0.45, 0.85 * zoomScale);
            ctx.stroke();

            // Glowing Micro-Synapse Pinpoint Tip
            ctx.fillStyle = 'rgba(' + palB.coreRgb + ', ' + Math.min(1, twigAlpha * 1.25).toFixed(3) + ')';
            ctx.beginPath();
            ctx.arc(ex, ey, Math.max(0.85, 1.35 * zoomScale), 0, Math.PI * 2);
            ctx.fill();

            if (twig.hasSubFork && zoom >= 0.55) {
              const forkTheta = endTheta - twig.bend * 1.8;
              const fx = mx + Math.cos(forkTheta) * (lenScaled * 0.48);
              const fy = my + Math.sin(forkTheta) * (lenScaled * 0.48);
              ctx.beginPath();
              ctx.moveTo(mx, my);
              ctx.lineTo(fx, fy);
              ctx.strokeStyle = 'rgba(' + palB.rgb + ', ' + (twigAlpha * 0.78).toFixed(3) + ')';
              ctx.lineWidth = Math.max(0.35, 0.6 * zoomScale);
              ctx.stroke();

              ctx.beginPath();
              ctx.arc(fx, fy, Math.max(0.65, 1.0 * zoomScale), 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }
    }

    // 2. Render Nodes with Dark Obsidian Backing Halos (rgba(0, 0, 0, 0.85)) & True Preserved Colors
    for (let i = 0; i < this.store.vault.nodes.length; i++) {
      const node = this.store.vault.nodes[i];
      const depth = node.depth || 0;
      const isSelected = node.id === this.selectedNodeId;
      const isHovered = node.id === this.hoveredNodeId;
      const isNeighbor = focusId && litSet.has(node.id) && !isSelected && !isHovered;
      const pal = this.resolveNodeTrunkPalette(node, trunkCache);

      const targetAlpha = (!focusId || litSet.has(node.id) ? 1.0 : 0.24) * alphaScale;
      const targetBoost = isHovered || isSelected ? 1.0 : isNeighbor ? 0.55 : 0.0;

      if (alphaScale === 1) {
        if (typeof node._visAlpha !== 'number') node._visAlpha = targetAlpha;
        if (typeof node._auraBoost !== 'number') node._auraBoost = targetBoost;
        node._visAlpha += (targetAlpha - node._visAlpha) * 0.22;
        node._auraBoost += (targetBoost - node._auraBoost) * 0.22;
      }

      const drawAlpha = alphaScale === 1 ? node._visAlpha : targetAlpha;
      const boost = node._auraBoost || 0;
      const coreR = this.getNodeRadius(node);
      const auraMult = depth === 0 ? 3.8 : depth === 1 ? 3.2 : 2.7;
      const auraR = coreR * (auraMult + auraScale * 1.1 + boost * 1.8);

      ctx.save();
      ctx.globalAlpha = drawAlpha;

      // Saturated Colored Outer Aura (source-over, never blowing out to white)
      const auraGrad = ctx.createRadialGradient(node.x, node.y, coreR * 0.4, node.x, node.y, auraR);
      const cOp = Math.min(0.62, (depth === 0 ? 0.44 : 0.30) + boost * 0.25);
      const mOp = Math.min(0.28, (depth === 0 ? 0.18 : 0.10) + boost * 0.12);
      auraGrad.addColorStop(0, 'rgba(' + pal.rgb + ', ' + cOp.toFixed(3) + ')');
      auraGrad.addColorStop(0.48, 'rgba(' + pal.rgb + ', ' + mOp.toFixed(3) + ')');
      auraGrad.addColorStop(1, 'rgba(' + pal.rgb + ', 0)');

      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(node.x, node.y, auraR, 0, Math.PI * 2);
      ctx.fill();

      // Dark Obsidian Backing Halo (rgba(0, 0, 0, 0.85)) isolating node core from underlying tendrils
      const obsidianR = coreR + 3.2;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.beginPath();
      ctx.arc(node.x, node.y, obsidianR, 0, Math.PI * 2);
      ctx.fill();

      // Crisp Orbital Ring
      if (depth <= 1 || isSelected || isHovered || isNeighbor) {
        const ringR = coreR + (isSelected || isHovered ? 3.6 : 2.2);
        ctx.beginPath();
        ctx.arc(node.x, node.y, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = isSelected
          ? '#ffffff'
          : isHovered || isNeighbor
          ? pal.core
          : 'rgba(' + pal.rgb + ', 0.55)';
        ctx.lineWidth = (isSelected ? 1.45 : 0.95) / Math.pow(zoom, 0.2);
        ctx.stroke();
      }

      // Richly Saturated Node Core (preserves true Cyan/Violet/Indigo/Rose/Emerald/Amber hue)
      const coreGrad = ctx.createRadialGradient(
        node.x - coreR * 0.24,
        node.y - coreR * 0.24,
        coreR * 0.08,
        node.x,
        node.y,
        coreR
      );
      if (depth === 0) {
        coreGrad.addColorStop(0, '#ffffff');
        coreGrad.addColorStop(0.55, '#fde68a');
        coreGrad.addColorStop(1, '#f59e0b');
      } else {
        coreGrad.addColorStop(0, pal.core);
        coreGrad.addColorStop(0.52, pal.hex);
        coreGrad.addColorStop(1, 'rgba(' + pal.rgb + ', 0.92)');
      }

      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(node.x, node.y, coreR, 0, Math.PI * 2);
      ctx.fill();

      if (node.pinned) {
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(node.x, node.y, coreR * 0.34, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    ctx.restore();
  }

  renderFrame() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const w = window.innerWidth;
    const h = window.innerHeight;

    if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
      this.resize();
    }

    // Zero-lag Camera Kinematics + Exponential Momentum Glide (panVx *= 0.90; panVy *= 0.90)
    let frameVelX = 0;
    let frameVelY = 0;

    if (this.pointer.isDown && !this.pointer.dragNodeId) {
      // Direct 1:1 tracking while dragging; velocity comes from sampled pointer delta
      frameVelX = this.cam.panVx;
      frameVelY = this.cam.panVy;
    } else if (!this.pointer.isDown && (Math.abs(this.cam.panVx) > 0.04 || Math.abs(this.cam.panVy) > 0.04)) {
      this.cam.x += this.cam.panVx;
      this.cam.y += this.cam.panVy;
      this.cam.targetX = this.cam.x;
      this.cam.targetY = this.cam.y;
      frameVelX = this.cam.panVx;
      frameVelY = this.cam.panVy;
      this.cam.panVx *= 0.90;
      this.cam.panVy *= 0.90;
      if (Math.hypot(this.cam.panVx, this.cam.panVy) < 0.04) {
        this.cam.panVx = 0;
        this.cam.panVy = 0;
      }
    } else if (this.cam.isAnimatingTarget) {
      const dx = this.cam.targetX - this.cam.x;
      const dy = this.cam.targetY - this.cam.y;
      this.cam.x += dx * 0.24;
      this.cam.y += dy * 0.24;
      frameVelX = dx * 0.24;
      frameVelY = dy * 0.24;
      if (Math.hypot(dx, dy) < 0.15 && Math.abs(this.cam.targetZoom - this.cam.zoom) < 0.002) {
        this.cam.x = this.cam.targetX;
        this.cam.y = this.cam.targetY;
        this.cam.isAnimatingTarget = false;
      }
    }

    this.cam.zoom += (this.cam.targetZoom - this.cam.zoom) * 0.30;

    if (this.zoomReadoutEl) {
      this.zoomReadoutEl.textContent = Math.round(this.cam.zoom * 100) + '%';
    }

    this.physics.step();

    // Instantaneous combined camera + active node-drag speed for velocity motion blur
    const dragSpeed = this.physics.getActiveDragSpeed();
    const camScreenVx = frameVelX * this.cam.zoom;
    const camScreenVy = frameVelY * this.cam.zoom;
    const motionSpeed = Math.hypot(camScreenVx, camScreenVy) + dragSpeed * 0.45;

    const trunkCache = new Map();
    const focusId = this.hoveredNodeId || this.selectedNodeId;
    const litSet = new Set();
    if (focusId) {
      litSet.add(focusId);
      for (let i = 0; i < this.store.links.length; i++) {
        const l = this.store.links[i];
        if (l.source === focusId) litSet.add(l.target);
        if (l.target === focusId) litSet.add(l.source);
      }
    }

    // Build Catmull-Rom spline polylines from live 5-joint physics chains
    const curveCache = new Map();
    for (let i = 0; i < this.store.links.length; i++) {
      const link = this.store.links[i];
      const joints = this.physics.getSpinePoints(link.id);
      if (joints && joints.length >= 2) {
        curveCache.set(link.id, this.sampleCatmullRomChain(joints, 6));
      } else {
        const src = this.store.nodeMap.get(link.source);
        const dst = this.store.nodeMap.get(link.target);
        if (src && dst) {
          curveCache.set(link.id, [
            { x: src.x, y: src.y },
            { x: dst.x, y: dst.y }
          ]);
        }
      }
    }

    // Ambient Traveling Photon Packets
    this.frameCounter++;
    if (this.frameCounter % 20 === 0 && this.store.links.length > 0) {
      const speedScale = this.store.vault.settings?.optics?.packetSpeed || 1.10;
      const pool = focusId
        ? this.store.links.filter((l) => l.source === focusId || l.target === focusId)
        : this.store.links;
      if (pool.length > 0) {
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        const dst = this.store.nodeMap.get(chosen.target);
        const pal = this.resolveNodeTrunkPalette(dst, trunkCache);
        this.packets.push({
          linkId: chosen.id,
          progress: 0,
          speed: (0.008 + Math.random() * 0.004) * speedScale,
          color: pal.core,
          glowHex: pal.hex,
          size: 2.3,
          reverse: false
        });
      }
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(dpr, dpr);

    // 1. Pure Pitch-Black Void (#000000)
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    // 2. Ultra-Subtle Micro-Dot Grid (rgba(255, 255, 255, 0.035))
    const zoom = this.cam.zoom;
    const fineAlpha = Math.min(0.035, Math.max(0, (zoom - 0.25) * 0.05));
    const macroAlpha = Math.min(0.042, Math.max(0.02, (0.75 - zoom) * 0.04 + 0.024));

    const drawGrid = (spacing, alpha, dotSize) => {
      if (alpha <= 0.004) return;
      const tl = this.screenToWorld(0, 0);
      const br = this.screenToWorld(w, h);
      const startX = Math.floor(tl.x / spacing) * spacing;
      const startY = Math.floor(tl.y / spacing) * spacing;

      ctx.fillStyle = 'rgba(255, 255, 255, ' + alpha.toFixed(3) + ')';
      ctx.beginPath();
      for (let wx = startX; wx <= br.x; wx += spacing) {
        const sx = (wx - this.cam.x) * zoom + w * 0.5;
        for (let wy = startY; wy <= br.y; wy += spacing) {
          const sy = (wy - this.cam.y) * zoom + h * 0.5;
          ctx.rect(sx - dotSize * 0.5, sy - dotSize * 0.5, dotSize, dotSize);
        }
      }
      ctx.fill();
    };

    drawGrid(48, fineAlpha, 1.0);
    drawGrid(240, macroAlpha, 1.2);

    // World Space Transform
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(zoom, zoom);
    ctx.translate(-this.cam.x, -this.cam.y);

    if (this.physics.layoutMode === 'radial') {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1 / zoom;
      ctx.setLineDash([4 / zoom, 6 / zoom]);
      [240, 460, 680, 900].forEach((r) => {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.restore();
    }

    // 3. Dynamic Velocity-Proportional Motion Blur Ghost Passes (when speed > 1.5)
    if (motionSpeed > 1.5) {
      const blurMag = Math.min(34, (motionSpeed - 1.5) * 1.45) / zoom;
      const velAngle =
        Math.hypot(frameVelX, frameVelY) > 0.05
          ? Math.atan2(frameVelY, frameVelX)
          : 0;
      const dirX = Math.cos(velAngle);
      const dirY = Math.sin(velAngle);

      const ghostConfigs = [
        { mult: -1.0, alpha: 0.14 },
        { mult: -0.66, alpha: 0.08 },
        { mult: -0.33, alpha: 0.04 }
      ];

      for (let g = 0; g < ghostConfigs.length; g++) {
        const ghost = ghostConfigs[g];
        this.renderDendriticLayer(
          ctx,
          zoom,
          curveCache,
          trunkCache,
          litSet,
          focusId,
          dirX * blurMag * ghost.mult,
          dirY * blurMag * ghost.mult,
          ghost.alpha
        );
      }
    }

    // 4. Primary Razor-Sharp Dendritic Layer (source-over true colors)
    this.renderDendriticLayer(ctx, zoom, curveCache, trunkCache, litSet, focusId, 0, 0, 1.0);

    // 5. Traveling Photon Packets with Velocity-Proportional Streak Elongation
    const streakBoost = motionSpeed > 1.5 ? Math.min(0.16, (motionSpeed - 1.5) * 0.008) : 0;

    for (let i = this.packets.length - 1; i >= 0; i--) {
      const p = this.packets[i];
      p.progress += p.speed;
      if (p.progress >= 1) {
        this.packets.splice(i, 1);
        continue;
      }

      const samples = curveCache.get(p.linkId);
      if (!samples || samples.length < 2) continue;

      const t = p.reverse ? 1 - p.progress : p.progress;
      const head = this.samplePolylineAt(samples, t);
      const trailSpan = 0.07 + streakBoost;
      const tailT = Math.max(0, Math.min(1, p.reverse ? t + trailSpan : t - trailSpan));
      const tail = this.samplePolylineAt(samples, tailT);

      const fade = Math.sin(p.progress * Math.PI);
      const glowRadius = (p.size * 3.1) / Math.pow(zoom, 0.25);

      ctx.beginPath();
      ctx.moveTo(tail.x, tail.y);
      ctx.lineTo(head.x, head.y);
      ctx.strokeStyle = p.color;
      ctx.globalAlpha = fade * 0.88;
      ctx.lineWidth = (p.size * (1.1 + streakBoost * 3.5)) / Math.pow(zoom, 0.25);
      ctx.lineCap = 'round';
      ctx.stroke();

      const pGrad = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, glowRadius);
      pGrad.addColorStop(0, '#ffffff');
      pGrad.addColorStop(0.38, p.color);
      pGrad.addColorStop(0.72, p.glowHex || p.color);
      pGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pGrad;
      ctx.globalAlpha = fade;
      ctx.beginPath();
      ctx.arc(head.x, head.y, glowRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.restore(); // Exit World Space -> Screen Space Typography
    ctx.globalCompositeOperation = 'source-over';

    // 6. Screen-Space Label Bounding-Box Solver (Zero Overlapping Labels)
    const sorted = [...this.store.vault.nodes].sort((a, b) => {
      const sa =
        (a.id === this.selectedNodeId ? 240 : 0) +
        (a.id === this.hoveredNodeId ? 210 : 0) +
        (litSet.has(a.id) ? 75 : 0) -
        (a.depth || 0) * 18;
      const sb =
        (b.id === this.selectedNodeId ? 240 : 0) +
        (b.id === this.hoveredNodeId ? 210 : 0) +
        (litSet.has(b.id) ? 75 : 0) -
        (b.depth || 0) * 18;
      return sb - sa;
    });

    const candidates = [];
    for (let i = 0; i < sorted.length; i++) {
      const node = sorted[i];
      const depth = node.depth || 0;
      const isHot =
        node.id === this.selectedNodeId ||
        node.id === this.hoveredNodeId ||
        litSet.has(node.id);

      let zoomFade = 1.0;
      if (!isHot) {
        if (depth === 0) {
          zoomFade = 1.0;
        } else if (depth === 1) {
          zoomFade = Math.min(1, Math.max(0, (zoom - 0.18) / 0.14));
        } else if (depth === 2) {
          zoomFade = Math.min(1, Math.max(0, (zoom - 0.44) / 0.18));
        } else if (depth === 3) {
          zoomFade = Math.min(1, Math.max(0, (zoom - 0.72) / 0.20));
        } else {
          zoomFade = Math.min(1, Math.max(0, (zoom - 0.96) / 0.22));
        }
      }

      if (zoomFade <= 0.04) continue;

      const scr = this.worldToScreen(node.x, node.y);
      if (scr.x < -160 || scr.x > w + 160 || scr.y < -90 || scr.y > h + 90) continue;

      const coreScrR = this.getNodeRadius(node) * zoom;
      const pal = this.resolveNodeTrunkPalette(node, trunkCache);

      const fontSize =
        depth === 0 ? 12.5 : depth === 1 ? 11.5 : depth === 2 ? 10.5 : 9.8;
      ctx.font =
        (isHot || depth <= 1 ? '600 ' : '500 ') +
        fontSize +
        'px "Inter", sans-serif';
      const titleW = ctx.measureText(node.title).width;

      const badgeText = node.archetype || 'SYS';
      ctx.font = '600 8.5px "JetBrains Mono", monospace';
      const showBadge = (zoom >= 0.72 && depth <= 2) || isHot;
      const badgeW = showBadge ? ctx.measureText(badgeText).width + 7 : 0;

      const totalW = titleW + badgeW + (badgeW > 0 ? 4 : 0);
      const boxH = depth >= 3 ? 16 : 18;
      const boxW = totalW + 10;
      const lx = scr.x - totalW * 0.5;
      const ly = scr.y + coreScrR + 7;

      candidates.push({
        node,
        depth,
        isHot,
        zoomFade,
        pal,
        fontSize,
        badgeText,
        badgeW,
        totalW,
        boxW,
        boxH,
        x: lx - 5,
        y: ly - 1,
        anchorX: scr.x,
        anchorY: scr.y
      });
    }

    // Iterative Screen-Space Bounding-Box Relaxation (pushes nearby labels apart cleanly)
    const padGap = 4;
    for (let iter = 0; iter < 3; iter++) {
      for (let i = 0; i < candidates.length; i++) {
        const a = candidates[i];
        for (let j = i + 1; j < candidates.length; j++) {
          const b = candidates[j];
          const overlapX =
            Math.min(a.x + a.boxW + padGap, b.x + b.boxW + padGap) -
            Math.max(a.x - padGap, b.x - padGap);
          const overlapY =
            Math.min(a.y + a.boxH + padGap, b.y + b.boxH + padGap) -
            Math.max(a.y - padGap, b.y - padGap);

          if (overlapX > 0 && overlapY > 0) {
            // Higher-priority box `a` stays anchored; lower-priority box `b` deflects smoothly
            if (overlapY <= overlapX * 1.4) {
              const dirY = b.y + b.boxH * 0.5 >= a.y + a.boxH * 0.5 ? 1 : -1;
              b.y += dirY * (overlapY * 0.65);
            } else {
              const dirX = b.x + b.boxW * 0.5 >= a.x + a.boxW * 0.5 ? 1 : -1;
              b.x += dirX * (overlapX * 0.55);
            }
          }
        }
      }
    }

    // Commit Non-Overlapping Label Boxes
    const acceptedBoxes = [];
    for (let i = 0; i < candidates.length; i++) {
      const item = candidates[i];
      const rect = {
        x1: item.x - 2,
        y1: item.y - 2,
        x2: item.x + item.boxW + 2,
        y2: item.y + item.boxH + 2
      };

      if (!item.isHot) {
        let collides = false;
        for (let k = 0; k < acceptedBoxes.length; k++) {
          const ob = acceptedBoxes[k];
          if (
            rect.x1 < ob.x2 &&
            rect.x2 > ob.x1 &&
            rect.y1 < ob.y2 &&
            rect.y2 > ob.y1
          ) {
            collides = true;
            break;
          }
        }
        if (collides) continue;
      }
      acceptedBoxes.push(rect);

      const visAlpha =
        (typeof item.node._visAlpha === 'number' ? item.node._visAlpha : 1.0) * item.zoomFade;

      ctx.save();
      ctx.globalAlpha = visAlpha;

      // Dark Obsidian Backing Halo (rgba(0, 0, 0, 0.85)) behind label
      ctx.fillStyle = item.isHot ? 'rgba(0, 0, 0, 0.94)' : 'rgba(0, 0, 0, 0.85)';
      ctx.beginPath();
      this.roundRect(ctx, item.x, item.y, item.boxW, item.boxH, 4);
      ctx.fill();

      ctx.strokeStyle = item.isHot
        ? 'rgba(255, 255, 255, 0.38)'
        : 'rgba(' + item.pal.rgb + ', 0.28)';
      ctx.lineWidth = 1;
      ctx.stroke();

      let cursorX = item.x + 5;
      const textMidY = item.y + item.boxH * 0.5;

      if (item.badgeW > 0) {
        ctx.font = '600 8.5px "JetBrains Mono", monospace';
        ctx.fillStyle = item.pal.core;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.badgeText, cursorX, textMidY + 0.4);
        cursorX += item.badgeW;
      }

      ctx.font =
        (item.isHot || item.depth <= 1 ? '600 ' : '500 ') +
        item.fontSize +
        'px "Inter", sans-serif';
      ctx.fillStyle = item.isHot ? '#ffffff' : item.depth <= 1 ? '#f4f4f5' : '#e4e4e7';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.node.title, cursorX, textMidY);

      ctx.restore();
    }

    ctx.restore();
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
