export const DENDRITIC_SECTORS = [
  (-3 * Math.PI) / 4, // NW — Electric Violet (#a855f7)
  -Math.PI / 4,       // NE — Indigo / Lavender (#818cf8)
  Math.PI,            // W  — Bioluminescent Rose (#f43f5e)
  (3 * Math.PI) / 4,  // SW — Neon Emerald (#10b981)
  Math.PI / 2,        // S  — Electric Cyan (#06b6d4)
  Math.PI / 4         // SE — Warm Amber (#f59e0b)
];

export const TIER_RADII = [0, 240, 460, 680, 900, 1120];
const SPINE_SEGMENTS = 4; // 5 joints: p0 (source), p1, p2, p3 (interior), p4 (target)
const TENDRIL_EXCLUSION_RADIUS = 22;
const NODE_BUFFER_PADDING = 46;
const HASH_CELL_SIZE = 120;

class SpatialHashGrid {
  constructor(cellSize = HASH_CELL_SIZE) {
    this.cellSize = cellSize;
    this.invCellSize = 1 / cellSize;
    this.buckets = new Map();
  }

  clear() {
    this.buckets.clear();
  }

  insertPoint(x, y, radius, item) {
    const minCx = Math.floor((x - radius) * this.invCellSize);
    const maxCx = Math.floor((x + radius) * this.invCellSize);
    const minCy = Math.floor((y - radius) * this.invCellSize);
    const maxCy = Math.floor((y + radius) * this.invCellSize);

    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cy = minCy; cy <= maxCy; cy++) {
        const key = (cx & 0xffff) | ((cy & 0xffff) << 16);
        let bucket = this.buckets.get(key);
        if (!bucket) {
          bucket = [];
          this.buckets.set(key, bucket);
        }
        bucket.push(item);
      }
    }
  }

  queryRadius(x, y, radius, outList) {
    outList.length = 0;
    const minCx = Math.floor((x - radius) * this.invCellSize);
    const maxCx = Math.floor((x + radius) * this.invCellSize);
    const minCy = Math.floor((y - radius) * this.invCellSize);
    const maxCy = Math.floor((y + radius) * this.invCellSize);

    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cy = minCy; cy <= maxCy; cy++) {
        const key = (cx & 0xffff) | ((cy & 0xffff) << 16);
        const bucket = this.buckets.get(key);
        if (bucket) {
          for (let i = 0; i < bucket.length; i++) {
            outList.push(bucket[i]);
          }
        }
      }
    }
    return outList;
  }
}

export class SpatialPhysicsEngine {
  constructor(store) {
    this.store = store;
    this.layoutMode =
      store?.vault?.settings?.optics?.layoutMode || 'constellation';
    this.dragNodeId = null;
    this.dragTargetX = 0;
    this.dragTargetY = 0;
    this.radialTargets = new Map();
    this.velocityMap = new Map();
    this.spineMap = new Map();
    this.spatialGrid = new SpatialHashGrid(HASH_CELL_SIZE);
    this.queryScratch = [];
    this.simTime = 0;

    this.ensureStoreReady();
    this.expandCompactInitialVault();
    this.syncSpineChains();
  }

