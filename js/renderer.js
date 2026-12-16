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
    core: '#e879f9',
    rgb: '129, 140, 248',
    coreRgb: '232, 121, 249',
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
    hex: '#fcd34d',
    core: '#ffffff',
    rgb: '252, 211, 77',
    coreRgb: '255, 255, 255',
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
      zoom: 0.92,
      targetX: 0,
      targetY: 0,
      targetZoom: 0.92
    };

    this.pointer = {
      isDown: false,
      moved: false,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      dragNodeId: null
    };

    this.selectedNodeId = null;
    this.hoveredNodeId = null;
    this.packets = [];
    this.frameCounter = 0;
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
    if (d === 0) return 11.0;
    if (d === 1) return 6.4;
    if (d === 2) return 4.3;
    if (d === 3) return 2.9;
    return 2.1;
  }

  getBranchStrokeWidth(targetDepth, isDirect) {
    const boost = isDirect ? 1.28 : 1.0;
    if (targetDepth <= 1) return 3.5 * boost;
    if (targetDepth === 2) return 2.2 * boost;
    if (targetDepth === 3) return 1.3 * boost;
    return 0.65 * boost;
  }

  resolveNodeTrunkPalette(node, cache) {
    if (!node) return TRUNK_PALETTES.S;
    if (cache.has(node.id)) return cache.get(node.id);

    const depth = node.depth || 0;
    if (depth === 0) {
      cache.set(node.id, TRUNK_PALETTES.SOMA);
      return TRUNK_PALETTES.SOMA;
    }

    // Walk up parentId chain so every descendant capillary inherits its parent trunk's glow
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

  hitTest(sx, sy) {
    const world = this.screenToWorld(sx, sy);
    const pad = 11 / this.cam.zoom;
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
    if (nodes.length === 0) {
      this.cam.targetX = 0;
      this.cam.targetY = 0;
      this.cam.targetZoom = 0.92;
      return;
    }

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    nodes.forEach((n) => {
      if (n.x < minX) minX = n.x;
      if (n.x > maxX) maxX = n.x;
      if (n.y < minY) minY = n.y;
      if (n.y > maxY) maxY = n.y;
    });

    const cx = (minX + maxX) * 0.5;
    const cy = (minY + maxY) * 0.5;
    const spanX = Math.max(280, maxX - minX + 260);
    const spanY = Math.max(280, maxY - minY + 260);
    const zx = (window.innerWidth * 0.78) / spanX;
    const zy = (window.innerHeight * 0.78) / spanY;

    this.cam.targetX = cx;
    this.cam.targetY = cy;
    this.cam.targetZoom = Math.min(1.42, Math.max(0.20, Math.min(zx, zy)));
  }

  focusNode(node, rightDrawerOpen = false, leftDrawerOpen = false) {
    if (!node) return;
    const nextZoom = Math.min(2.4, Math.max(this.cam.targetZoom, 1.12));
    const offsetX = (rightDrawerOpen ? -145 : 0) + (leftDrawerOpen ? 120 : 0);
    this.cam.targetZoom = nextZoom;
    this.cam.targetX = node.x - offsetX / nextZoom;
    this.cam.targetY = node.y;
  }

  burstNodePulses(nodeId) {
    const speedScale = this.store.vault.settings?.optics?.packetSpeed || 1.10;
    const trunkCache = new Map();

    this.store.links.forEach((link) => {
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
          size: 2.9,
          reverse
        });
      }
    });

    if (this.packets.length > 120) {
      this.packets.splice(0, this.packets.length - 120);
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
      const dx = e.clientX - this.pointer.lastX;
      const dy = e.clientY - this.pointer.lastY;
      this.pointer.lastX = e.clientX;
      this.pointer.lastY = e.clientY;

      if (this.pointer.isDown) {
        if (Math.hypot(e.clientX - this.pointer.startX, e.clientY - this.pointer.startY) > 3) {
          this.pointer.moved = true;
        }

        if (this.pointer.dragNodeId) {
          const worldPt = this.screenToWorld(e.clientX, e.clientY);
          this.physics.moveTemporaryDrag(this.pointer.dragNodeId, worldPt.x, worldPt.y);
        } else {
          this.cam.x -= dx / this.cam.zoom;
          this.cam.y -= dy / this.cam.zoom;
          this.cam.targetX = this.cam.x;
          this.cam.targetY = this.cam.y;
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
        const worldBefore = this.screenToWorld(e.clientX, e.clientY);
        const factor = Math.exp(-e.deltaY * 0.0025);
        const nextZoom = Math.min(4.5, Math.max(0.08, this.cam.targetZoom * factor));

        this.cam.targetZoom = nextZoom;
        this.cam.targetX = worldBefore.x - (e.clientX - window.innerWidth * 0.5) / nextZoom;
        this.cam.targetY = worldBefore.y - (e.clientY - window.innerHeight * 0.5) / nextZoom;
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

  computeOrganicBezier(ax, ay, bx, by, bias) {
    const mx = (ax + bx) * 0.5;
    const my = (ay + by) * 0.5;
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len;
    const ny = dx / len;
    const arch = Math.min(54, len * 0.16) * bias;
    return { cx: mx + nx * arch, cy: my + ny * arch };
  }

  sampleQuadratic(t, p0x, p0y, cx, cy, p1x, p1y) {
    const mt = 1 - t;
    return {
      x: mt * mt * p0x + 2 * mt * t * cx + t * t * p1x,
      y: mt * mt * p0y + 2 * mt * t * cy + t * t * p1y
    };
  }

  renderFrame() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const w = window.innerWidth;
    const h = window.innerHeight;

    if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
      this.resize();
    }

    if (!this.pointer.isDown || this.pointer.dragNodeId) {
      this.cam.x += (this.cam.targetX - this.cam.x) * 0.22;
      this.cam.y += (this.cam.targetY - this.cam.y) * 0.22;
    }
    this.cam.zoom += (this.cam.targetZoom - this.cam.zoom) * 0.28;

    if (this.zoomReadoutEl) {
      this.zoomReadoutEl.textContent = Math.round(this.cam.zoom * 100) + '%';
    }

    this.physics.step();

    const trunkCache = new Map();
    const focusId = this.hoveredNodeId || this.selectedNodeId;
    const litSet = new Set();
    if (focusId) {
      litSet.add(focusId);
      this.store.links.forEach((l) => {
        if (l.source === focusId) litSet.add(l.target);
        if (l.target === focusId) litSet.add(l.source);
      });
    }

    // Continuous ambient photon packets flowing along dendritic branches
    this.frameCounter++;
    if (this.frameCounter % 22 === 0 && this.store.links.length > 0) {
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
          size: 2.2,
          reverse: false
        });
      }
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(dpr, dpr);

    // 1. True Pitch-Black Void (#000000)
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    // 2. Ultra-Subtle Micro-Dot Grid (rgba(255, 255, 255, 0.035))
    const zoom = this.cam.zoom;
    const fineAlpha = Math.min(0.038, Math.max(0, (zoom - 0.25) * 0.055));
    const macroAlpha = Math.min(0.045, Math.max(0.02, (0.75 - zoom) * 0.04 + 0.025));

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
      [185, 345, 495, 635].forEach((r) => {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.restore();
    }

    // Additive Glow Mode for Luminous Dendritic Filaments, Nodes & Photons
    ctx.globalCompositeOperation = 'lighter';

    const tendrilOpacity = this.store.vault.settings?.optics?.tendrilOpacity || 0.82;
    const auraScale = this.store.vault.settings?.optics?.auraScale || 1.30;
    const curveCache = new Map();

    // 3. Multi-Tiered Tapered Dendritic Root-to-Capillary Branches
    this.store.links.forEach((link, idx) => {
      const src = this.store.nodeMap.get(link.source);
      const dst = this.store.nodeMap.get(link.target);
      if (!src || !dst) return;

      const bias = (idx % 2 === 0 ? 1 : -1) * (link.isPrimary ? 0.78 : 1.05);
      const cp = this.computeOrganicBezier(src.x, src.y, dst.x, dst.y, bias);
      curveCache.set(link.id, { src, dst, cp });

      const isDirect = focusId && (src.id === focusId || dst.id === focusId);
      const isLit = focusId && litSet.has(src.id) && litSet.has(dst.id);

      let targetAlpha = tendrilOpacity * (link.isPrimary ? 0.72 : 0.34);
      if (focusId) {
        targetAlpha = isDirect
          ? Math.min(1.0, tendrilOpacity * 1.15)
          : isLit
          ? tendrilOpacity * 0.55
          : 0.08;
      }

      if (typeof link._alpha !== 'number') link._alpha = targetAlpha;
      link._alpha += (targetAlpha - link._alpha) * 0.18;
      if (link._alpha <= 0.01) return;

      const palA = this.resolveNodeTrunkPalette(src, trunkCache);
      const palB = this.resolveNodeTrunkPalette(dst, trunkCache);

      const maxDepth = Math.max(src.depth || 0, dst.depth || 0);
      const baseStroke = this.getBranchStrokeWidth(maxDepth, isDirect);
      const zoomScale = 1 / Math.pow(zoom, 0.32);
      const wStart = baseStroke * 0.62 * zoomScale;
      const wEnd = Math.max(0.24, baseStroke * 0.28) * zoomScale;

      const dx = dst.x - src.x;
      const dy = dst.y - src.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      const nx = -dy / len;
      const ny = dx / len;

      // Outer Soft Bioluminescent Halo Stroke
      ctx.beginPath();
      ctx.moveTo(src.x, src.y);
      ctx.quadraticCurveTo(cp.cx, cp.cy, dst.x, dst.y);
      ctx.strokeStyle = 'rgba(' + palB.rgb + ', ' + (link._alpha * 0.26).toFixed(3) + ')';
      ctx.lineWidth = baseStroke * 2.4 * zoomScale;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Inner Tapered Dendritic Filament Core
      const grad = ctx.createLinearGradient(src.x, src.y, dst.x, dst.y);
      grad.addColorStop(0, 'rgba(' + palA.coreRgb + ', ' + Math.min(1, link._alpha * 0.95).toFixed(3) + ')');
      grad.addColorStop(0.55, 'rgba(' + palB.rgb + ', ' + Math.min(1, link._alpha * 0.9).toFixed(3) + ')');
      grad.addColorStop(1, 'rgba(' + palB.coreRgb + ', ' + Math.min(1, link._alpha * 0.85).toFixed(3) + ')');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(src.x + nx * wStart, src.y + ny * wStart);
      ctx.quadraticCurveTo(
        cp.cx + nx * ((wStart + wEnd) * 0.5),
        cp.cy + ny * ((wStart + wEnd) * 0.5),
        dst.x + nx * wEnd,
        dst.y + ny * wEnd
      );
      ctx.lineTo(dst.x - nx * wEnd, dst.y - ny * wEnd);
      ctx.quadraticCurveTo(
        cp.cx - nx * ((wStart + wEnd) * 0.5),
        cp.cy - ny * ((wStart + wEnd) * 0.5),
        src.x - nx * wStart,
        src.y - ny * wStart
      );
      ctx.closePath();
      ctx.fill();
    });

    // 4. Directional Traveling Light Packets (Photons)
    for (let i = this.packets.length - 1; i >= 0; i--) {
      const p = this.packets[i];
      p.progress += p.speed;
      if (p.progress >= 1) {
        this.packets.splice(i, 1);
        continue;
      }

      const geom = curveCache.get(p.linkId);
      if (!geom) continue;

      const t = p.reverse ? 1 - p.progress : p.progress;
      const head = this.sampleQuadratic(
        t,
        geom.src.x,
        geom.src.y,
        geom.cp.cx,
        geom.cp.cy,
        geom.dst.x,
        geom.dst.y
      );
      const tailT = Math.max(0, Math.min(1, p.reverse ? t + 0.09 : t - 0.09));
      const tail = this.sampleQuadratic(
        tailT,
        geom.src.x,
        geom.src.y,
        geom.cp.cx,
        geom.cp.cy,
        geom.dst.x,
        geom.dst.y
      );

      const fade = Math.sin(p.progress * Math.PI);
      const glowRadius = (p.size * 3.8) / Math.pow(zoom, 0.25);

      ctx.beginPath();
      ctx.moveTo(tail.x, tail.y);
      ctx.lineTo(head.x, head.y);
      ctx.strokeStyle = p.color;
      ctx.globalAlpha = fade * 0.85;
      ctx.lineWidth = (p.size * 1.15) / Math.pow(zoom, 0.25);
      ctx.stroke();

      const pGrad = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, glowRadius);
      pGrad.addColorStop(0, '#ffffff');
      pGrad.addColorStop(0.35, p.color);
      pGrad.addColorStop(0.7, p.glowHex || p.color);
      pGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pGrad;
      ctx.globalAlpha = fade;
      ctx.beginPath();
      ctx.arc(head.x, head.y, glowRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // 5. Central White-Gold Soma, Trunk Nodes & Pinpoint Capillary Tips
    this.store.vault.nodes.forEach((node) => {
      const depth = node.depth || 0;
      const isSelected = node.id === this.selectedNodeId;
      const isHovered = node.id === this.hoveredNodeId;
      const isNeighbor = focusId && litSet.has(node.id) && !isSelected && !isHovered;
      const pal = this.resolveNodeTrunkPalette(node, trunkCache);

      const targetAlpha = !focusId || litSet.has(node.id) ? 1.0 : 0.20;
      const targetBoost = isHovered || isSelected ? 1.0 : isNeighbor ? 0.55 : 0.0;

      if (typeof node._visAlpha !== 'number') node._visAlpha = targetAlpha;
      if (typeof node._auraBoost !== 'number') node._auraBoost = targetBoost;
      node._visAlpha += (targetAlpha - node._visAlpha) * 0.18;
      node._auraBoost += (targetBoost - node._auraBoost) * 0.20;

      const coreR = this.getNodeRadius(node);
      const auraMult = depth === 0 ? 4.4 : depth === 1 ? 3.6 : 3.0;
      const auraR = coreR * (auraMult + auraScale * 1.3 + node._auraBoost * 2.1);

      ctx.save();
      ctx.globalAlpha = node._visAlpha;

      const auraGrad = ctx.createRadialGradient(node.x, node.y, coreR * 0.1, node.x, node.y, auraR);
      const cOp = Math.min(0.88, (depth === 0 ? 0.52 : 0.34) + node._auraBoost * 0.32);
      const mOp = Math.min(0.45, (depth === 0 ? 0.22 : 0.12) + node._auraBoost * 0.15);
      auraGrad.addColorStop(0, 'rgba(' + pal.coreRgb + ', ' + cOp.toFixed(3) + ')');
      auraGrad.addColorStop(0.42, 'rgba(' + pal.rgb + ', ' + mOp.toFixed(3) + ')');
      auraGrad.addColorStop(1, 'rgba(' + pal.rgb + ', 0)');

      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(node.x, node.y, auraR, 0, Math.PI * 2);
      ctx.fill();

      // Orbital ring for Soma, Trunk hubs, or selected/hovered nodes
      if (depth <= 1 || isSelected || isHovered) {
        const ringR = coreR + (isSelected || isHovered ? 4.4 : 2.6);
        ctx.beginPath();
        ctx.arc(node.x, node.y, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = isSelected
          ? 'rgba(255, 255, 255, 0.92)'
          : isHovered || isNeighbor
          ? 'rgba(' + pal.coreRgb + ', 0.85)'
          : 'rgba(' + pal.rgb + ', 0.32)';
        ctx.lineWidth = (isSelected ? 1.4 : 0.9) / Math.pow(zoom, 0.2);
        ctx.stroke();
      }

      // Luminous Pinpoint Core
      const coreGrad = ctx.createRadialGradient(
        node.x - coreR * 0.22,
        node.y - coreR * 0.22,
        coreR * 0.08,
        node.x,
        node.y,
        coreR
      );
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.55, pal.core);
      coreGrad.addColorStop(1, pal.hex);

      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(node.x, node.y, coreR, 0, Math.PI * 2);
      ctx.fill();

      if (node.pinned) {
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(node.x, node.y, coreR * 0.30, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = 'lighter';
      }

      ctx.restore();
    });

    ctx.restore(); // Exit World Space -> Screen Space Typography
    ctx.globalCompositeOperation = 'source-over';

    // 6. Zoom-Responsive Depth-Scaled Labels (Zero Overlapping Text)
    const labelBoxes = [];
    const sorted = [...this.store.vault.nodes].sort((a, b) => {
      const sa =
        (a.id === this.selectedNodeId ? 200 : 0) +
        (a.id === this.hoveredNodeId ? 180 : 0) +
        (litSet.has(a.id) ? 60 : 0) -
        (a.depth || 0) * 15;
      const sb =
        (b.id === this.selectedNodeId ? 200 : 0) +
        (b.id === this.hoveredNodeId ? 180 : 0) +
        (litSet.has(b.id) ? 60 : 0) -
        (b.depth || 0) * 15;
      return sb - sa;
    });

    sorted.forEach((node) => {
      const depth = node.depth || 0;
      const isHot =
        node.id === this.selectedNodeId ||
        node.id === this.hoveredNodeId ||
        litSet.has(node.id);

      // Smooth zoom-level visibility thresholds by dendritic depth
      let zoomFade = 1.0;
      if (!isHot) {
        if (depth === 0) {
          zoomFade = 1.0;
        } else if (depth === 1) {
          zoomFade = Math.min(1, Math.max(0, (zoom - 0.22) / 0.16));
        } else if (depth === 2) {
          zoomFade = Math.min(1, Math.max(0, (zoom - 0.56) / 0.20));
        } else {
          zoomFade = Math.min(1, Math.max(0, (zoom - 0.92) / 0.24));
        }
      }

      if (zoomFade <= 0.04) return;

      const scr = this.worldToScreen(node.x, node.y);
      if (scr.x < -140 || scr.x > w + 140 || scr.y < -80 || scr.y > h + 80) return;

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
      const showBadge = (zoom >= 0.78 && depth <= 2) || isHot;
      const badgeW = showBadge ? ctx.measureText(badgeText).width + 7 : 0;

      const totalW = titleW + badgeW + (badgeW > 0 ? 4 : 0);
      const boxH = depth >= 3 ? 16 : 18;
      const lx = scr.x - totalW * 0.5;
      const ly = scr.y + coreScrR + 6;

      const rect = {
        x1: lx - 5,
        y1: ly - 2,
        x2: lx + totalW + 5,
        y2: ly + boxH + 2
      };

      if (!isHot) {
        for (let k = 0; k < labelBoxes.length; k++) {
          const ob = labelBoxes[k];
          if (
            rect.x1 < ob.x2 &&
            rect.x2 > ob.x1 &&
            rect.y1 < ob.y2 &&
            rect.y2 > ob.y1
          ) {
            return;
          }
        }
      }
      labelBoxes.push(rect);

      const visAlpha =
        (typeof node._visAlpha === 'number' ? node._visAlpha : 1.0) * zoomFade;

      ctx.save();
      ctx.globalAlpha = visAlpha;

      ctx.fillStyle = isHot ? 'rgba(5, 5, 5, 0.94)' : 'rgba(0, 0, 0, 0.80)';
      ctx.beginPath();
      this.roundRect(ctx, lx - 5, ly - 1, totalW + 10, boxH, 4);
      ctx.fill();

      ctx.strokeStyle = isHot
        ? 'rgba(255, 255, 255, 0.36)'
        : 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();

      let cursorX = lx;
      if (badgeW > 0) {
        ctx.font = '600 8.5px "JetBrains Mono", monospace';
        ctx.fillStyle = pal.core;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(badgeText, cursorX, ly + boxH * 0.52);
        cursorX += badgeW;
      }

      ctx.font =
        (isHot || depth <= 1 ? '600 ' : '500 ') +
        fontSize +
        'px "Inter", sans-serif';
      ctx.fillStyle = isHot ? '#ffffff' : depth <= 1 ? '#f4f4f5' : '#d4d4d8';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(node.title, cursorX, ly + boxH * 0.5);

      ctx.restore();
    });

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
