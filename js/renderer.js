import { ARCHETYPES, getPalette } from './store.js';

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
      zoom: 0.95,
      targetX: 0,
      targetY: 0,
      targetZoom: 0.95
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
    if ((node.depth || 0) === 0) return 11.5;
    return Math.max(5.2, 8.2 - (node.depth || 1) * 1.0);
  }

  hitTest(sx, sy) {
    const world = this.screenToWorld(sx, sy);
    const pad = 10 / this.cam.zoom;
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
      this.cam.targetZoom = 0.95;
      return;
    }

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    nodes.forEach((n) => {
      if (n.x < minX) minX = n.x;
      if (n.x > maxX) maxX = n.x;
      if (n.y < minY) minY = n.y;
      if (n.y > maxY) maxY = n.y;
    });

    const cx = (minX + maxX) * 0.5;
    const cy = (minY + maxY) * 0.5;
    const spanX = Math.max(260, maxX - minX + 250);
    const spanY = Math.max(260, maxY - minY + 250);
    const zx = (window.innerWidth * 0.78) / spanX;
    const zy = (window.innerHeight * 0.78) / spanY;

    this.cam.targetX = cx;
    this.cam.targetY = cy;
    this.cam.targetZoom = Math.min(1.45, Math.max(0.22, Math.min(zx, zy)));
  }

  focusNode(node, rightDrawerOpen = false, leftDrawerOpen = false) {
    if (!node) return;
    const nextZoom = Math.min(2.4, Math.max(this.cam.targetZoom, 1.08));
    const offsetX = (rightDrawerOpen ? -145 : 0) + (leftDrawerOpen ? 120 : 0);
    this.cam.targetZoom = nextZoom;
    this.cam.targetX = node.x - offsetX / nextZoom;
    this.cam.targetY = node.y;
  }

  burstNodePulses(nodeId) {
    const speedScale = this.store.vault.settings?.optics?.packetSpeed || 1.10;
    this.store.links.forEach((link) => {
      if (link.source === nodeId || link.target === nodeId) {
        const src = this.store.nodeMap.get(link.source);
        const dst = this.store.nodeMap.get(link.target);
        const reverse = link.target === nodeId && link.source !== nodeId;
        const activeNode = reverse ? dst : src;
        const pal = activeNode ? getPalette(activeNode.archetype) : ARCHETYPES.CODE;

        this.packets.push({
          linkId: link.id,
          progress: 0,
          speed: (0.015 + Math.random() * 0.006) * speedScale,
          color: pal.core,
          size: 3.1,
          reverse
        });
      }
    });
    if (this.packets.length > 96) {
      this.packets.splice(0, this.packets.length - 96);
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
          // Temporary move while mouse is held down; releases cleanly on pointerup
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

    // Snappy, cursor-centered exponential zoom across 0.08x to 4.5x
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

  computeBezier(ax, ay, bx, by, bias) {
    const mx = (ax + bx) * 0.5;
    const my = (ay + by) * 0.5;
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len;
    const ny = dx / len;
    const arch = Math.min(48, len * 0.14) * bias;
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

    // Smooth camera damping (0.28 lerp for responsive exponential zoom)
    if (!this.pointer.isDown || this.pointer.dragNodeId) {
      this.cam.x += (this.cam.targetX - this.cam.x) * 0.22;
      this.cam.y += (this.cam.targetY - this.cam.y) * 0.22;
    }
    this.cam.zoom += (this.cam.targetZoom - this.cam.zoom) * 0.28;

    if (this.zoomReadoutEl) {
      this.zoomReadoutEl.textContent = Math.round(this.cam.zoom * 100) + '%';
    }

    this.physics.step();

    // Determine 1-hop neighbor illumination set
    const focusId = this.hoveredNodeId || this.selectedNodeId;
    const litSet = new Set();
    if (focusId) {
      litSet.add(focusId);
      this.store.links.forEach((l) => {
        if (l.source === focusId) litSet.add(l.target);
        if (l.target === focusId) litSet.add(l.source);
      });
    }

    // Subtle ambient photon flow
    this.frameCounter++;
    if (this.frameCounter % 40 === 0 && this.store.links.length > 0) {
      const speedScale = this.store.vault.settings?.optics?.packetSpeed || 1.10;
      const pool = focusId
        ? this.store.links.filter((l) => l.source === focusId || l.target === focusId)
        : this.store.links;
      if (pool.length > 0) {
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        const src = this.store.nodeMap.get(chosen.source);
        const pal = src ? getPalette(src.archetype) : ARCHETYPES.CODE;
        this.packets.push({
          linkId: chosen.id,
          progress: 0,
          speed: 0.009 * speedScale,
          color: pal.core,
          size: 2.3,
          reverse: false
        });
      }
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(dpr, dpr);

    // 1. Deep Obsidian Void (#04060d)
    ctx.fillStyle = '#04060d';
    ctx.fillRect(0, 0, w, h);

    const vignette = ctx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    vignette.addColorStop(0, 'rgba(13, 19, 34, 0.42)');
    vignette.addColorStop(1, 'rgba(2, 4, 9, 0.88)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);

    // 2. Zoom-Fading Micro-Dot Spatial Grid
    const zoom = this.cam.zoom;
    const fineAlpha = Math.min(0.24, Math.max(0, (zoom - 0.22) * 0.34));
    const macroAlpha = Math.min(0.20, Math.max(0.05, (0.70 - zoom) * 0.25 + 0.08));

    const drawGrid = (spacing, alpha, dotSize) => {
      if (alpha <= 0.005) return;
      const tl = this.screenToWorld(0, 0);
      const br = this.screenToWorld(w, h);
      const startX = Math.floor(tl.x / spacing) * spacing;
      const startY = Math.floor(tl.y / spacing) * spacing;

      ctx.fillStyle = 'rgba(148, 163, 184, ' + alpha.toFixed(3) + ')';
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

    drawGrid(48, fineAlpha, 1.15);
    drawGrid(240, macroAlpha, 1.5);

    // World Space Transform
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(zoom, zoom);
    ctx.translate(-this.cam.x, -this.cam.y);

    if (this.physics.layoutMode === 'radial') {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.lineWidth = 1 / zoom;
      ctx.setLineDash([4 / zoom, 6 / zoom]);
      [190, 380, 570].forEach((r) => {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.restore();
    }

    const tendrilOpacity = this.store.vault.settings?.optics?.tendrilOpacity || 0.82;
    const auraScale = this.store.vault.settings?.optics?.auraScale || 1.30;
    const curveCache = new Map();

    // 3. Tapered Curved Quadratic Bezier Tendrils
    this.store.links.forEach((link, idx) => {
      const src = this.store.nodeMap.get(link.source);
      const dst = this.store.nodeMap.get(link.target);
      if (!src || !dst) return;

      const bias = (idx % 2 === 0 ? 1 : -1) * (link.isPrimary ? 0.65 : 1.0);
      const cp = this.computeBezier(src.x, src.y, dst.x, dst.y, bias);
      curveCache.set(link.id, { src, dst, cp });

      const isDirect = focusId && (src.id === focusId || dst.id === focusId);
      const isLit = focusId && litSet.has(src.id) && litSet.has(dst.id);

      let targetAlpha = tendrilOpacity * (link.isPrimary ? 0.45 : 0.28);
      if (focusId) {
        targetAlpha = isDirect
          ? Math.min(0.95, tendrilOpacity * 1.05)
          : isLit
          ? tendrilOpacity * 0.42
          : 0.06;
      }

      if (typeof link._alpha !== 'number') link._alpha = targetAlpha;
      link._alpha += (targetAlpha - link._alpha) * 0.18;
      if (link._alpha <= 0.01) return;

      const palA = getPalette(src.archetype);
      const palB = getPalette(dst.archetype);

      // Draw organic tapered Bezier filament (wider near root/source, sleek toward target)
      const dx = dst.x - src.x;
      const dy = dst.y - src.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      const nx = -dy / len;
      const ny = dx / len;
      const wStart = (isDirect ? 1.55 : 1.05) / Math.pow(zoom, 0.25);
      const wEnd = (isDirect ? 0.65 : 0.38) / Math.pow(zoom, 0.25);

      const grad = ctx.createLinearGradient(src.x, src.y, dst.x, dst.y);
      grad.addColorStop(0, 'rgba(' + palA.rgb + ', ' + link._alpha.toFixed(3) + ')');
      grad.addColorStop(1, 'rgba(' + palB.rgb + ', ' + (link._alpha * 0.85).toFixed(3) + ')');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(src.x + nx * wStart, src.y + ny * wStart);
      ctx.quadraticCurveTo(cp.cx + nx * ((wStart + wEnd) * 0.5), cp.cy + ny * ((wStart + wEnd) * 0.5), dst.x + nx * wEnd, dst.y + ny * wEnd);
      ctx.lineTo(dst.x - nx * wEnd, dst.y - ny * wEnd);
      ctx.quadraticCurveTo(cp.cx - nx * ((wStart + wEnd) * 0.5), cp.cy - ny * ((wStart + wEnd) * 0.5), src.x - nx * wStart, src.y - ny * wStart);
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
      const head = this.sampleQuadratic(t, geom.src.x, geom.src.y, geom.cp.cx, geom.cp.cy, geom.dst.x, geom.dst.y);
      const tailT = Math.max(0, Math.min(1, p.reverse ? t + 0.08 : t - 0.08));
      const tail = this.sampleQuadratic(tailT, geom.src.x, geom.src.y, geom.cp.cx, geom.cp.cy, geom.dst.x, geom.dst.y);

      const fade = Math.sin(p.progress * Math.PI);
      const glowRadius = (p.size * 3.5) / Math.pow(zoom, 0.25);

      ctx.beginPath();
      ctx.moveTo(tail.x, tail.y);
      ctx.lineTo(head.x, head.y);
      ctx.strokeStyle = p.color;
      ctx.globalAlpha = fade * 0.75;
      ctx.lineWidth = (p.size * 1.1) / Math.pow(zoom, 0.25);
      ctx.stroke();

      const pGrad = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, glowRadius);
      pGrad.addColorStop(0, '#ffffff');
      pGrad.addColorStop(0.38, p.color);
      pGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pGrad;
      ctx.globalAlpha = fade;
      ctx.beginPath();
      ctx.arc(head.x, head.y, glowRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // 5. Optical Radial Node Auras, Hairline Rings & Crisp Cores
    this.store.vault.nodes.forEach((node) => {
      const isSelected = node.id === this.selectedNodeId;
      const isHovered = node.id === this.hoveredNodeId;
      const isNeighbor = focusId && litSet.has(node.id) && !isSelected && !isHovered;
      const isBug = node.status === 'Bug' || node.archetype === 'BUG';
      const pal = isBug ? ARCHETYPES.BUG : getPalette(node.archetype);

      // Dim unrelated nodes to 0.22 opacity when hovering/selecting
      const targetAlpha = !focusId || litSet.has(node.id) ? 1.0 : 0.22;
      const targetBoost = isHovered || isSelected ? 1.0 : isNeighbor ? 0.55 : 0.0;

      if (typeof node._visAlpha !== 'number') node._visAlpha = targetAlpha;
      if (typeof node._auraBoost !== 'number') node._auraBoost = targetBoost;
      node._visAlpha += (targetAlpha - node._visAlpha) * 0.18;
      node._auraBoost += (targetBoost - node._auraBoost) * 0.20;

      const coreR = this.getNodeRadius(node);
      const auraR = coreR * (3.3 + auraScale * 1.35 + node._auraBoost * 2.0);

      ctx.save();
      ctx.globalAlpha = node._visAlpha;

      // Smooth radial gradient aura
      const auraGrad = ctx.createRadialGradient(node.x, node.y, coreR * 0.15, node.x, node.y, auraR);
      const cOp = Math.min(0.75, 0.26 + node._auraBoost * 0.30);
      const mOp = Math.min(0.36, 0.08 + node._auraBoost * 0.13);
      auraGrad.addColorStop(0, 'rgba(' + pal.rgb + ', ' + cOp.toFixed(3) + ')');
      auraGrad.addColorStop(0.45, 'rgba(' + pal.rgb + ', ' + mOp.toFixed(3) + ')');
      auraGrad.addColorStop(1, 'rgba(' + pal.rgb + ', 0)');

      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(node.x, node.y, auraR, 0, Math.PI * 2);
      ctx.fill();

      // Delicate hairline ring
      const ringR = coreR + (isSelected || isHovered ? 4.2 : 2.6);
      ctx.beginPath();
      ctx.arc(node.x, node.y, ringR, 0, Math.PI * 2);
      ctx.strokeStyle = isSelected
        ? 'rgba(255, 255, 255, 0.88)'
        : isHovered || isNeighbor
        ? 'rgba(' + pal.rgb + ', 0.72)'
        : 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = (isSelected ? 1.45 : 0.95) / Math.pow(zoom, 0.2);
      ctx.stroke();

      // Anti-aliased bioluminescent core sphere
      const coreGrad = ctx.createRadialGradient(
        node.x - coreR * 0.28,
        node.y - coreR * 0.28,
        coreR * 0.1,
        node.x,
        node.y,
        coreR
      );
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.45, pal.core);
      coreGrad.addColorStop(1, pal.hex);

      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(node.x, node.y, coreR, 0, Math.PI * 2);
      ctx.fill();

      // Explicit pin indicator dot
      if (node.pinned) {
        ctx.fillStyle = '#04060d';
        ctx.beginPath();
        ctx.arc(node.x, node.y, coreR * 0.27, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    });

    ctx.restore(); // Exit World Space -> Screen Space Typography

    // 6. Non-Overlapping Subpixel Typography
    const labelBoxes = [];
    const sorted = [...this.store.vault.nodes].sort((a, b) => {
      const sa = (a.id === this.selectedNodeId ? 100 : 0) + (a.id === this.hoveredNodeId ? 90 : 0) + (litSet.has(a.id) ? 40 : 0) - (a.depth || 0);
      const sb = (b.id === this.selectedNodeId ? 100 : 0) + (b.id === this.hoveredNodeId ? 90 : 0) + (litSet.has(b.id) ? 40 : 0) - (b.depth || 0);
      return sb - sa;
    });

    sorted.forEach((node) => {
      const isHot = node.id === this.selectedNodeId || node.id === this.hoveredNodeId || litSet.has(node.id);
      if (zoom < 0.27 && !isHot && (node.depth || 0) > 0) return;

      const scr = this.worldToScreen(node.x, node.y);
      if (scr.x < -140 || scr.x > w + 140 || scr.y < -80 || scr.y > h + 80) return;

      const coreScrR = this.getNodeRadius(node) * zoom;
      const isBug = node.status === 'Bug' || node.archetype === 'BUG';
      const pal = isBug ? ARCHETYPES.BUG : getPalette(node.archetype);

      const fontSize = (node.depth || 0) === 0 ? 12.5 : isHot ? 11.5 : 11;
      ctx.font = (isHot || (node.depth || 0) === 0 ? '600 ' : '500 ') + fontSize + 'px "Inter", sans-serif';
      const titleW = ctx.measureText(node.title).width;

      const badgeText = node.archetype || 'SYS';
      ctx.font = '600 9px "JetBrains Mono", monospace';
      const badgeW = zoom >= 0.68 || isHot ? ctx.measureText(badgeText).width + 8 : 0;

      const totalW = titleW + badgeW + (badgeW > 0 ? 5 : 0);
      const boxH = 18;
      const lx = scr.x - totalW * 0.5;
      const ly = scr.y + coreScrR + 7;

      const rect = { x1: lx - 4, y1: ly - 2, x2: lx + totalW + 4, y2: ly + boxH + 2 };
      if (!isHot) {
        for (let k = 0; k < labelBoxes.length; k++) {
          const ob = labelBoxes[k];
          if (rect.x1 < ob.x2 && rect.x2 > ob.x1 && rect.y1 < ob.y2 && rect.y2 > ob.y1) {
            return;
          }
        }
      }
      labelBoxes.push(rect);

      ctx.save();
      ctx.globalAlpha = typeof node._visAlpha === 'number' ? node._visAlpha : 1.0;

      ctx.fillStyle = isHot ? 'rgba(6, 9, 17, 0.90)' : 'rgba(4, 6, 13, 0.72)';
      ctx.beginPath();
      this.roundRect(ctx, lx - 5, ly - 1, totalW + 10, boxH, 5);
      ctx.fill();

      if (isHot) {
        ctx.strokeStyle = 'rgba(' + pal.rgb + ', 0.45)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      let cursorX = lx;
      if (badgeW > 0) {
        ctx.font = '600 9px "JetBrains Mono", monospace';
        ctx.fillStyle = pal.hex;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(badgeText, cursorX, ly + boxH * 0.52);
        cursorX += badgeW;
      }

      ctx.font = (isHot || (node.depth || 0) === 0 ? '600 ' : '500 ') + fontSize + 'px "Inter", sans-serif';
      ctx.fillStyle = isHot ? '#ffffff' : '#cbd5e1';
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