  ensureStoreReady() {
    if (!this.store) return;
    if (!this.store.vault) {
      this.store.vault = { nodes: [], links: [], settings: {} };
    }
    if (!Array.isArray(this.store.vault.nodes)) {
      this.store.vault.nodes = [];
    }
    if (!Array.isArray(this.store.links)) {
      this.store.links = Array.isArray(this.store.vault.links)
        ? this.store.vault.links
        : [];
    }
    if (!(this.store.nodeMap instanceof Map)) {
      this.store.nodeMap = new Map();
    }
    if (!(this.store.titleMap instanceof Map)) {
      this.store.titleMap = new Map();
    }

    const nodes = this.store.vault.nodes;
    if (this.store.nodeMap.size !== nodes.length) {
      this.store.nodeMap.clear();
      this.store.titleMap.clear();
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!Number.isFinite(n.x)) n.x = 0;
        if (!Number.isFinite(n.y)) n.y = 0;
        if (typeof n.depth !== 'number') n.depth = i === 0 ? 0 : 1;
        this.store.nodeMap.set(n.id, n);
        if (n.title) {
          this.store.titleMap.set(String(n.title).trim().toLowerCase(), n);
        }
      }
    }

    const links = this.store.links;
    for (let i = 0; i < links.length; i++) {
      const l = links[i];
      if (!l.id) {
        l.id = String(l.source) + '__' + String(l.target);
      }
    }
  }

  getNodeCollisionRadius(node) {
    const d = node.depth || 0;
    if (d === 0) return 14;
    if (d === 1) return 9;
    if (d === 2) return 7;
    if (d === 3) return 5.5;
    return 4.5;
  }

  expandCompactInitialVault() {
    const nodes = this.store?.vault?.nodes;
    if (!nodes || nodes.length === 0) return;

    let maxDist = 0;
    for (let i = 0; i < nodes.length; i++) {
      const dist = Math.hypot(nodes[i].x || 0, nodes[i].y || 0);
      if (dist > maxDist) maxDist = dist;
    }

    if (maxDist > 0 && maxDist < 660) {
      const scale = 900 / maxDist;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if ((n.depth || 0) === 0) {
          n.x = 0;
          n.y = 0;
        } else {
          n.x = Math.round((n.x || 0) * scale);
          n.y = Math.round((n.y || 0) * scale);
        }
      }
    }
  }

  setLayoutMode(mode) {
    this.layoutMode = mode === 'radial' ? 'radial' : 'constellation';
    if (this.store?.vault?.settings?.optics) {
      this.store.vault.settings.optics.layoutMode = this.layoutMode;
    }
    if (this.layoutMode === 'radial') {
      this.computeRadialTargets();
    }
  }

  beginTemporaryDrag(nodeId) {
    this.dragNodeId = nodeId;
    const node = this.store?.nodeMap?.get(nodeId);
    if (node) {
      this.dragTargetX = node.x;
      this.dragTargetY = node.y;
    }
    this.velocityMap.set(nodeId, { vx: 0, vy: 0 });
  }

  moveTemporaryDrag(nodeId, worldX, worldY) {
    if (this.dragNodeId !== nodeId) return;
    this.dragTargetX = worldX;
    this.dragTargetY = worldY;
  }

  endTemporaryDrag() {
    this.dragNodeId = null;
  }

  getActiveDragSpeed() {
    if (!this.dragNodeId) return 0;
    const vel = this.velocityMap.get(this.dragNodeId);
    return vel ? Math.hypot(vel.vx, vel.vy) : 0;
  }

  getNodeVelocity(nodeId) {
    let vel = this.velocityMap.get(nodeId);
    if (!vel) {
      vel = { vx: 0, vy: 0 };
      this.velocityMap.set(nodeId, vel);
    }
    return vel;
  }

  hashEdgeSeed(str) {
    const s = String(str ?? 'edge_default');
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0) / 4294967295;
  }

  syncSpineChains() {
    this.ensureStoreReady();
    const links = this.store?.links || [];
    const activeLinkIds = new Set();

    for (let i = 0; i < links.length; i++) {
      const link = links[i];
      if (!link.id) {
        link.id = String(link.source) + '__' + String(link.target);
      }
      activeLinkIds.add(link.id);

      const src = this.store.nodeMap.get(link.source);
      const dst = this.store.nodeMap.get(link.target);
      if (!src || !dst) continue;

      let spine = this.spineMap.get(link.id);
      if (!spine) {
        const seed = this.hashEdgeSeed(link.id);
        const dx = dst.x - src.x;
        const dy = dst.y - src.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        const nx = -dy / len;
        const ny = dx / len;
        const archSign = seed > 0.5 ? 1 : -1;
        const archAmp = Math.min(48, len * 0.16) * archSign;

        const joints = [];
        for (let j = 0; j <= SPINE_SEGMENTS; j++) {
          const t = j / SPINE_SEGMENTS;
          const archOffset = Math.sin(t * Math.PI) * archAmp;
          const jx = src.x + dx * t + nx * archOffset;
          const jy = src.y + dy * t + ny * archOffset;
          joints.push({ x: jx, y: jy, oldX: jx, oldY: jy });
        }

        spine = {
          linkId: link.id,
          sourceId: link.source,
          targetId: link.target,
          isPrimary: Boolean(link.isPrimary),
          phase: seed * Math.PI * 2,
          freq: 1.5 + seed * 1.1,
          archSign,
          joints
        };
        this.spineMap.set(link.id, spine);
      } else {
        spine.sourceId = link.source;
        spine.targetId = link.target;
        spine.isPrimary = Boolean(link.isPrimary);
      }

      // Expose 5-joint spine directly on link object for downstream consumers
      link.spine = spine.joints;
    }

    for (const key of this.spineMap.keys()) {
      if (!activeLinkIds.has(key)) {
        this.spineMap.delete(key);
      }
    }
  }

  getSpinePoints(linkId) {
    const spine = this.spineMap.get(linkId);
    return spine ? spine.joints : null;
  }

  computeRadialTargets() {
    this.radialTargets.clear();
    const nodes = this.store?.vault?.nodes || [];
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

    tiers.forEach((group, depth) => {
      const r = TIER_RADII[depth] || 240 + (depth - 1) * 220;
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
    const nodes = this.store?.vault?.nodes || [];
    const links = this.store?.links || [];
    const count = nodes.length;
    if (count === 0) return;

    this.simTime += 0.016;
    this.syncSpineChains();

    const root =
      this.store.titleMap.get('cxrpos core') ||
      nodes.find((n) => (n.depth || 0) === 0) ||
      nodes[0];

    if (this.layoutMode === 'radial') {
      if (this.radialTargets.size !== count) {
        this.computeRadialTargets();
      }
      for (let i = 0; i < count; i++) {
        const n = nodes[i];
        if (n.pinned) continue;
        if (n.id === this.dragNodeId) {
          const v = this.getNodeVelocity(n.id);
          const dx = this.dragTargetX - n.x;
          const dy = this.dragTargetY - n.y;
          v.vx = dx * 0.42;
          v.vy = dy * 0.42;
          n.x += v.vx;
          n.y += v.vy;
          continue;
        }
        const target = this.radialTargets.get(n.id) || { x: 0, y: 0 };
        n.x += (target.x - n.x) * 0.14;
        n.y += (target.y - n.y) * 0.14;
      }
    } else {
      if (root && !root.pinned && root.id !== this.dragNodeId) {
        root.x += (0 - root.x) * 0.14;
        root.y += (0 - root.y) * 0.14;
      }

      const repulsion =
        this.store?.vault?.settings?.optics?.repulsionForce || 900;
      const forces = new Map();
      for (let i = 0; i < count; i++) {
        forces.set(nodes[i].id, { fx: 0, fy: 0 });
      }

      // Broadphase Spatial Hash Grid (120px cells) for O(N) Node Hard-Shell Separation
      this.spatialGrid.clear();
      for (let i = 0; i < count; i++) {
        const n = nodes[i];
        const r = this.getNodeCollisionRadius(n);
        this.spatialGrid.insertPoint(n.x, n.y, r + NODE_BUFFER_PADDING, {
          kind: 'node',
          index: i,
          node: n,
          radius: r
        });
      }

      const seenPairs = new Set();
      for (let i = 0; i < count; i++) {
        const a = nodes[i];
        const fa = forces.get(a.id);
        const ra = this.getNodeCollisionRadius(a);
        const searchR = ra + NODE_BUFFER_PADDING + 190;
        const candidates = this.spatialGrid.queryRadius(
          a.x,
          a.y,
          searchR,
          this.queryScratch
        );

        for (let c = 0; c < candidates.length; c++) {
          const cand = candidates[c];
          if (cand.kind !== 'node' || cand.index <= i) continue;
          const pairKey = (i << 16) | cand.index;
          if (seenPairs.has(pairKey)) continue;
          seenPairs.add(pairKey);

          const b = cand.node;
          const fb = forces.get(b.id);
          const rb = cand.radius;

          let dx = b.x - a.x;
          let dy = b.y - a.y;
          let dist = Math.hypot(dx, dy);
          if (dist < 0.5) {
            dx = (Math.random() - 0.5) * 4;
            dy = (Math.random() - 0.5) * 4;
            dist = Math.hypot(dx, dy);
          }

          const nx = dx / dist;
          const ny = dy / dist;

          const minSep = ra + rb + NODE_BUFFER_PADDING;
          if (dist < minSep) {
            const overlap = minSep - dist;
            const push = overlap * 0.36;
            if (
              !a.pinned &&
              a.id !== this.dragNodeId &&
              (!root || a.id !== root.id)
            ) {
              a.x -= nx * push;
              a.y -= ny * push;
            }
            if (
              !b.pinned &&
              b.id !== this.dragNodeId &&
              (!root || b.id !== root.id)
            ) {
              b.x += nx * push;
              b.y += ny * push;
            }
          }

          const distSq = Math.max(400, dist * dist);
          const mag = (repulsion * 1.45) / distSq;
          fa.fx -= nx * mag;
          fa.fy -= ny * mag;
          fb.fx += nx * mag;
          fb.fy += ny * mag;
        }
      }

      for (let i = 0; i < links.length; i++) {
        const link = links[i];
        const src = this.store.nodeMap.get(link.source);
        const dst = this.store.nodeMap.get(link.target);
        if (!src || !dst) continue;

        const maxD = Math.max(src.depth || 0, dst.depth || 0);
        const idealLen = link.isPrimary ? (maxD <= 1 ? 240 : 215) : 280;
        const stiffness = link.isPrimary ? 0.044 : 0.008;

        const dx = dst.x - src.x;
        const dy = dst.y - src.y;
        const dist = Math.max(1, Math.hypot(dx, dy));
        const pull = (dist - idealLen) * stiffness;
        const px = (dx / dist) * pull;
        const py = (dy / dist) * pull;

        const fSrc = forces.get(src.id);
        const fDst = forces.get(dst.id);
        if (fSrc) {
          fSrc.fx += px;
          fSrc.fy += py;
        }
        if (fDst) {
          fDst.fx -= px;
          fDst.fy -= py;
        }
      }

      const depthOneNodes = nodes.filter((n) => (n.depth || 0) === 1);
      for (let idx = 0; idx < depthOneNodes.length; idx++) {
        const trunkNode = depthOneNodes[idx];
        if (trunkNode.pinned || trunkNode.id === this.dragNodeId) continue;
        const targetAngle = DENDRITIC_SECTORS[idx % DENDRITIC_SECTORS.length];
        const tx = Math.cos(targetAngle) * TIER_RADII[1];
        const ty = Math.sin(targetAngle) * TIER_RADII[1];
        const f = forces.get(trunkNode.id);
        if (f) {
          f.fx += (tx - trunkNode.x) * 0.022;
          f.fy += (ty - trunkNode.y) * 0.022;
        }
      }

      for (let i = 0; i < count; i++) {
        const n = nodes[i];
        const d = n.depth || 0;
        if (d < 2 || n.pinned || n.id === this.dragNodeId) continue;
        const parent = n.parentId ? this.store.nodeMap.get(n.parentId) : null;
        if (!parent) continue;

        const pAngle = Math.atan2(parent.y, parent.x);
        const desiredTierR = TIER_RADII[d] || 240 + (d - 1) * 220;
        const gx = Math.cos(pAngle) * desiredTierR;
        const gy = Math.sin(pAngle) * desiredTierR;

        const f = forces.get(n.id);
        if (f) {
          f.fx += (gx - n.x) * 0.011;
          f.fy += (gy - n.y) * 0.011;
        }
      }

      for (let i = 0; i < count; i++) {
        const n = nodes[i];
        if (n.pinned) {
          this.velocityMap.set(n.id, { vx: 0, vy: 0 });
          continue;
        }

        if (n.id === this.dragNodeId) {
          const v = this.getNodeVelocity(n.id);
          const dx = this.dragTargetX - n.x;
          const dy = this.dragTargetY - n.y;
          v.vx = dx * 0.42;
          v.vy = dy * 0.42;
          n.x += v.vx;
          n.y += v.vy;
          continue;
        }

        if (root && n.id === root.id) continue;

        const f = forces.get(n.id);
        if (!f) continue;
        const v = this.getNodeVelocity(n.id);

        v.vx = (v.vx + f.fx) * 0.76;
        v.vy = (v.vy + f.fy) * 0.76;

        const speed = Math.hypot(v.vx, v.vy);
        if (speed > 14) {
          v.vx = (v.vx / speed) * 14;
          v.vy = (v.vy / speed) * 14;
        }

        if (speed > 0.015) {
          n.x += v.vx;
          n.y += v.vy;
        }
      }
    }

    this.stepWormTendrils();
  }

  stepWormTendrils() {
    const spines = Array.from(this.spineMap.values());
    if (spines.length === 0) return;

    for (let s = 0; s < spines.length; s++) {
      const spine = spines[s];
      const src = this.store.nodeMap.get(spine.sourceId);
      const dst = this.store.nodeMap.get(spine.targetId);
      if (!src || !dst) continue;

      const joints = spine.joints;
      joints[0].x = src.x;
      joints[0].y = src.y;
      joints[0].oldX = src.x;
      joints[0].oldY = src.y;

      joints[SPINE_SEGMENTS].x = dst.x;
      joints[SPINE_SEGMENTS].y = dst.y;
      joints[SPINE_SEGMENTS].oldX = dst.x;
      joints[SPINE_SEGMENTS].oldY = dst.y;

      const dx = dst.x - src.x;
      const dy = dst.y - src.y;
      const chordLen = Math.max(1, Math.hypot(dx, dy));
      const nx = -dy / chordLen;
      const ny = dx / chordLen;

      for (let j = 1; j < SPINE_SEGMENTS; j++) {
        const pt = joints[j];
        const vx = (pt.x - pt.oldX) * 0.84;
        const vy = (pt.y - pt.oldY) * 0.84;
        pt.oldX = pt.x;
        pt.oldY = pt.y;

        const t = j / SPINE_SEGMENTS;
        const envelope = Math.sin(t * Math.PI);
        const wave =
          Math.sin(this.simTime * spine.freq + spine.phase + j * 1.35) *
          0.22 *
          envelope;
        const archBias = spine.archSign * 0.14 * envelope;

        pt.x += vx + nx * (wave + archBias);
        pt.y += vy + ny * (wave + archBias);
      }
    }

    this.spatialGrid.clear();
    const nodes = this.store?.vault?.nodes || [];
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const nr = this.getNodeCollisionRadius(n);
      this.spatialGrid.insertPoint(n.x, n.y, nr + TENDRIL_EXCLUSION_RADIUS, {
        kind: 'node',
        node: n,
        radius: nr
      });
    }

    const proxySamples = [];
    for (let s = 0; s < spines.length; s++) {
      const spine = spines[s];
      const joints = spine.joints;

      for (let j = 1; j < SPINE_SEGMENTS; j++) {
        const sample = {
          kind: 'joint',
          spineIndex: s,
          sourceId: spine.sourceId,
          targetId: spine.targetId,
          jointA: joints[j],
          jointB: null,
          x: joints[j].x,
          y: joints[j].y
        };
        proxySamples.push(sample);
        this.spatialGrid.insertPoint(
          sample.x,
          sample.y,
          TENDRIL_EXCLUSION_RADIUS,
          sample
        );
      }

      for (let seg = 0; seg < SPINE_SEGMENTS; seg++) {
        const ja = joints[seg];
        const jb = joints[seg + 1];
        const mx = (ja.x + jb.x) * 0.5;
        const my = (ja.y + jb.y) * 0.5;
        const midSample = {
          kind: 'midpoint',
          spineIndex: s,
          sourceId: spine.sourceId,
          targetId: spine.targetId,
          jointA: seg === 0 ? jb : ja,
          jointB: seg === SPINE_SEGMENTS - 1 ? ja : jb,
          x: mx,
          y: my
        };
        proxySamples.push(midSample);
        this.spatialGrid.insertPoint(
          mx,
          my,
          TENDRIL_EXCLUSION_RADIUS,
          midSample
        );
      }
    }

    const minLineSep = TENDRIL_EXCLUSION_RADIUS * 2;
    for (let p = 0; p < proxySamples.length; p++) {
      const sample = proxySamples[p];
      const sx =
        sample.kind === 'joint'
          ? sample.jointA.x
          : (sample.jointA.x + sample.jointB.x) * 0.5;
      const sy =
        sample.kind === 'joint'
          ? sample.jointA.y
          : (sample.jointA.y + sample.jointB.y) * 0.5;

      const hits = this.spatialGrid.queryRadius(
        sx,
        sy,
        minLineSep + 18,
        this.queryScratch
      );
      for (let h = 0; h < hits.length; h++) {
        const other = hits[h];

        if (other.kind === 'node') {
          const node = other.node;
          if (node.id === sample.sourceId || node.id === sample.targetId) continue;
          const minNodeDist = other.radius + TENDRIL_EXCLUSION_RADIUS;
          let dx = sx - node.x;
          let dy = sy - node.y;
          let dist = Math.hypot(dx, dy);
          if (dist < minNodeDist) {
            if (dist < 0.01) {
              dx = 1;
              dy = 0;
              dist = 1;
            }
            const push = (minNodeDist - dist) * 0.34;
            const px = (dx / dist) * push;
            const py = (dy / dist) * push;
            sample.jointA.x += px;
            sample.jointA.y += py;
            if (sample.jointB) {
              sample.jointB.x += px * 0.5;
              sample.jointB.y += py * 0.5;
            }
          }
        } else if (other.spineIndex > sample.spineIndex) {
          const ox =
            other.kind === 'joint'
              ? other.jointA.x
              : (other.jointA.x + other.jointB.x) * 0.5;
          const oy =
            other.kind === 'joint'
              ? other.jointA.y
              : (other.jointA.y + other.jointB.y) * 0.5;
          let dx = sx - ox;
          let dy = sy - oy;
          let dist = Math.hypot(dx, dy);
          if (dist < minLineSep) {
            if (dist < 0.01) {
              dx = 0.7;
              dy = 0.7;
              dist = 1;
            }
            const push = (minLineSep - dist) * 0.22;
            const px = (dx / dist) * push;
            const py = (dy / dist) * push;

            sample.jointA.x += px;
            sample.jointA.y += py;
            if (sample.jointB) {
              sample.jointB.x += px * 0.5;
              sample.jointB.y += py * 0.5;
            }

            other.jointA.x -= px;
            other.jointA.y -= py;
            if (other.jointB) {
              other.jointB.x -= px * 0.5;
              other.jointB.y -= py * 0.5;
            }
          }
        }
      }
    }

    for (let s = 0; s < spines.length; s++) {
      const spine = spines[s];
      const joints = spine.joints;
      const totalChord = Math.hypot(
        joints[SPINE_SEGMENTS].x - joints[0].x,
        joints[SPINE_SEGMENTS].y - joints[0].y
      );
      const restSegLen = (totalChord * 1.06) / SPINE_SEGMENTS;

      for (let iter = 0; iter < 3; iter++) {
        for (let seg = 0; seg < SPINE_SEGMENTS; seg++) {
          const a = joints[seg];
          const b = joints[seg + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.max(0.001, Math.hypot(dx, dy));
          const diff = (dist - restSegLen) / dist;

          const pinA = seg === 0;
          const pinB = seg + 1 === SPINE_SEGMENTS;
          const wA = pinA ? 0 : pinB ? 0.75 : 0.42;
          const wB = pinB ? 0 : pinA ? 0.75 : 0.42;

          a.x += dx * diff * wA;
          a.y += dy * diff * wA;
          b.x -= dx * diff * wB;
          b.y -= dy * diff * wB;
        }

        for (let j = 1; j < SPINE_SEGMENTS; j++) {
          const prev = joints[j - 1];
          const curr = joints[j];
          const next = joints[j + 1];
          curr.x += ((prev.x + next.x) * 0.5 - curr.x) * 0.14;
          curr.y += ((prev.y + next.y) * 0.5 - curr.y) * 0.14;
        }
      }
    }
  }
}

export default SpatialPhysicsEngine;
