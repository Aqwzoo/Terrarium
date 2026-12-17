export class MindsightRenderer {
  constructor(canvas, store, tooltipEl, onSelect) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.store = store;
    this.tooltip = tooltipEl;
    this.onSelect = onSelect || (() => {});
    this.selectedId = store.getActive()[0]?.id || null;
    this.hoveredId = null;
    this.highlightIds = null;
    this.mode3D = false;
    this.yaw = 0.28;
    this.pitch = -0.15;
    this.cam = { x: 0, y: 0, zoom: 1 };
    this.dragNode = null;
    this.panning = false;
    this.last = { x: 0, y: 0 };
    this.t = 0;
    this.w = 640;
    this.h = 440;
    this._raf = 0;
    this._onResize = () => this.resize();
    this._onMove = (ev) => this.handleMove(ev);
    this._onUp = () => this.handleUp();

    this.bind();
    this.resize();
    this.loop();
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const r = parent.getBoundingClientRect();
    if (r.width < 20 || r.height < 20) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.floor(r.width * dpr);
    this.canvas.height = Math.floor(r.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.w = r.width;
    this.h = r.height;
  }

  toggleMode3D() {
    this.mode3D = !this.mode3D;
    return this.mode3D;
  }

  setSelected(id) { this.selectedId = id; }
  setHighlight(ids) { this.highlightIds = ids; }

  visibleEntries() {
    const sp = this.store.state.settings.activeSpace || 'all';
    return this.store.getActive().filter((e) => sp === 'all' || e.spaceId === sp);
  }

  project(e) {
    if (!this.mode3D) {
      return {
        sx: this.w * 0.5 + (e.x + this.cam.x) * this.cam.zoom,
        sy: this.h * 0.5 + (e.y + this.cam.y) * this.cam.zoom,
        scale: this.cam.zoom
      };
    }
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const x1 = e.x * cy - (e.z || 0) * sy;
    const z1 = e.x * sy + (e.z || 0) * cy;
    const y2 = e.y * cp - z1 * sp;
    const z2 = e.y * sp + z1 * cp + 650;
    const persp = 620 / Math.max(180, z2);
    return {
      sx: this.w * 0.5 + (x1 + this.cam.x) * persp * this.cam.zoom,
      sy: this.h * 0.5 + (y2 + this.cam.y) * persp * this.cam.zoom,
      scale: persp * this.cam.zoom
    };
  }

  hitTest(sx, sy) {
    const list = this.visibleEntries();
    for (let i = list.length - 1; i >= 0; i--) {
      const n = list[i];
      const p = this.project(n);
      const r = (n.id === this.selectedId ? 15 : 12) * Math.max(0.7, Math.min(1.4, p.scale));
      if (Math.hypot(sx - p.sx, sy - p.sy) <= r + 4) return n;
    }
    return null;
  }

  bind() {
    window.addEventListener('resize', this._onResize);
    window.addEventListener('pointermove', this._onMove);
    window.addEventListener('pointerup', this._onUp);

    this.canvas.addEventListener('pointerdown', (ev) => {
      const rect = this.canvas.getBoundingClientRect();
      const sx = ev.clientX - rect.left;
      const sy = ev.clientY - rect.top;
      this.last = { x: sx, y: sy };
      const hit = this.hitTest(sx, sy);
      if (hit) {
        this.dragNode = hit;
        this.selectedId = hit.id;
        this.onSelect(hit);
      } else {
        this.panning = true;
      }
    });

    this.canvas.addEventListener('wheel', (ev) => {
      ev.preventDefault();
      this.cam.zoom = Math.max(0.35, Math.min(2.6, this.cam.zoom * (ev.deltaY < 0 ? 1.09 : 0.91)));
    }, { passive: false });
  }

  handleMove(ev) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = ev.clientX - rect.left;
    const sy = ev.clientY - rect.top;
    const dx = sx - this.last.x;
    const dy = sy - this.last.y;
    this.last = { x: sx, y: sy };

    if (this.dragNode) {
      this.dragNode.clusterCenter.x += dx / this.cam.zoom;
      this.dragNode.clusterCenter.y += dy / this.cam.zoom;
      return;
    }
    if (this.panning) {
      if (this.mode3D) {
        this.yaw += dx * 0.006;
        this.pitch = Math.max(-1.1, Math.min(1.1, this.pitch + dy * 0.006));
      } else {
        this.cam.x += dx / this.cam.zoom;
        this.cam.y += dy / this.cam.zoom;
      }
      return;
    }
    if (sx >= 0 && sy >= 0 && sx <= this.w && sy <= this.h) {
      const hit = this.hitTest(sx, sy);
      this.hoveredId = hit ? hit.id : null;
      this.canvas.style.cursor = hit ? 'pointer' : 'grab';
      if (hit && this.tooltip) {
        this.tooltip.classList.remove('hid');
        this.tooltip.style.left = (ev.clientX + 14) + 'px';
        this.tooltip.style.top = (ev.clientY + 14) + 'px';
        this.tooltip.innerHTML = `<b>${hit.title.replace(/</g, '&lt;')}</b><br>${hit.pillar} &bull; ${hit.type} &bull; v${hit.version}${hit.privateLocked ? ' &bull; LOCKED' : ''}`;
      } else if (this.tooltip) {
        this.tooltip.classList.add('hid');
      }
    }
  }

  handleUp() {
    if (this.dragNode) this.store.save();
    this.dragNode = null;
    this.panning = false;
  }

  stepPositions() {
    const raw = this.store.state.settings.mindsightBlend ?? 0.4;
    const s = raw * raw * (3 - 2 * raw);
    for (const e of this.store.getActive()) {
      const tx = e.anatX + (e.clusterCenter.x - e.anatX) * s;
      const ty = e.anatY + (e.clusterCenter.y - e.anatY) * s;
      e.x += (tx - e.x) * 0.16;
      e.y += (ty - e.y) * 0.16;
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.fillStyle = '#040406';
    ctx.fillRect(0, 0, this.w, this.h);

    const g = ctx.createRadialGradient(this.w * 0.5, this.h * 0.48, 12, this.w * 0.5, this.h * 0.48, Math.max(this.w, this.h) * 0.55);
    g.addColorStop(0, 'rgba(6,182,212,0.06)');
    g.addColorStop(0.5, 'rgba(168,85,247,0.025)');
    g.addColorStop(1, 'rgba(4,4,6,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, this.w, this.h);

    const blend = this.store.state.settings.mindsightBlend ?? 0.4;
    if (blend < 0.72 && !this.mode3D) {
      const a = (1 - blend / 0.72) * 0.16;
      ctx.save();
      ctx.translate(this.w * 0.5, this.h * 0.5);
      ctx.scale(this.cam.zoom, this.cam.zoom);
      ctx.translate(this.cam.x, this.cam.y);
      ctx.strokeStyle = `rgba(168,85,247,${a.toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, -36, 240, 166, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = `rgba(6,182,212,${(a * 0.9).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(0, 98);
      ctx.lineTo(0, 260);
      ctx.stroke();
      ctx.restore();
    }

    const vis = this.visibleEntries();
    const map = new Map(vis.map((e) => [e.id, this.project(e)]));

    // Synapses + signal pulses
    for (let i = 0; i < vis.length; i++) {
      const src = vis[i];
      const sp = map.get(src.id);
      for (const title of this.store.extractWikiLinks(src.content)) {
        const dst = this.store.getByTitle(title);
        if (!dst || !map.has(dst.id) || dst.id === src.id) continue;
        const dp = map.get(dst.id);
        const mx = (sp.sx + dp.sx) * 0.5 - (dp.sy - sp.sy) * 0.12;
        const my = (sp.sy + dp.sy) * 0.5 + (dp.sx - sp.sx) * 0.12;
        const hot = src.id === this.selectedId || dst.id === this.selectedId;
        ctx.strokeStyle = hot ? 'rgba(6,182,212,0.75)' : 'rgba(166,171,186,0.2)';
        ctx.lineWidth = hot ? 1.8 : 1;
        ctx.beginPath();
        ctx.moveTo(sp.sx, sp.sy);
        ctx.quadraticCurveTo(mx, my, dp.sx, dp.sy);
        ctx.stroke();

        const tt = (this.t * 0.4 + i * 0.17) % 1;
        const omt = 1 - tt;
        ctx.fillStyle = src.pillarColor || '#06b6d4';
        ctx.beginPath();
        ctx.arc(omt * omt * sp.sx + 2 * omt * tt * mx + tt * tt * dp.sx, omt * omt * sp.sy + 2 * omt * tt * my + tt * tt * dp.sy, hot ? 3 : 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Nodes sorted back-to-front in 3D
    const sorted = vis.slice().sort((a, b) => map.get(a.id).scale - map.get(b.id).scale);
    for (const n of sorted) {
      const p = map.get(n.id);
      const sel = n.id === this.selectedId;
      const hov = n.id === this.hoveredId;
      const dim = this.highlightIds && !this.highlightIds.has(n.id);
      const col = n.pillarColor || '#06b6d4';
      const r = (sel ? 10 : hov ? 8.5 : 6.5) * Math.max(0.65, Math.min(1.5, p.scale));

      ctx.globalAlpha = dim ? 0.2 : 1;
      const halo = ctx.createRadialGradient(p.sx, p.sy, 1, p.sx, p.sy, r * 3.5);
      halo.addColorStop(0, col + '77');
      halo.addColorStop(1, 'rgba(4,4,6,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, r * 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = sel ? '#ffffff' : col;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
      ctx.fill();

      if (n.privateLocked || n.quarantineAutoSort) {
        ctx.strokeStyle = n.privateLocked ? '#f43f5e' : '#f59e0b';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r + 4.5, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = sel || hov ? '#ffffff' : '#b7bccb';
      ctx.font = `${sel ? '600 11px' : '500 10px'} Inter, system-ui, sans-serif`;
      ctx.fillText(n.title, p.sx + r + 6, p.sy + 3.5);
    }
    ctx.globalAlpha = 1;
  }

  loop() {
    let prev = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      this.t += dt;
      if (this.mode3D && !this.panning && !this.dragNode) this.yaw += dt * 0.08;
      this.stepPositions();
      this.draw();
      this._raf = requestAnimationFrame(tick);
    };
    this._raf = requestAnimationFrame(tick);
  }

  destroy() {
    cancelAnimationFrame(this._raf);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointermove', this._onMove);
    window.removeEventListener('pointerup', this._onUp);
  }
}
