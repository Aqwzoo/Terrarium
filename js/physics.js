export class SpatialPhysicsEngine {
  constructor(store) {
    this.store = store;
    this.layoutMode = store.vault.settings?.optics?.layoutMode || 'constellation';
    this.activeDragNodeId = null;
  }

  setLayoutMode(mode) {
    this.layoutMode = mode === 'radial' ? 'radial' : 'constellation';
    if (this.store.vault.settings?.optics) {
      this.store.vault.settings.optics.layoutMode = this.layoutMode;
    }
    if (this.layoutMode === 'radial') {
      this.computeRadialTargets();
    } else {
      // Gentle impulse so nodes expand smoothly when switching back to Constellation
      this.store.vault.nodes.forEach((n) => {
        if (!n.pinned && (n.depth || 0) > 0) {
          n.vx = (n.vx || 0) + (Math.random() - 0.5) * 4.5;
          n.vy = (n.vy || 0) + (Math.random() - 0.5) * 4.5;
        }
      });
    }
  }

  // Temporary drag movement ONLY while pointer is held down; never mutates node.pinned
  beginTemporaryDrag(nodeId) {
    this.activeDragNodeId = nodeId;
  }

  moveTemporaryDrag(nodeId, worldX, worldY) {
    const node = this.store.nodeMap.get(nodeId);
    if (!node) return;
    node.x = worldX;
    node.y = worldY;
    node.vx = 0;
    node.vy = 0;
  }

  endTemporaryDrag() {
    this.activeDragNodeId = null;
  }

  computeRadialTargets() {
    const nodes = this.store.vault.nodes;
    if (nodes.length === 0) return;

    const root = this.store.titleMap.get('cxrpos core') || nodes[0];
    const childrenMap = new Map();
    const visited = new Set([root.id]);
    const depthMap = new Map([[root.id, 0]]);

    nodes.forEach((n) => childrenMap.set(n.id, []));

    const queue = [root];
    while (queue.length > 0) {
      const curr = queue.shift();
      const d = depthMap.get(curr.id) || 0;
      nodes.forEach((cand) => {
        if (!visited.has(cand.id) && cand.parentId === curr.id) {
          visited.add(cand.id);
          depthMap.set(cand.id, d + 1);
          childrenMap.get(curr.id).push(cand);
          queue.push(cand);
        }
      });
    }

    nodes.forEach((n) => {
      if (!visited.has(n.id)) {
        visited.add(n.id);
        depthMap.set(n.id, Math.max(1, n.depth || 1));
        childrenMap.get(root.id).push(n);
      }
    });

    const countLeaves = (id) => {
      const kids = childrenMap.get(id) || [];
      if (kids.length === 0) return 1;
      return kids.reduce((acc, k) => acc + countLeaves(k.id), 0);
    };

    root._radialX = 0;
    root._radialY = 0;

    const layoutBranch = (id, startAngle, endAngle) => {
      const kids = childrenMap.get(id) || [];
      if (kids.length === 0) return;
      const totalLeaves = Math.max(1, kids.reduce((acc, k) => acc + countLeaves(k.id), 0));
      let angleCursor = startAngle;

      kids.forEach((kid) => {
        const weight = countLeaves(kid.id);
        const arc = ((endAngle - startAngle) * weight) / totalLeaves;
        const mid = angleCursor + arc * 0.5;
        const ringRadius = (depthMap.get(kid.id) || 1) * 190;

        kid._radialX = Math.cos(mid) * ringRadius;
        kid._radialY = Math.sin(mid) * ringRadius;

        layoutBranch(kid.id, angleCursor, angleCursor + arc);
        angleCursor += arc;
      });
    };

    layoutBranch(root.id, -Math.PI * 0.5, Math.PI * 1.5);
  }

  step() {
    const nodes = this.store.vault.nodes;
    const links = this.store.links;
    if (nodes.length === 0) return;

    if (this.layoutMode === 'radial') {
      nodes.forEach((n) => {
        if (n.id === this.activeDragNodeId || n.pinned) return;
        if (typeof n._radialX === 'number' && typeof n._radialY === 'number') {
          n.x += (n._radialX - n.x) * 0.14;
          n.y += (n._radialY - n.y) * 0.14;
          n.vx = 0;
          n.vy = 0;
        }
      });
      return;
    }

    // Force-Directed Constellation Physics
    const repulsionStrength = (this.store.vault.settings?.optics?.repulsionForce || 900) * 3.5;
    const count = nodes.length;

    for (let i = 0; i < count; i++) {
      const a = nodes[i];
      if (typeof a.vx !== 'number') a.vx = 0;
      if (typeof a.vy !== 'number') a.vy = 0;

      // Gentle central anchor gravity
      const gravity = (a.depth || 0) === 0 ? 0.035 : 0.0045;
      a.vx += -a.x * gravity;
      a.vy += -a.y * gravity;

      for (let j = i + 1; j < count; j++) {
        const b = nodes[j];
        if (typeof b.vx !== 'number') b.vx = 0;
        if (typeof b.vy !== 'number') b.vy = 0;

        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let distSq = dx * dx + dy * dy;
        if (distSq < 16) {
          dx = (Math.random() - 0.5) * 4;
          dy = (Math.random() - 0.5) * 4;
          distSq = dx * dx + dy * dy + 16;
        }
        if (distSq > 720000) continue;

        const dist = Math.sqrt(distSq);
        const force = repulsionStrength / distSq;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;

        a.vx -= fx;
        a.vy -= fy;
        b.vx += fx;
        b.vy += fy;
      }
    }

    // Spring forces along synaptic links
    links.forEach((link) => {
      const a = this.store.nodeMap.get(link.source);
      const b = this.store.nodeMap.get(link.target);
      if (!a || !b) return;

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const idealLen = link.isPrimary ? 155 : 220;
      const stiffness = link.isPrimary ? 0.025 : 0.011;
      const f = (dist - idealLen) * stiffness;

      const fx = (dx / dist) * f;
      const fy = (dy / dist) * f;

      a.vx += fx;
      a.vy += fy;
      b.vx -= fx;
      b.vy -= fy;
    });

    // Integrate velocity ONLY for unpinned & non-dragged nodes
    for (let i = 0; i < count; i++) {
      const n = nodes[i];
      if (n.id === this.activeDragNodeId || n.pinned) {
        n.vx = 0;
        n.vy = 0;
        continue;
      }

      n.vx *= 0.82;
      n.vy *= 0.82;
      const speed = Math.hypot(n.vx, n.vy);
      if (speed > 14) {
        n.vx = (n.vx / speed) * 14;
        n.vy = (n.vy / speed) * 14;
      }
      n.x += n.vx;
      n.y += n.vy;
    }
  }
}
