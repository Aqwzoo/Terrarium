const DENDRITIC_SECTORS = [
  (-3 * Math.PI) / 4, // NW — Electric Violet
  -Math.PI / 4,       // NE — Indigo / Lavender
  Math.PI,            // W  — Bioluminescent Rose
  (3 * Math.PI) / 4,  // SW — Neon Emerald
  Math.PI / 2,        // S  — Electric Cyan
  Math.PI / 4         // SE — Warm Amber
];

export class SpatialPhysicsEngine {
  constructor(store) {
    this.store = store;
    this.layoutMode = store.vault.settings?.optics?.layoutMode || 'constellation';
    this.dragNodeId = null;
    this.radialTargets = new Map();
    this.velocityMap = new Map();
  }

  setLayoutMode(mode) {
    this.layoutMode = mode === 'radial' ? 'radial' : 'constellation';
    if (this.store.vault.settings?.optics) {
      this.store.vault.settings.optics.layoutMode = this.layoutMode;
    }
    if (this.layoutMode === 'radial') {
      this.computeRadialTargets();
    }
  }

  // Manual-Only Pinning: dragging updates coordinates temporarily while held down,
  // never setting node.pinned = true. Only the explicit Pin button locks a node.
  beginTemporaryDrag(nodeId) {
    this.dragNodeId = nodeId;
    this.velocityMap.set(nodeId, { vx: 0, vy: 0 });
  }

  moveTemporaryDrag(nodeId, worldX, worldY) {
    if (this.dragNodeId !== nodeId) return;
    const node = this.store.nodeMap.get(nodeId);
    if (!node) return;
    node.x = worldX;
    node.y = worldY;
    this.velocityMap.set(nodeId, { vx: 0, vy: 0 });
  }

  endTemporaryDrag() {
    this.dragNodeId = null;
  }

  getNodeVelocity(nodeId) {
    let vel = this.velocityMap.get(nodeId);
    if (!vel) {
      vel = { vx: 0, vy: 0 };
      this.velocityMap.set(nodeId, vel);
    }
    return vel;
  }

  computeRadialTargets() {
    this.radialTargets.clear();
    const nodes = this.store.vault.nodes;
    if (nodes.length === 0) return;

    const root =
      this.store.titleMap.get('cxrpos core') ||
      nodes.find((n) => (n.depth || 0) === 0) ||
      nodes[0];

    this.radialTargets.set(root.id, { x: 0, y: 0 });

    const tiers = new Map();
    nodes.forEach((n) => {
      if (n.id === root.id) return;
      const d = Math.max(1, n.depth || 1);
      if (!tiers.has(d)) tiers.set(d, []);
      tiers.get(d).push(n);
    });

    const ringRadii = [0, 185, 345, 495, 635, 765];
    tiers.forEach((group, depth) => {
      const r = ringRadii[depth] || 185 + (depth - 1) * 145;
      group.sort((a, b) => Math.atan2(a.y, a.x) - Math.atan2(b.y, b.x));
      group.forEach((n, idx) => {
        const theta = (idx / group.length) * Math.PI * 2 - Math.PI / 2;
        this.radialTargets.set(n.id, {
          x: Math.cos(theta) * r,
          y: Math.sin(theta) * r
        });
      });
    });
  }

  step() {
    const nodes = this.store.vault.nodes;
    const links = this.store.links;
    const count = nodes.length;
    if (count === 0) return;

    const root =
      this.store.titleMap.get('cxrpos core') ||
      nodes.find((n) => (n.depth || 0) === 0) ||
      nodes[0];

    if (this.layoutMode === 'radial') {
      if (this.radialTargets.size !== count) {
        this.computeRadialTargets();
      }
      nodes.forEach((n) => {
        if (n.pinned || n.id === this.dragNodeId) return;
        const target = this.radialTargets.get(n.id) || { x: 0, y: 0 };
        n.x += (target.x - n.x) * 0.14;
        n.y += (target.y - n.y) * 0.14;
      });
      return;
    }

    // Anchor unpinned central Soma root softly near origin (0, 0)
    if (root && !root.pinned && root.id !== this.dragNodeId) {
      root.x += (0 - root.x) * 0.12;
      root.y += (0 - root.y) * 0.12;
    }

    // Dendritic Nerve-Tree Force Simulation
    const repulsion = this.store.vault.settings?.optics?.repulsionForce || 900;
    const forces = new Map();
    nodes.forEach((n) => forces.set(n.id, { fx: 0, fy: 0 }));

    // 1. Depth-weighted Coulomb repulsion so fine capillaries fan out cleanly
    for (let i = 0; i < count; i++) {
      const a = nodes[i];
      const fa = forces.get(a.id);
      const da = a.depth || 0;

      for (let j = i + 1; j < count; j++) {
        const b = nodes[j];
        const fb = forces.get(b.id);
        const db = b.depth || 0;

        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let distSq = dx * dx + dy * dy;
        if (distSq < 36) {
          dx = (Math.random() - 0.5) * 6;
          dy = (Math.random() - 0.5) * 6;
          distSq = 36;
        }
        if (distSq > 360000) continue;

        const dist = Math.sqrt(distSq);
        const tierScale = da >= 3 && db >= 3 ? 0.52 : da <= 1 && db <= 1 ? 1.28 : 0.88;
        const mag = (repulsion * tierScale) / distSq;
        const rx = (dx / dist) * mag;
        const ry = (dy / dist) * mag;

        fa.fx -= rx;
        fa.fy -= ry;
        fb.fx += rx;
        fb.fy += ry;
      }
    }

    // 2. Hierarchical Spring Attraction along Primary Trunks & Secondary Synapses
    links.forEach((link) => {
      const src = this.store.nodeMap.get(link.source);
      const dst = this.store.nodeMap.get(link.target);
      if (!src || !dst) return;

      const maxD = Math.max(src.depth || 0, dst.depth || 0);
      const idealLen = link.isPrimary
        ? maxD <= 1
          ? 165
          : maxD === 2
          ? 122
          : 86
        : 195;
      const stiffness = link.isPrimary ? 0.048 : 0.011;

      const dx = dst.x - src.x;
      const dy = dst.y - src.y;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const delta = dist - idealLen;
      const pull = delta * stiffness;
      const px = (dx / dist) * pull;
      const py = (dy / dist) * pull;

      const fSrc = forces.get(src.id);
      const fDst = forces.get(dst.id);
      fSrc.fx += px;
      fSrc.fy += py;
      fDst.fx -= px;
      fDst.fy -= py;
    });

    // 3. Outward Dendritic Growth Bias (keeps branches radiating cleanly from Soma)
    const depthOneNodes = nodes.filter((n) => (n.depth || 0) === 1);
    depthOneNodes.forEach((trunkNode, idx) => {
      if (trunkNode.pinned || trunkNode.id === this.dragNodeId) return;
      const targetAngle = DENDRITIC_SECTORS[idx % DENDRITIC_SECTORS.length];
      const desiredR = 165;
      const tx = Math.cos(targetAngle) * desiredR;
      const ty = Math.sin(targetAngle) * desiredR;
      const f = forces.get(trunkNode.id);
      f.fx += (tx - trunkNode.x) * 0.018;
      f.fy += (ty - trunkNode.y) * 0.018;
    });

    nodes.forEach((n) => {
      const d = n.depth || 0;
      if (d < 2 || n.pinned || n.id === this.dragNodeId) return;
      const parent = n.parentId ? this.store.nodeMap.get(n.parentId) : null;
      if (!parent) return;

      const pAngle = Math.atan2(parent.y, parent.x);
      const branchSpan = d === 2 ? 115 : 82;
      const gx = parent.x + Math.cos(pAngle) * branchSpan;
      const gy = parent.y + Math.sin(pAngle) * branchSpan;

      const f = forces.get(n.id);
      f.fx += (gx - n.x) * 0.012;
      f.fy += (gy - n.y) * 0.012;
    });

    // 4. Integrate Damped Velocities (respecting pinned nodes and active pointer drag)
    nodes.forEach((n) => {
      if (n.pinned || n.id === this.dragNodeId) {
        this.velocityMap.set(n.id, { vx: 0, vy: 0 });
        return;
      }
      if (root && n.id === root.id) return;

      const f = forces.get(n.id);
      const v = this.getNodeVelocity(n.id);

      v.vx = (v.vx + f.fx) * 0.78;
      v.vy = (v.vy + f.fy) * 0.78;

      const speed = Math.hypot(v.vx, v.vy);
      if (speed > 12) {
        v.vx = (v.vx / speed) * 12;
        v.vy = (v.vy / speed) * 12;
      }

      if (speed > 0.02) {
        n.x += v.vx;
        n.y += v.vy;
      }
    });
  }
}
