import * as StoreModule from './store.js';
import { SpatialPhysicsEngine } from './physics.js';
import { BioluminescentCanvasRenderer } from './renderer.js';
import {
  AI_PROVIDER_PRESETS,
  queryAiCoDesigner,
  testAiConnection
} from './ai-agent.js';
import {
  UPDATE_LOGS,
  CURRENT_VERSION,
  initLegalAndChangelog
} from './changelog.js';

const GraphStore = StoreModule.GraphStore || StoreModule.default;
const ARCHETYPES = StoreModule.ARCHETYPES ||
  StoreModule.NODE_ARCHETYPES || [
    'SYS',
    'MECH',
    'UI',
    'NARR',
    'AUDIO',
    'QA',
    'LAB',
    'DOC'
  ];
const STATUS_OPTIONS = StoreModule.STATUS_OPTIONS ||
  StoreModule.NODE_STATUSES || [
    'Core',
    'Active',
    'In Progress',
    'Planned',
    'Prototype',
    'Verified'
  ];

const VAULT_STORAGE_KEY = 'cxrpos_vault_v1';

const TRUNK_HEX_MAP = {
  NW: '#a855f7',
  NE: '#818cf8',
  W: '#f43f5e',
  SW: '#10b981',
  S: '#06b6d4',
  SE: '#f59e0b',
  SOMA: '#f59e0b'
};

// Exact 100-Node Constellation Blueprint:
// 1 Root + 6 Trunks + 18 Subsystems + 45 Modules + 30 Terminal Specs = 100 Nodes
const CONSTELLATION_100_BLUEPRINT = [
  {
    title: 'Core Systems Architecture',
    archetype: 'SYS',
    angle: (-3 * Math.PI) / 4, // NW Violet
    subsystems: [
      {
        title: 'ECS Memory Layout',
        archetype: 'SYS',
        modules: [
          { title: 'Archetype Chunk Allocator', leaves: ['16KB Page Alignment'] },
          { title: 'Sparse Component Bitsets', leaves: ['SIMD Mask Iteration'] },
          { title: 'Zero-Copy Double Buffer', leaves: ['Frame Swap Barrier'] }
        ]
      },
      {
        title: 'Deterministic Tick Pipeline',
        archetype: 'SYS',
        modules: [
          { title: 'Fixed 60Hz Accumulator', leaves: ['Spiral-of-Death Clamp'] },
          { title: 'Input Frame Ring Buffer', leaves: ['Rollback State Hash'] },
          { title: 'Lockstep Command Queue', leaves: ['CRC32 Desync Guard'] }
        ]
      },
      {
        title: 'State Serialization & Vault',
        archetype: 'DOC',
        modules: [
          { title: 'Schema Version Migrator', leaves: ['Legacy Spine Hydrator'] },
          { title: 'Delta Snapshot Compressor', leaves: ['LocalStorage Quota Guard'] },
          { title: 'Master Context Compiler', leaves: ['Token Budget Estimator'] }
        ]
      }
    ]
  },
  {
    title: 'Gameplay & Physics Engine',
    archetype: 'MECH',
    angle: -Math.PI / 4, // NE Indigo
    subsystems: [
      {
        title: 'Spatial Hash Broadphase',
        archetype: 'MECH',
        modules: [
          { title: '120px Uniform Grid', leaves: ['O(N) Neighbor Query'] },
          { title: 'Hard-Shell Circle Solver', leaves: ['46px Minimum Buffer'] },
          { title: '22px Tendril Hitboxes', leaves: ['Line-to-Line Repulsion'] }
        ]
      },
      {
        title: '5-Joint Verlet Spine Chain',
        archetype: 'MECH',
        modules: [
          { title: 'Harmonic Wave Impulse', leaves: ['Perpendicular Sine Phase'] },
          { title: 'Taut 0.42 Drag Tether', leaves: ['Manual-Only Pin Policy'] },
          { title: 'Catmull-Rom Spline Sampler', leaves: ['Tapered Width Profile'] }
        ]
      },
      {
        title: 'Kinematic Action Loop',
        archetype: 'MECH',
        modules: [
          { title: 'Coyote Time & Jump Buffer', leaves: ['Input Grace Frames'] },
          { title: 'Hitbox & Parry Frame Data', leaves: ['Hitstop Freeze Frames'] }
        ]
      }
    ]
  },
  {
    title: 'Worldbuilding & Narrative',
    archetype: 'NARR',
    angle: Math.PI, // W Rose
    subsystems: [
      {
        title: 'Bioluminescent Abyss Biomes',
        archetype: 'NARR',
        modules: [
          { title: 'Obsidian Trench Sector', leaves: ['Thermal Vent Currents'] },
          { title: 'Spore Filament Canopy', leaves: ['Synaptic Light Bloom'] },
          { title: 'Crystalline Memory Reef', leaves: ['Echo Resonance Nodes'] }
        ]
      },
      {
        title: 'Branching Dialogue Graph',
        archetype: 'NARR',
        modules: [
          { title: 'Faction Reputation Matrix', leaves: ['Memory Flag Evaluator'] },
          { title: 'Trivia Gate Encounters', leaves: ['Concept Mastery Check'] },
          { title: 'Procedural Lore Codex', leaves: ['WikiLink Cross-Index'] }
        ]
      },
      {
        title: 'Procedural 3D Hardware Lore',
        archetype: 'SYS',
        modules: [
          { title: 'Silicon Die Architecture', leaves: ['ALU Pipeline Visualizer'] },
          { title: 'Bus & Register Pathways', leaves: ['Clock Cycle Pulse'] }
        ]
      }
    ]
  },
  {
    title: 'Educator & Classroom Labs',
    archetype: 'LAB',
    angle: (3 * Math.PI) / 4, // SW Emerald
    subsystems: [
      {
        title: 'Playable Game Assignments',
        archetype: 'LAB',
        modules: [
          { title: 'Single-File HTML5 Template', leaves: ['Zero-Build Canvas Harness'] },
          { title: 'Python & C++ Lab Tracks', leaves: ['Deterministic Autograder'] },
          { title: 'In-Game Quiz & Vocab System', leaves: ['Term-Matching Gate'] }
        ]
      },
      {
        title: 'Google Apps Script Bridge',
        archetype: 'LAB',
        modules: [
          { title: 'Code.gs Web App Endpoint', leaves: ['Sheets Telemetry Logger'] },
          { title: 'Index.html Student Portal', leaves: ['Instant Rubric Feedback'] },
          { title: 'Classroom Roster Sync', leaves: ['Submission Timestamping'] }
        ]
      },
      {
        title: 'Rubrics & Starter Scaffolding',
        archetype: 'DOC',
        modules: [
          { title: 'TODO Checkpoint Templates', leaves: ['Unit Assertion Suite'] },
          { title: '100-Point Analytical Rubric', leaves: ['Criterion Weight Matrix'] }
        ]
      }
    ]
  },
  {
    title: 'Bioluminescent Optics & UI',
    archetype: 'UI',
    angle: Math.PI / 2, // S Cyan
    subsystems: [
      {
        title: 'True-Color Source-Over Renderer',
        archetype: 'UI',
        modules: [
          { title: 'Obsidian Backing Halos', leaves: ['Zero White-Out Compositing'] },
          { title: 'Dendritic Sub-Twig Seeder', leaves: ['Micro-Synapse Pinpoints'] },
          { title: 'Photon Packet Stream', leaves: ['Velocity Streak Elongation'] }
        ]
      },
      {
        title: 'Zero-Lag Inertial Camera',
        archetype: 'UI',
        modules: [
          { title: '1:1 Pointer Displacement', leaves: ['0.90 Exponential Glide'] },
          { title: 'Velocity Motion Blur Pass', leaves: ['3-Tap Directional Ghost'] }
        ]
      },
      {
        title: 'Monochrome Engineering HUD',
        archetype: 'UI',
        modules: [
          { title: 'Screen-Space Label Solver', leaves: ['Zero-Overlap Box Relaxation'] },
          { title: 'Markdown & WikiLink Studio', leaves: ['XSS-Safe Entity Escaper'] }
        ]
      }
    ]
  },
  {
    title: 'Security, Crypto & QA',
    archetype: 'QA',
    angle: Math.PI / 4, // SE Amber
    subsystems: [
      {
        title: 'Educational CTF & Crypto Labs',
        archetype: 'LAB',
        modules: [
          { title: 'Caesar, RSA & XOR Ciphers', leaves: ['Interactive Key Workbench'] },
          { title: 'Hex & Base64 Forensics', leaves: ['Binary Payload Inspector'] },
          { title: 'Packet & OSINT Verification', leaves: ['Header Audit Challenge'] }
        ]
      },
      {
        title: 'Zero-Telemetry BYOK Security',
        archetype: 'QA',
        modules: [
          { title: 'Client-Only LocalStorage Vault', leaves: ['Zero Remote Beacons'] },
          { title: 'Direct TLS Provider Bridge', leaves: ['Claude, Gemini & OpenAI'] }
        ]
      },
      {
        title: '60 FPS Release Verification',
        archetype: 'QA',
        modules: [
          { title: 'ES6 Module Signature Audit', leaves: ['Zero Console Error Gate'] },
          { title: 'Responsive Viewport Matrix', leaves: ['Desktop & Mobile HUD'] }
        ]
      }
    ]
  }
];

function buildInitialSpine(src, dst, linkId) {
  let h = 2166136261;
  const s = String(linkId || 'edge');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const seed = (h >>> 0) / 4294967295;
  const dx = dst.x - src.x;
  const dy = dst.y - src.y;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;
  const archAmp = Math.min(48, len * 0.16) * (seed > 0.5 ? 1 : -1);

  const joints = [];
  for (let j = 0; j <= 4; j++) {
    const t = j / 4;
    const offset = Math.sin(t * Math.PI) * archAmp;
    const jx = src.x + dx * t + nx * offset;
    const jy = src.y + dy * t + ny * offset;
    joints.push({ x: jx, y: jy, oldX: jx, oldY: jy });
  }
  return joints;
}

function buildConstellation100Data() {
  const nodes = [];
  const links = [];
  const nodeLookup = new Map();
  let seq = 1;
  const nextId = () => 'n_' + seq++;

  const addNode = (data) => {
    nodes.push(data);
    nodeLookup.set(data.id, data);
    return data;
  };

  const addLink = (sourceId, targetId, isPrimary = true) => {
    const src = nodeLookup.get(sourceId);
    const dst = nodeLookup.get(targetId);
    if (!src || !dst) return;
    const id = sourceId + '__' + targetId;
    links.push({
      id,
      source: sourceId,
      target: targetId,
      isPrimary,
      spine: buildInitialSpine(src, dst, id)
    });
  };

  const root = addNode({
    id: nextId(),
    title: 'Cxrpos Core',
    archetype: 'SYS',
    status: 'Core',
    engine: 'Custom / Web',
    tags: ['soma', 'v1.0.5', 'constellation-100'],
    depth: 0,
    parentId: null,
    x: 0,
    y: 0,
    pinned: false,
    content:
      '# Cxrpos Core (v1.0.5)\nCentral neural soma coordinating 6 bioluminescent trunks and 100 interconnected architecture, simulation, and classroom nodes.'
  });

  for (let t = 0; t < CONSTELLATION_100_BLUEPRINT.length; t++) {
    const trunk = CONSTELLATION_100_BLUEPRINT[t];
    const trunkNode = addNode({
      id: nextId(),
      title: trunk.title,
      archetype: trunk.archetype,
      status: 'Active',
      engine: 'Custom / Web',
      tags: ['trunk'],
      depth: 1,
      parentId: root.id,
      x: Math.round(Math.cos(trunk.angle) * 240),
      y: Math.round(Math.sin(trunk.angle) * 240),
      pinned: false,
      content: '## ' + trunk.title + '\nPrimary architectural trunk anchored to [[Cxrpos Core]].'
    });
    addLink(root.id, trunkNode.id, true);

    const subCount = trunk.subsystems.length;
    for (let s = 0; s < subCount; s++) {
      const sub = trunk.subsystems[s];
      const subAngle = trunk.angle + (s - (subCount - 1) * 0.5) * 0.34;
      const subNode = addNode({
        id: nextId(),
        title: sub.title,
        archetype: sub.archetype,
        status: 'Active',
        engine: 'Custom / Web',
        tags: ['subsystem'],
        depth: 2,
        parentId: trunkNode.id,
        x: Math.round(Math.cos(subAngle) * 460),
        y: Math.round(Math.sin(subAngle) * 460),
        pinned: false,
        content: '### ' + sub.title + '\nSubsystem of [[' + trunk.title + ']].'
      });
      addLink(trunkNode.id, subNode.id, true);

      const modCount = sub.modules.length;
      for (let m = 0; m < modCount; m++) {
        const mod = sub.modules[m];
        const modAngle = subAngle + (m - (modCount - 1) * 0.5) * 0.16;
        const modNode = addNode({
          id: nextId(),
          title: mod.title,
          archetype: sub.archetype,
          status: 'In Progress',
          engine: 'Custom / Web',
          tags: ['module'],
          depth: 3,
          parentId: subNode.id,
          x: Math.round(Math.cos(modAngle) * 680),
          y: Math.round(Math.sin(modAngle) * 680),
          pinned: false,
          content: '#### ' + mod.title + '\nModule inside [[' + sub.title + ']].'
        });
        addLink(subNode.id, modNode.id, true);

        const leaves = mod.leaves || [];
        for (let l = 0; l < leaves.length; l++) {
          const leafTitle = leaves[l];
          const leafAngle = modAngle + (l - (leaves.length - 1) * 0.5) * 0.08;
          const leafNode = addNode({
            id: nextId(),
            title: leafTitle,
            archetype: sub.archetype,
            status: 'Planned',
            engine: 'Custom / Web',
            tags: ['terminal'],
            depth: 4,
            parentId: modNode.id,
            x: Math.round(Math.cos(leafAngle) * 900),
            y: Math.round(Math.sin(leafAngle) * 900),
            pinned: false,
            content: 'Terminal specification for [[' + mod.title + ']].'
          });
          addLink(modNode.id, leafNode.id, true);
        }
      }
    }
  }

  return { nodes, links };
}

function getNodeTrunkHex(node, store) {
  if (!node || (node.depth || 0) === 0) return TRUNK_HEX_MAP.SOMA;
  const nodeMap = store?.nodeMap;
  let cursor = node;
  const visited = new Set([cursor.id]);
  while (cursor && cursor.parentId && nodeMap) {
    const parent = nodeMap.get(cursor.parentId);
    if (!parent || visited.has(parent.id) || (parent.depth || 0) === 0) break;
    visited.add(parent.id);
    cursor = parent;
  }
  const theta = Math.atan2(cursor.y || 0, cursor.x || 0);
  const sectors = [
    { key: 'NW', angle: (-3 * Math.PI) / 4 },
    { key: 'NE', angle: -Math.PI / 4 },
    { key: 'W', angle: Math.PI },
    { key: 'SW', angle: (3 * Math.PI) / 4 },
    { key: 'S', angle: Math.PI / 2 },
    { key: 'SE', angle: Math.PI / 4 }
  ];
  let bestKey = 'S';
  let minDiff = Infinity;
  for (let i = 0; i < sectors.length; i++) {
    let diff = Math.abs(theta - sectors[i].angle);
    if (diff > Math.PI) diff = Math.PI * 2 - diff;
    if (diff < minDiff) {
      minDiff = diff;
      bestKey = sectors[i].key;
    }
  }
  return TRUNK_HEX_MAP[bestKey];
}

function escapeHtml(raw) {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderSafeMarkdown(rawMd) {
  const codeBlocks = [];
  const withPlaceholders = String(rawMd || '').replace(
    /```([a-zA-Z0-9_-]*)\r?\n([\s\S]*?)```/g,
    (_, lang, code) => {
      const idx = codeBlocks.length;
      const safeLang = escapeHtml(lang || 'code');
      const safeCode = escapeHtml(code.replace(/\r?\n$/, ''));
      codeBlocks.push(
        '<pre data-lang="' + safeLang + '"><code>' + safeCode + '</code></pre>'
      );
      return '@@CXRPOS_CODEBLOCK_' + idx + '@@';
    }
  );

  const lines = withPlaceholders.split(/\r?\n/);
  const htmlOut = [];
  let inList = false;

  const formatInline = (text) => {
    let s = escapeHtml(text);
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    s = s.replace(/\[\[([^\[\]]+)\]\]/g, (_, target) => {
      const label = target.split('|')[0].trim();
      return (
        '<span class="wiki-chip" data-wiki-target="' +
        label +
        '">[[' +
        label +
        ']]</span>'
      );
    });
    return s;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const blockMatch = line.trim().match(/^@@CXRPOS_CODEBLOCK_(\d+)@@$/);
    if (blockMatch) {
      if (inList) {
        htmlOut.push('</ul>');
        inList = false;
      }
      htmlOut.push(codeBlocks[Number(blockMatch[1])] || '');
      continue;
    }

    if (/^###\s+/.test(line)) {
      if (inList) {
        htmlOut.push('</ul>');
        inList = false;
      }
      htmlOut.push('<h3>' + formatInline(line.replace(/^###\s+/, '')) + '</h3>');
    } else if (/^##\s+/.test(line)) {
      if (inList) {
        htmlOut.push('</ul>');
        inList = false;
      }
      htmlOut.push('<h2>' + formatInline(line.replace(/^##\s+/, '')) + '</h2>');
    } else if (/^#\s+/.test(line)) {
      if (inList) {
        htmlOut.push('</ul>');
        inList = false;
      }
      htmlOut.push('<h1>' + formatInline(line.replace(/^#\s+/, '')) + '</h1>');
    } else if (/^[-*]\s+/.test(line.trim())) {
      if (!inList) {
        htmlOut.push('<ul>');
        inList = true;
      }
      htmlOut.push('<li>' + formatInline(line.trim().replace(/^[-*]\s+/, '')) + '</li>');
    } else if (line.trim() === '') {
      if (inList) {
        htmlOut.push('</ul>');
        inList = false;
      }
    } else {
      if (inList) {
        htmlOut.push('</ul>');
        inList = false;
      }
      htmlOut.push('<p>' + formatInline(line) + '</p>');
    }
  }

  if (inList) htmlOut.push('</ul>');
  return htmlOut.join('\n');
}

class CxrposApp {
  constructor() {
    this.store = null;
    this.physics = null;
    this.renderer = null;
    this.canvas = document.getElementById('graphCanvas');

    this.selectedNodeId = null;
    this.editorMode = 'write';
    this.contextScope = 'full';
    this.aiChatHistory = [];
    this.isAiBusy = false;
    this.acSelectedIndex = 0;
    this.acMatches = [];
    this.legalApi = null;

    try {
      // 1. Bind ALL HUD buttons, Cmd/Ctrl + K search, modals, and drawers FIRST
      //    before starting the physics/render loop so the UI can never lock up.
      this.legalApi = initLegalAndChangelog();
      this.stampVersionBadge();
      this.bindHudEvents();
      this.bindStudioEvents();
      this.bindAiDrawerEvents();
      this.bindContextPackEvents();
      this.bindSettingsEvents();
      this.bindGlobalShortcuts();

      // 2. Initialize GraphStore & detect/migrate old or empty localStorage vaults
      //    (nodes.length < 10 or missing spine arrays -> 100-node constellation)
      this.store = this.initAndMigrateStore();

      // 3. Initialize 5-joint Verlet/Spring Physics & Source-Over Canvas Renderer
      this.physics = new SpatialPhysicsEngine(this.store);
      if (this.canvas) {
        this.renderer = new BioluminescentCanvasRenderer(
          this.canvas,
          this.store,
          this.physics,
          {
            onSelectNode: (nodeId) =>
              this.selectNode(nodeId, { openStudio: true, focus: false }),
            onNodeMoved: () => this.safeSaveStore()
          }
        );
      }

      // 4. Sync UI controls, select Soma root, fit overview, and start 60 FPS loop
      this.syncSettingsForm();
      this.syncLayoutButtons();
      this.updateTelemetryAndHistory();

      const rootNode =
        this.getNodeByTitleSafe('Cxrpos Core') || this.store.vault.nodes[0];
      if (rootNode) {
        this.selectNode(rootNode.id, { openStudio: false, focus: false });
      }

      if (this.renderer) {
        this.renderer.fitOverview();
        this.renderer.start();
      }
    } catch (err) {
      console.error('CXRPOS Boot Error:', err);
    }
  }

  stampVersionBadge() {
    const versionBadge = document.getElementById('versionBadge');
    if (versionBadge) versionBadge.textContent = CURRENT_VERSION;
    const headerPill = document.getElementById('headerVersionPill');
    if (headerPill) headerPill.textContent = CURRENT_VERSION;
  }

  safeSaveStore() {
    if (!this.store) return;
    try {
      this.store.vault.version = CURRENT_VERSION;
      this.store.vault.links = this.store.links;
      if (typeof this.store.saveToStorage === 'function') {
        this.store.saveToStorage();
      } else {
        localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(this.store.vault));
      }
    } catch (err) {
      console.warn('CXRPOS storage save warning:', err);
    }
  }

  getNodeByIdSafe(nodeId) {
    if (!this.store || !nodeId) return null;
    if (typeof this.store.getNodeById === 'function') {
      return this.store.getNodeById(nodeId);
    }
    if (this.store.nodeMap instanceof Map) {
      return this.store.nodeMap.get(nodeId) || null;
    }
    return (this.store.vault?.nodes || []).find((n) => n.id === nodeId) || null;
  }

  getNodeByTitleSafe(title) {
    if (!this.store || !title) return null;
    if (typeof this.store.getNodeByTitle === 'function') {
      return this.store.getNodeByTitle(title);
    }
    const key = String(title).trim().toLowerCase();
    if (this.store.titleMap instanceof Map && this.store.titleMap.has(key)) {
      return this.store.titleMap.get(key);
    }
    return (
      (this.store.vault?.nodes || []).find(
        (n) => String(n.title || '').trim().toLowerCase() === key
      ) || null
    );
  }

  applyConstellation100ToStore(store) {
    const seeded = buildConstellation100Data();
    store.vault.version = CURRENT_VERSION;
    store.vault.nodes = seeded.nodes;
    store.vault.links = seeded.links;
    store.links = seeded.links;
    if (!(store.nodeMap instanceof Map)) store.nodeMap = new Map();
    if (!(store.titleMap instanceof Map)) store.titleMap = new Map();
    store.nodeMap.clear();
    store.titleMap.clear();
    for (let i = 0; i < seeded.nodes.length; i++) {
      const n = seeded.nodes[i];
      store.nodeMap.set(n.id, n);
      store.titleMap.set(n.title.toLowerCase(), n);
    }
  }

  initAndMigrateStore() {
    let store = null;
    try {
      if (typeof GraphStore === 'function') {
        store = new GraphStore();
      }
    } catch (err) {
      console.warn('CXRPOS GraphStore recovery triggered:', err);
      try {
        localStorage.removeItem(VAULT_STORAGE_KEY);
      } catch {}
      if (typeof GraphStore === 'function') {
        store = new GraphStore();
      }
    }

    if (!store) {
      store = {
        vault: {
          version: CURRENT_VERSION,
          nodes: [],
          links: [],
          settings: {}
        },
        links: [],
        nodeMap: new Map(),
        titleMap: new Map()
      };
    }

    if (!store.vault || typeof store.vault !== 'object') {
      store.vault = { version: CURRENT_VERSION, nodes: [], links: [], settings: {} };
    }
    if (!store.vault.settings || typeof store.vault.settings !== 'object') {
      store.vault.settings = {};
    }

    store.vault.settings.ai = {
      provider: 'anthropic',
      model: 'claude-sonnet-4-20250514',
      apiKey: '',
      baseUrl: '[https://api.anthropic.com/v1/messages](https://api.anthropic.com/v1/messages)',
      temperature: 0.65,
      autoSpawn: true,
      ...(store.vault.settings.ai || {})
    };
    store.vault.settings.optics = {
      layoutMode: 'constellation',
      auraScale: 1.3,
      tendrilOpacity: 0.82,
      packetSpeed: 1.1,
      repulsionForce: 900,
      ...(store.vault.settings.optics || {})
    };

    const rawNodes = Array.isArray(store.vault.nodes) ? store.vault.nodes : [];
    const rawLinks = Array.isArray(store.links)
      ? store.links
      : Array.isArray(store.vault.links)
      ? store.vault.links
      : [];

    const hasEnoughNodes = rawNodes.length >= 10;
    const hasValidLinks = rawLinks.length >= 9;
    const hasSpineArrays =
      hasValidLinks &&
      rawLinks.every((l) => Array.isArray(l.spine) && l.spine.length >= 5);

    // Detect old/empty localStorage vaults (nodes.length < 10 or missing spine arrays)
    // and seamlessly migrate/re-seed the full 100-node constellation on startup.
    if (!hasEnoughNodes || !hasValidLinks || !hasSpineArrays) {
      this.applyConstellation100ToStore(store);
    } else {
      store.links = rawLinks;
      if (!(store.nodeMap instanceof Map)) store.nodeMap = new Map();
      if (!(store.titleMap instanceof Map)) store.titleMap = new Map();
      store.nodeMap.clear();
      store.titleMap.clear();

      for (let i = 0; i < rawNodes.length; i++) {
        const n = rawNodes[i];
        n.pinned = Boolean(n.pinned);
        if (typeof n.depth !== 'number') n.depth = i === 0 ? 0 : 1;
        if (!Number.isFinite(n.x)) n.x = 0;
        if (!Number.isFinite(n.y)) n.y = 0;
        if (!Array.isArray(n.tags)) n.tags = [];
        if (typeof n.content !== 'string') n.content = '';
        store.nodeMap.set(n.id, n);
        if (n.title) {
          store.titleMap.set(String(n.title).trim().toLowerCase(), n);
        }
      }
    }

    store.vault.version = CURRENT_VERSION;
    try {
      if (typeof store.saveToStorage === 'function') {
        store.saveToStorage();
      } else {
        localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(store.vault));
      }
    } catch {}

    return store;
  }

  showToast(message) {
    const toast = document.getElementById('toastBanner');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toast._appTimer);
    toast._appTimer = setTimeout(() => toast.classList.remove('show'), 2500);
  }

  updateTelemetryAndHistory() {
    const countNodesEl = document.getElementById('countNodes');
    const countLinksEl = document.getElementById('countLinks');
    const btnUndo = document.getElementById('btnUndo');
    const btnRedo = document.getElementById('btnRedo');

    const nodeTotal = this.store?.vault?.nodes?.length || 0;
    const linkTotal = this.store?.links?.length || 0;

    if (countNodesEl) countNodesEl.textContent = String(nodeTotal);
    if (countLinksEl) countLinksEl.textContent = String(linkTotal);
    if (btnUndo) {
      btnUndo.disabled =
        typeof this.store?.canUndo === 'function' ? !this.store.canUndo() : true;
    }
    if (btnRedo) {
      btnRedo.disabled =
        typeof this.store?.canRedo === 'function' ? !this.store.canRedo() : true;
    }
  }

  syncLayoutButtons() {
    const mode =
      this.physics?.layoutMode ||
      this.store?.vault?.settings?.optics?.layoutMode ||
      'constellation';
    document.querySelectorAll('#layoutModeGroup .seg-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.layout === mode);
    });
  }

  isStudioOpen() {
    return document.getElementById('studioDrawer')?.classList.contains('open') || false;
  }

  isAiOpen() {
    return document.getElementById('aiDrawer')?.classList.contains('open') || false;
  }

  selectNode(nodeId, { openStudio = true, focus = true } = {}) {
    const node = this.getNodeByIdSafe(nodeId);
    if (!node) return;

    this.selectedNodeId = node.id;
    if (this.renderer) {
      this.renderer.selectedNodeId = node.id;
    }

    const aiTargetEl = document.getElementById('aiTargetNodeName');
    if (aiTargetEl) aiTargetEl.textContent = node.title;

    if (openStudio) {
      document.getElementById('studioDrawer')?.classList.add('open');
    }

    this.populateStudioDrawer(node);

    if (focus && this.renderer) {
      this.renderer.focusNode(node, this.isStudioOpen(), this.isAiOpen());
    }
  }

  populateStudioDrawer(node) {
    if (!node) return;

    const dotEl = document.getElementById('studioNodeDot');
    const metaEl = document.getElementById('studioNodeMeta');
    const pinBtn = document.getElementById('btnTogglePinNode');
    const titleInput = document.getElementById('studioTitleInput');
    const engineSelect = document.getElementById('studioEngineSelect');
    const tagsInput = document.getElementById('studioTagsInput');
    const mdInput = document.getElementById('studioMarkdownInput');

    if (dotEl) dotEl.style.background = getNodeTrunkHex(node, this.store);
    if (metaEl) {
      metaEl.textContent =
        'DEPTH ' + (node.depth || 0) + ' · ' + (node.archetype || 'SYS');
    }

    if (pinBtn) {
      pinBtn.classList.toggle('active', Boolean(node.pinned));
      pinBtn.textContent = node.pinned ? 'Pinned' : 'Pin';
    }

    if (titleInput && document.activeElement !== titleInput) {
      titleInput.value = node.title;
    }

    const archContainer = document.getElementById('studioArchetypePills');
    if (archContainer) {
      archContainer.innerHTML = ARCHETYPES.map(
        (arch) =>
          '<button type="button" class="arch-tag-btn' +
          (node.archetype === arch ? ' active' : '') +
          '" data-arch="' +
          arch +
          '">' +
          arch +
          '</button>'
      ).join('');
    }

    const statusContainer = document.getElementById('studioStatusPills');
    if (statusContainer) {
      statusContainer.innerHTML = STATUS_OPTIONS.map(
        (st) =>
          '<button type="button" class="status-tag-btn' +
          (node.status === st ? ' active' : '') +
          '" data-status="' +
          escapeHtml(st) +
          '">' +
          escapeHtml(st) +
          '</button>'
      ).join('');
    }

    if (engineSelect) engineSelect.value = node.engine || '';
    if (tagsInput && document.activeElement !== tagsInput) {
      tagsInput.value = Array.isArray(node.tags) ? node.tags.join(', ') : '';
    }

    if (mdInput && document.activeElement !== mdInput) {
      mdInput.value = node.content || '';
    }

    this.refreshMarkdownPreview(node.content || '');
    this.refreshSynapseChips(node.id);
  }

  refreshMarkdownPreview(markdownText) {
    const previewEl = document.getElementById('studioMarkdownPreview');
    if (!previewEl) return;
    previewEl.innerHTML = renderSafeMarkdown(markdownText);
  }

  getNeighborsSafe(nodeId) {
    if (this.store && typeof this.store.getNeighbors === 'function') {
      return this.store.getNeighbors(nodeId);
    }
    const outgoing = [];
    const incoming = [];
    const links = this.store?.links || [];
    for (let i = 0; i < links.length; i++) {
      const l = links[i];
      if (l.source === nodeId) {
        const dst = this.getNodeByIdSafe(l.target);
        if (dst) outgoing.push(dst);
      } else if (l.target === nodeId) {
        const src = this.getNodeByIdSafe(l.source);
        if (src) incoming.push(src);
      }
    }
    return { outgoing, incoming, all: [...outgoing, ...incoming] };
  }

  refreshSynapseChips(nodeId) {
    const { outgoing, incoming } = this.getNeighborsSafe(nodeId);
    const outCountEl = document.getElementById('outgoingLinkCount');
    const inCountEl = document.getElementById('incomingLinkCount');
    const outChipsEl = document.getElementById('outgoingLinkChips');
    const inChipsEl = document.getElementById('incomingLinkChips');

    if (outCountEl) outCountEl.textContent = String(outgoing.length);
    if (inCountEl) inCountEl.textContent = String(incoming.length);

    const renderPillList = (list) => {
      if (!list || list.length === 0) {
        return '<span class="muted-caption">None</span>';
      }
      return list
        .map(
          (item) =>
            '<button type="button" class="synapse-pill" data-jump-id="' +
            escapeHtml(item.id) +
            '">' +
            escapeHtml(item.title) +
            '</button>'
        )
        .join('');
    };

    if (outChipsEl) outChipsEl.innerHTML = renderPillList(outgoing);
    if (inChipsEl) inChipsEl.innerHTML = renderPillList(incoming);
  }

  setStudioEditorMode(mode) {
    this.editorMode = mode;
    const container = document.getElementById('studioEditorContainer');
    const mdInput = document.getElementById('studioMarkdownInput');
    const mdPreview = document.getElementById('studioMarkdownPreview');

    document.querySelectorAll('#studioEditorModeBar .seg-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });

    if (!container || !mdInput || !mdPreview) return;

    container.classList.toggle('split', mode === 'split');
    if (mode === 'write') {
      mdInput.style.display = 'block';
      mdPreview.style.display = 'none';
    } else if (mode === 'preview') {
      mdInput.style.display = 'none';
      mdPreview.style.display = 'block';
      this.refreshMarkdownPreview(mdInput.value);
    } else {
      mdInput.style.display = 'block';
      mdPreview.style.display = 'block';
      this.refreshMarkdownPreview(mdInput.value);
    }
  }

  bindHudEvents() {
    const searchInput = document.getElementById('quickSearchInput');
    const searchDropdown = document.getElementById('quickSearchDropdown');

    const renderSearchResults = (query) => {
      if (!searchDropdown || !this.store) return;
      const q = String(query || '').trim().toLowerCase();
      if (!q) {
        searchDropdown.classList.remove('open');
        searchDropdown.innerHTML = '';
        return;
      }

      const nodes = this.store.vault?.nodes || [];
      const matches = nodes
        .filter(
          (n) =>
            n.title.toLowerCase().includes(q) ||
            (n.archetype || '').toLowerCase().includes(q) ||
            (n.tags || []).some((t) => t.toLowerCase().includes(q)) ||
            (n.content || '').toLowerCase().includes(q)
        )
        .slice(0, 10);

      const itemsHtml = matches.map(
        (m) =>
          '<div class="search-item" data-node-id="' +
          escapeHtml(m.id) +
          '">' +
          '<span>' +
          escapeHtml(m.title) +
          '</span>' +
          '<span class="mono-dim">' +
          escapeHtml(m.archetype) +
          '</span>' +
          '</div>'
      );

      if (!this.getNodeByTitleSafe(query.trim())) {
        itemsHtml.push(
          '<div class="search-item" data-spawn-title="' +
            escapeHtml(query.trim()) +
            '">' +
            '<span>+ Spawn System: <strong>' +
            escapeHtml(query.trim()) +
            '</strong></span>' +
            '<span class="mono-dim">NEW</span>' +
            '</div>'
        );
      }

      searchDropdown.innerHTML = itemsHtml.join('');
      searchDropdown.classList.add('open');
    };

    searchInput?.addEventListener('input', (e) => renderSearchResults(e.target.value));
    searchInput?.addEventListener('focus', (e) => renderSearchResults(e.target.value));

    searchInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        searchDropdown?.classList.remove('open');
        searchInput.blur();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const firstItem = searchDropdown?.querySelector('.search-item');
        if (firstItem) firstItem.click();
      }
    });

    searchDropdown?.addEventListener('click', (e) => {
      const item = e.target.closest('.search-item');
      if (!item) return;
      if (item.dataset.nodeId) {
        this.renderer?.burstNodePulses(item.dataset.nodeId);
        this.selectNode(item.dataset.nodeId, { openStudio: true, focus: true });
      } else if (item.dataset.spawnTitle) {
        this.spawnConnectedNode(item.dataset.spawnTitle);
      }
      if (searchInput) searchInput.value = '';
      searchDropdown.classList.remove('open');
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-box')) {
        searchDropdown?.classList.remove('open');
      }
    });

    document.querySelectorAll('#layoutModeGroup .seg-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.physics) {
          this.physics.setLayoutMode(btn.dataset.layout);
        }
        this.safeSaveStore();
        this.syncLayoutButtons();
        this.renderer?.fitOverview();
      });
    });

    document.getElementById('btnFitGraph')?.addEventListener('click', () => {
      this.renderer?.fitOverview();
    });

    document.getElementById('btnUndo')?.addEventListener('click', () => {
      if (this.store && typeof this.store.undo === 'function' && this.store.undo()) {
        this.physics?.syncSpineChains();
        this.updateTelemetryAndHistory();
        if (this.selectedNodeId) {
          const current =
            this.getNodeByIdSafe(this.selectedNodeId) || this.store.vault.nodes[0];
          if (current) {
            this.selectNode(current.id, {
              openStudio: this.isStudioOpen(),
              focus: false
            });
          }
        }
        this.showToast('Undo applied');
      }
    });

    document.getElementById('btnRedo')?.addEventListener('click', () => {
      if (this.store && typeof this.store.redo === 'function' && this.store.redo()) {
        this.physics?.syncSpineChains();
        this.updateTelemetryAndHistory();
        if (this.selectedNodeId) {
          const current =
            this.getNodeByIdSafe(this.selectedNodeId) || this.store.vault.nodes[0];
          if (current) {
            this.selectNode(current.id, {
              openStudio: this.isStudioOpen(),
              focus: false
            });
          }
        }
        this.showToast('Redo applied');
      }
    });

    document.getElementById('btnSpawnNode')?.addEventListener('click', () => {
      const num = (this.store?.vault?.nodes?.length || 0) + 1;
      this.spawnConnectedNode('System Module ' + num);
    });
  }

  spawnConnectedNode(title, overrides = {}) {
    if (!this.store) return null;
    if (typeof this.store.pushHistory === 'function') {
      this.store.pushHistory();
    }
    const parent =
      (overrides.parentId && this.getNodeByIdSafe(overrides.parentId)) ||
      (this.selectedNodeId && this.getNodeByIdSafe(this.selectedNodeId)) ||
      this.store.vault.nodes[0];

    let created = null;
    if (typeof this.store.createNode === 'function') {
      created = this.store.createNode({
        title,
        parentId: parent ? parent.id : null,
        archetype: overrides.archetype || (parent && parent.depth > 0 ? parent.archetype : 'SYS'),
        status: overrides.status || 'Planned',
        engine: overrides.engine || (parent ? parent.engine : ''),
        content: overrides.content || ''
      });
      if (parent && typeof this.store.linkNodes === 'function') {
        this.store.linkNodes(parent.id, created.id);
      }
    } else {
      const id = 'n_' + Date.now() + '_' + Math.floor(Math.random() * 999);
      const depth = parent ? (parent.depth || 0) + 1 : 1;
      const angle = Math.random() * Math.PI * 2;
      const radius = 240 + (depth - 1) * 220;
      created = {
        id,
        title,
        parentId: parent ? parent.id : null,
        archetype: overrides.archetype || (parent && parent.depth > 0 ? parent.archetype : 'SYS'),
        status: overrides.status || 'Planned',
        engine: overrides.engine || (parent ? parent.engine : ''),
        depth,
        x: Math.round(Math.cos(angle) * radius),
        y: Math.round(Math.sin(angle) * radius),
        pinned: false,
        tags: [],
        content: overrides.content || ''
      };
      this.store.vault.nodes.push(created);
      this.store.nodeMap.set(created.id, created);
      this.store.titleMap.set(created.title.toLowerCase(), created);
      if (parent) {
        const linkId = parent.id + '__' + created.id;
        this.store.links.push({
          id: linkId,
          source: parent.id,
          target: created.id,
          isPrimary: true,
          spine: buildInitialSpine(parent, created, linkId)
        });
      }
    }

    if (created) {
      created.pinned = false;
      this.physics?.syncSpineChains();
      this.safeSaveStore();
      this.updateTelemetryAndHistory();
      this.renderer?.burstNodePulses(created.id);
      if (!overrides.silent) {
        this.selectNode(created.id, { openStudio: true, focus: true });
        this.showToast('Spawned [[' + created.title + ']]');
      }
    }
    return created;
  }

  applyAiActionsSafe(actions, activeNodeId) {
    const summary = { created: [], updated: [], linked: [] };
    if (!this.store || !Array.isArray(actions)) return summary;

    for (let i = 0; i < actions.length; i++) {
      const act = actions[i];
      if (!act || typeof act !== 'object') continue;
      const kind = String(act.type || act.action || 'create_node').toLowerCase();

      if (kind === 'create_node' || kind === 'create') {
        const title = String(act.title || '').trim();
        if (!title) continue;
        const existing = this.getNodeByTitleSafe(title);
        if (existing) {
          if (act.content) {
            existing.content = act.content;
            summary.updated.push(existing);
          }
          continue;
        }
        const created = this.spawnConnectedNode(title, {
          parentId: activeNodeId,
          archetype: act.archetype,
          status: act.status,
          engine: act.engine,
          content: act.content || '',
          silent: true
        });
        if (created) {
          summary.created.push(created);
          summary.linked.push(created.id);
        }
      } else if (kind === 'update_node' || kind === 'update') {
        const target =
          (act.nodeId && this.getNodeByIdSafe(act.nodeId)) ||
          (act.title && this.getNodeByTitleSafe(act.title)) ||
          (activeNodeId && this.getNodeByIdSafe(activeNodeId));
        if (target) {
          if (typeof act.content === 'string') target.content = act.content;
          if (typeof act.status === 'string') target.status = act.status;
          summary.updated.push(target);
        }
      }
    }

    this.physics?.syncSpineChains();
    this.safeSaveStore();
    return summary;
  }

  bindStudioEvents() {
    document.getElementById('btnCloseStudioDrawer')?.addEventListener('click', () => {
      document.getElementById('studioDrawer')?.classList.remove('open');
    });

    document.getElementById('btnTogglePinNode')?.addEventListener('click', () => {
      if (!this.selectedNodeId || !this.store) return;
      let isPinned = false;
      if (typeof this.store.togglePinNode === 'function') {
        isPinned = this.store.togglePinNode(this.selectedNodeId);
      } else {
        const n = this.getNodeByIdSafe(this.selectedNodeId);
        if (n) {
          n.pinned = !n.pinned;
          isPinned = n.pinned;
          this.safeSaveStore();
        }
      }
      const node = this.getNodeByIdSafe(this.selectedNodeId);
      if (node) this.populateStudioDrawer(node);
      this.updateTelemetryAndHistory();
      this.showToast(isPinned ? 'Node pinned manually' : 'Node unpinned');
    });

    document.getElementById('btnDeleteNode')?.addEventListener('click', () => {
      if (!this.selectedNodeId || !this.store) return;
      if ((this.store.vault?.nodes?.length || 0) <= 1) {
        this.showToast('Cannot delete the final Soma root node');
        return;
      }
      const victim = this.getNodeByIdSafe(this.selectedNodeId);
      const nextId = victim?.parentId || this.store.vault.nodes[0]?.id;
      if (
        typeof this.store.deleteNode === 'function' &&
        this.store.deleteNode(this.selectedNodeId)
      ) {
        this.physics?.syncSpineChains();
        this.safeSaveStore();
        this.updateTelemetryAndHistory();
        const fallback =
          this.getNodeByIdSafe(nextId) || this.store.vault.nodes[0];
        if (fallback) {
          this.selectNode(fallback.id, { openStudio: true, focus: true });
        }
        this.showToast('Deleted node');
      }
    });

    const titleInput = document.getElementById('studioTitleInput');
    titleInput?.addEventListener('change', (e) => {
      if (!this.selectedNodeId || !this.store) return;
      const updated = this.store.updateNode?.(
        this.selectedNodeId,
        { title: e.target.value },
        { recordHistory: true, autoCreateWikiLinks: false }
      );
      if (updated) {
        this.populateStudioDrawer(updated);
        this.updateTelemetryAndHistory();
      }
    });

    document.getElementById('studioArchetypePills')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.arch-tag-btn');
      if (!btn || !this.selectedNodeId || !this.store) return;
      const updated = this.store.updateNode?.(
        this.selectedNodeId,
        { archetype: btn.dataset.arch },
        { recordHistory: true, autoCreateWikiLinks: false }
      );
      if (updated) {
        this.populateStudioDrawer(updated);
        this.updateTelemetryAndHistory();
      }
    });

    document.getElementById('studioStatusPills')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.status-tag-btn');
      if (!btn || !this.selectedNodeId || !this.store) return;
      const updated = this.store.updateNode?.(
        this.selectedNodeId,
        { status: btn.dataset.status },
        { recordHistory: true, autoCreateWikiLinks: false }
      );
      if (updated) {
        this.populateStudioDrawer(updated);
        this.updateTelemetryAndHistory();
      }
    });

    document.getElementById('studioEngineSelect')?.addEventListener('change', (e) => {
      if (!this.selectedNodeId || !this.store) return;
      this.store.updateNode?.(
        this.selectedNodeId,
        { engine: e.target.value },
        { recordHistory: true, autoCreateWikiLinks: false }
      );
      this.updateTelemetryAndHistory();
    });

    document.getElementById('studioTagsInput')?.addEventListener('change', (e) => {
      if (!this.selectedNodeId || !this.store) return;
      const tags = e.target.value
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      this.store.updateNode?.(
        this.selectedNodeId,
        { tags },
        { recordHistory: true, autoCreateWikiLinks: false }
      );
      this.updateTelemetryAndHistory();
    });

    document.querySelectorAll('#studioEditorModeBar .seg-tab').forEach((btn) => {
      btn.addEventListener('click', () => this.setStudioEditorMode(btn.dataset.mode));
    });

    const mdInput = document.getElementById('studioMarkdownInput');
    const acMenu = document.getElementById('wikiAutocompleteMenu');

    const closeWikiAutocomplete = () => {
      acMenu?.classList.remove('open');
      this.acMatches = [];
      this.acSelectedIndex = 0;
    };

    const insertWikiCompletion = (targetTitle) => {
      if (!mdInput) return;
      const pos = mdInput.selectionStart || 0;
      const before = mdInput.value.slice(0, pos);
      const after = mdInput.value.slice(pos);
      const openIdx = before.lastIndexOf('[[');
      if (openIdx === -1) return;

      const suffix = after.startsWith(']]') ? after.slice(2) : after;
      const nextValue = before.slice(0, openIdx) + '[[' + targetTitle + ']]' + suffix;
      mdInput.value = nextValue;
      const newCursor = openIdx + targetTitle.length + 4;
      mdInput.setSelectionRange(newCursor, newCursor);
      closeWikiAutocomplete();

      if (this.selectedNodeId && this.store) {
        const updated = this.store.updateNode?.(
          this.selectedNodeId,
          { content: nextValue },
          { recordHistory: true, autoCreateWikiLinks: true }
        );
        if (updated) {
          this.physics?.syncSpineChains();
          this.refreshMarkdownPreview(nextValue);
          this.refreshSynapseChips(updated.id);
          this.updateTelemetryAndHistory();
        }
      }
    };

    mdInput?.addEventListener('input', () => {
      if (!this.selectedNodeId || !this.store) return;
      const val = mdInput.value;

      this.store.updateNode?.(
        this.selectedNodeId,
        { content: val },
        { recordHistory: false, autoCreateWikiLinks: false }
      );
      this.refreshMarkdownPreview(val);
      this.refreshSynapseChips(this.selectedNodeId);
      this.physics?.syncSpineChains();
      this.updateTelemetryAndHistory();

      const pos = mdInput.selectionStart || 0;
      const before = val.slice(0, pos);
      const match = before.match(/\[\[([^\[\]\r\n]*)$/);
      if (match && acMenu) {
        const query = match[1].toLowerCase();
        this.acMatches = (this.store.vault?.nodes || [])
          .filter(
            (n) =>
              n.id !== this.selectedNodeId && n.title.toLowerCase().includes(query)
          )
          .slice(0, 8);
        this.acSelectedIndex = 0;

        if (this.acMatches.length > 0) {
          acMenu.innerHTML = this.acMatches
            .map(
              (m, idx) =>
                '<div class="ac-option' +
                (idx === 0 ? ' selected' : '') +
                '" data-ac-title="' +
                escapeHtml(m.title) +
                '">' +
                '<span>' +
                escapeHtml(m.title) +
                '</span>' +
                '<span class="mono-dim">' +
                escapeHtml(m.archetype) +
                '</span>' +
                '</div>'
            )
            .join('');
          acMenu.classList.add('open');
        } else {
          closeWikiAutocomplete();
        }
      } else {
        closeWikiAutocomplete();
      }
    });

    mdInput?.addEventListener('keydown', (e) => {
      if (
        !acMenu ||
        !acMenu.classList.contains('open') ||
        this.acMatches.length === 0
      ) {
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.acSelectedIndex = (this.acSelectedIndex + 1) % this.acMatches.length;
        acMenu.querySelectorAll('.ac-option').forEach((el, idx) => {
          el.classList.toggle('selected', idx === this.acSelectedIndex);
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.acSelectedIndex =
          (this.acSelectedIndex - 1 + this.acMatches.length) %
          this.acMatches.length;
        acMenu.querySelectorAll('.ac-option').forEach((el, idx) => {
          el.classList.toggle('selected', idx === this.acSelectedIndex);
        });
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        const chosen = this.acMatches[this.acSelectedIndex];
        if (chosen) insertWikiCompletion(chosen.title);
      } else if (e.key === 'Escape') {
        closeWikiAutocomplete();
      }
    });

    mdInput?.addEventListener('blur', () => {
      setTimeout(closeWikiAutocomplete, 140);
      if (!this.selectedNodeId || !this.store) return;
      const beforeCount = this.store.vault?.nodes?.length || 0;
      const updated = this.store.updateNode?.(
        this.selectedNodeId,
        { content: mdInput.value },
        { recordHistory: true, autoCreateWikiLinks: true }
      );
      if (updated) {
        this.physics?.syncSpineChains();
        this.refreshSynapseChips(updated.id);
        this.updateTelemetryAndHistory();
        const spawnedCount =
          (this.store.vault?.nodes?.length || 0) - beforeCount;
        if (spawnedCount > 0) {
          this.showToast('Auto-spawned ' + spawnedCount + ' linked node(s)');
        }
      }
    });

    acMenu?.addEventListener('mousedown', (e) => {
      const opt = e.target.closest('.ac-option');
      if (opt && opt.dataset.acTitle) {
        e.preventDefault();
        insertWikiCompletion(opt.dataset.acTitle);
      }
    });

    document
      .getElementById('studioMarkdownPreview')
      ?.addEventListener('click', (e) => {
        const chip = e.target.closest('.wiki-chip');
        if (!chip || !this.store) return;
        const targetTitle = chip.dataset.wikiTarget;
        let targetNode = this.getNodeByTitleSafe(targetTitle);
        if (!targetNode && targetTitle) {
          targetNode = this.spawnConnectedNode(targetTitle, {
            parentId: this.selectedNodeId,
            silent: true
          });
        }
        if (targetNode) {
          this.renderer?.burstNodePulses(targetNode.id);
          this.selectNode(targetNode.id, { openStudio: true, focus: true });
        }
      });

    const handleSynapseJump = (e) => {
      const pill = e.target.closest('.synapse-pill');
      if (!pill || !pill.dataset.jumpId) return;
      this.renderer?.burstNodePulses(pill.dataset.jumpId);
      this.selectNode(pill.dataset.jumpId, { openStudio: true, focus: true });
    };

    document
      .getElementById('outgoingLinkChips')
      ?.addEventListener('click', handleSynapseJump);
    document
      .getElementById('incomingLinkChips')
      ?.addEventListener('click', handleSynapseJump);
  }

  bindAiDrawerEvents() {
    const aiDrawer = document.getElementById('aiDrawer');
    const promptInput = document.getElementById('aiUserPrompt');
    const chatStream = document.getElementById('aiChatStream');
    const telemetryDot = document.getElementById('telemetryDot');
    const telemetryStatus = document.getElementById('telemetryStatus');

    document.getElementById('btnToggleAiDrawer')?.addEventListener('click', () => {
      aiDrawer?.classList.toggle('open');
    });

    document.getElementById('btnCloseAiDrawer')?.addEventListener('click', () => {
      aiDrawer?.classList.remove('open');
    });

    document.getElementById('btnClearAiChat')?.addEventListener('click', () => {
      this.aiChatHistory = [];
      if (chatStream) {
        chatStream.innerHTML =
          '<div class="chat-msg assistant"><strong>CXRPOS Co-Designer v1.0.5</strong> memory cleared. Select any node on the constellation and choose one of the 6 specialized generators above or send a custom prompt.</div>';
      }
    });

    const appendChatBubble = (role, htmlContent) => {
      if (!chatStream) return;
      const div = document.createElement('div');
      div.className = 'chat-msg ' + role;
      div.innerHTML = htmlContent;
      chatStream.appendChild(div);
      chatStream.scrollTop = chatStream.scrollHeight;
    };

    const runAiPrompt = async (rawPrompt, generatorType = '') => {
      const prompt = String(rawPrompt || '').trim();
      if (!prompt || this.isAiBusy) return;

      this.isAiBusy = true;
      if (promptInput) promptInput.value = '';
      appendChatBubble('user', escapeHtml(prompt));

      if (telemetryDot) telemetryDot.classList.add('ai');
      if (telemetryStatus) {
        telemetryStatus.textContent = 'AI SYNTHESIZING • CLIENT TLS';
      }

      const activeNode =
        (this.selectedNodeId && this.getNodeByIdSafe(this.selectedNodeId)) ||
        this.store?.vault?.nodes?.[0] ||
        null;
      const neighbors = activeNode
        ? this.getNeighborsSafe(activeNode.id).all
        : [];

      try {
        const rawResult = await queryAiCoDesigner({
          prompt,
          activeNode,
          neighborNodes: neighbors,
          history: this.aiChatHistory,
          aiConfig: this.store?.vault?.settings?.ai || {},
          generatorType
        });

        const result =
          typeof rawResult === 'string'
            ? { reply: rawResult, actions: [] }
            : rawResult || { reply: '', actions: [] };

        this.aiChatHistory.push({ role: 'user', content: prompt });
        this.aiChatHistory.push({ role: 'assistant', content: result.reply });

        let bannerHtml = '';
        if (
          this.store &&
          Array.isArray(result.actions) &&
          result.actions.length > 0 &&
          this.store.vault?.settings?.ai?.autoSpawn
        ) {
          const applied = this.applyAiActionsSafe(
            result.actions,
            activeNode ? activeNode.id : null
          );
          this.updateTelemetryAndHistory();

          if (applied.created.length > 0) {
            const newest = applied.created[applied.created.length - 1];
            this.renderer?.burstNodePulses(newest.id);
            this.selectNode(newest.id, { openStudio: true, focus: true });
          } else if (activeNode) {
            this.populateStudioDrawer(activeNode);
          }

          const totalOps =
            applied.created.length +
            applied.updated.length +
            applied.linked.length;
          if (totalOps > 0) {
            bannerHtml =
              '<div class="mutation-banner">' +
              '<span>Graph Mutated: +' +
              applied.created.length +
              ' nodes · ' +
              applied.updated.length +
              ' updated · ' +
              applied.linked.length +
              ' links</span>' +
              '</div>';
          }
        }

        appendChatBubble(
          'assistant',
          renderSafeMarkdown(result.reply) + bannerHtml
        );
      } catch (err) {
        appendChatBubble(
          'assistant',
          '<strong>Connection Notice:</strong> ' +
            escapeHtml(err?.message || 'Request failed.')
        );
      } finally {
        this.isAiBusy = false;
        if (telemetryDot) telemetryDot.classList.remove('ai');
        if (telemetryStatus) {
          telemetryStatus.textContent = 'LOCAL-FIRST • ZERO-TELEMETRY';
        }
      }
    };

    document.getElementById('btnSendAiPrompt')?.addEventListener('click', () => {
      runAiPrompt(promptInput?.value || '', '');
    });

    promptInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        runAiPrompt(promptInput.value, '');
      }
    });

    document.getElementById('aiPresetGrid')?.addEventListener('click', (e) => {
      const chip = e.target.closest('.preset-chip');
      if (!chip || !chip.dataset.prompt) return;
      runAiPrompt(chip.dataset.prompt, chip.dataset.generator || '');
    });
  }

  bindContextPackEvents() {
    const modal = document.getElementById('contextPackModal');
    const textarea = document.getElementById('contextPackTextarea');
    const tokenBadge = document.getElementById('contextTokenBadge');

    const refreshContextPack = () => {
      if (!this.store) return;
      let compiled;
      if (typeof this.store.compileMasterContext === 'function') {
        compiled = this.store.compileMasterContext({
          scope: this.contextScope,
          focusNodeId: this.selectedNodeId
        });
      } else {
        const nodes = this.store.vault?.nodes || [];
        const md = nodes
          .map(
            (n) =>
              '## ' +
              n.title +
              ' [' +
              (n.archetype || 'SYS') +
              ']\n' +
              (n.content || '')
          )
          .join('\n\n');
        compiled = {
          markdown: md,
          estimatedTokens: Math.ceil(md.length / 4),
          nodeCount: nodes.length
        };
      }
      if (textarea) textarea.value = compiled.markdown;
      if (tokenBadge) {
        tokenBadge.textContent =
          '~' +
          compiled.estimatedTokens.toLocaleString() +
          ' tokens (' +
          compiled.nodeCount +
          ' nodes)';
      }
    };

    document
      .getElementById('btnOpenContextPack')
      ?.addEventListener('click', () => {
        refreshContextPack();
        modal?.classList.add('open');
      });

    document
      .getElementById('btnCloseContextPack')
      ?.addEventListener('click', () => {
        modal?.classList.remove('open');
      });

    modal?.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });

    document.querySelectorAll('#contextScopeBar .seg-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.contextScope = btn.dataset.scope;
        document.querySelectorAll('#contextScopeBar .seg-tab').forEach((b) => {
          b.classList.toggle('active', b.dataset.scope === this.contextScope);
        });
        refreshContextPack();
      });
    });

    document
      .getElementById('btnCopyContextPack')
      ?.addEventListener('click', () => {
        if (!textarea) return;
        navigator.clipboard.writeText(textarea.value).then(() => {
          this.showToast('Copied MASTER_CONTEXT.md to clipboard');
        });
      });

    document
      .getElementById('btnDownloadContextPack')
      ?.addEventListener('click', () => {
        if (!textarea) return;
        const blob = new Blob([textarea.value], {
          type: 'text/markdown;charset=utf-8'
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'MASTER_CONTEXT.md';
        a.click();
        URL.revokeObjectURL(url);
        this.showToast('Downloaded MASTER_CONTEXT.md');
      });
  }

  syncSettingsForm() {
    if (!this.store?.vault?.settings) return;
    const providerSel = document.getElementById('setAiProvider');
    const modelInput = document.getElementById('setAiModel');
    const keyInput = document.getElementById('setAiKey');
    const endpointInput = document.getElementById('setAiEndpoint');
    const tempInput = document.getElementById('setAiTemp');
    const lblTemp = document.getElementById('lblAiTemp');
    const autoSpawnCheck = document.getElementById('setAiAutoSpawn');

    const auraInput = document.getElementById('setOpticAura');
    const lblAura = document.getElementById('lblOpticAura');
    const tendrilInput = document.getElementById('setOpticTendril');
    const lblTendril = document.getElementById('lblOpticTendril');
    const packetInput = document.getElementById('setOpticPacket');
    const lblPacket = document.getElementById('lblOpticPacket');
    const repulseInput = document.getElementById('setOpticRepulsion');
    const lblRepulse = document.getElementById('lblOpticRepulsion');

    const { ai, optics } = this.store.vault.settings;
    if (providerSel) providerSel.value = ai.provider || 'anthropic';
    if (modelInput) modelInput.value = ai.model || '';
    if (keyInput) keyInput.value = ai.apiKey || '';
    if (endpointInput) endpointInput.value = ai.baseUrl || '';
    if (tempInput) tempInput.value = String(ai.temperature ?? 0.65);
    if (lblTemp) lblTemp.textContent = Number(ai.temperature ?? 0.65).toFixed(2);
    if (autoSpawnCheck) autoSpawnCheck.checked = Boolean(ai.autoSpawn);

    if (auraInput) auraInput.value = String(optics.auraScale ?? 1.3);
    if (lblAura) lblAura.textContent = Number(optics.auraScale ?? 1.3).toFixed(2);
    if (tendrilInput) tendrilInput.value = String(optics.tendrilOpacity ?? 0.82);
    if (lblTendril) {
      lblTendril.textContent = Number(optics.tendrilOpacity ?? 0.82).toFixed(2);
    }
    if (packetInput) packetInput.value = String(optics.packetSpeed ?? 1.1);
    if (lblPacket) {
      lblPacket.textContent = Number(optics.packetSpeed ?? 1.1).toFixed(2);
    }
    if (repulseInput) repulseInput.value = String(optics.repulsionForce ?? 900);
    if (lblRepulse) lblRepulse.textContent = String(optics.repulsionForce ?? 900);

    const autoStatusEl = document.getElementById('aiAutoSpawnStatus');
    if (autoStatusEl) {
      autoStatusEl.textContent = ai.autoSpawn ? 'Auto-Spawn ON' : 'Auto-Spawn OFF';
    }
  }

  bindSettingsEvents() {
    const modal = document.getElementById('settingsModal');
    const providerSel = document.getElementById('setAiProvider');
    const modelInput = document.getElementById('setAiModel');
    const keyInput = document.getElementById('setAiKey');
    const endpointInput = document.getElementById('setAiEndpoint');
    const tempInput = document.getElementById('setAiTemp');
    const lblTemp = document.getElementById('lblAiTemp');
    const autoSpawnCheck = document.getElementById('setAiAutoSpawn');
    const testResultEl = document.getElementById('aiConnectionTestResult');

    const auraInput = document.getElementById('setOpticAura');
    const lblAura = document.getElementById('lblOpticAura');
    const tendrilInput = document.getElementById('setOpticTendril');
    const lblTendril = document.getElementById('lblOpticTendril');
    const packetInput = document.getElementById('setOpticPacket');
    const lblPacket = document.getElementById('lblOpticPacket');
    const repulseInput = document.getElementById('setOpticRepulsion');
    const lblRepulse = document.getElementById('lblOpticRepulsion');

    document.getElementById('btnOpenSettings')?.addEventListener('click', () => {
      this.syncSettingsForm();
      if (testResultEl) testResultEl.textContent = '';
      modal?.classList.add('open');
    });

    document.getElementById('btnCloseSettings')?.addEventListener('click', () => {
      modal?.classList.remove('open');
    });

    modal?.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });

    document.querySelectorAll('#settingsTabBar .seg-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.stab;
        document.querySelectorAll('#settingsTabBar .seg-tab').forEach((b) => {
          b.classList.toggle('active', b.dataset.stab === tab);
        });
        document.querySelectorAll('.settings-section').forEach((sec) => {
          sec.classList.toggle('active', sec.id === 'stab-' + tab);
        });
      });
    });

    providerSel?.addEventListener('change', () => {
      const preset = AI_PROVIDER_PRESETS[providerSel.value];
      if (preset) {
        if (modelInput) modelInput.value = preset.model;
        if (endpointInput) endpointInput.value = preset.baseUrl;
      }
    });

    document
      .getElementById('btnTestAiConnection')
      ?.addEventListener('click', async () => {
        if (testResultEl) testResultEl.textContent = 'Testing...';
        try {
          const res = await testAiConnection({
            provider: providerSel?.value || 'anthropic',
            model: modelInput?.value || '',
            apiKey: keyInput?.value || '',
            baseUrl: endpointInput?.value || ''
          });
          if (testResultEl) testResultEl.textContent = res.message;
        } catch (err) {
          if (testResultEl) {
            testResultEl.textContent = err?.message || 'Connection failed';
          }
        }
      });

    tempInput?.addEventListener('input', () => {
      if (lblTemp) lblTemp.textContent = Number(tempInput.value).toFixed(2);
    });
    auraInput?.addEventListener('input', () => {
      if (lblAura) lblAura.textContent = Number(auraInput.value).toFixed(2);
    });
    tendrilInput?.addEventListener('input', () => {
      if (lblTendril) lblTendril.textContent = Number(tendrilInput.value).toFixed(2);
    });
    packetInput?.addEventListener('input', () => {
      if (lblPacket) lblPacket.textContent = Number(packetInput.value).toFixed(2);
    });
    repulseInput?.addEventListener('input', () => {
      if (lblRepulse) lblRepulse.textContent = String(repulseInput.value);
    });

    document.getElementById('btnSaveSettings')?.addEventListener('click', () => {
      if (this.store) {
        const nextSettings = {
          ai: {
            provider: providerSel?.value || 'anthropic',
            model: modelInput?.value.trim() || 'claude-sonnet-4-20250514',
            apiKey: keyInput?.value.trim() || '',
            baseUrl:
              endpointInput?.value.trim() ||
              '[https://api.anthropic.com/v1/messages](https://api.anthropic.com/v1/messages)',
            temperature: Number(tempInput?.value ?? 0.65),
            autoSpawn: Boolean(autoSpawnCheck?.checked)
          },
          optics: {
            layoutMode: this.physics?.layoutMode || 'constellation',
            auraScale: Number(auraInput?.value ?? 1.3),
            tendrilOpacity: Number(tendrilInput?.value ?? 0.82),
            packetSpeed: Number(packetInput?.value ?? 1.1),
            repulsionForce: Number(repulseInput?.value ?? 900)
          }
        };
        if (typeof this.store.updateSettings === 'function') {
          this.store.updateSettings(nextSettings);
        } else {
          this.store.vault.settings = nextSettings;
          this.safeSaveStore();
        }
      }

      const autoStatusEl = document.getElementById('aiAutoSpawnStatus');
      if (autoStatusEl) {
        autoStatusEl.textContent = this.store?.vault?.settings?.ai?.autoSpawn
          ? 'Auto-Spawn ON'
          : 'Auto-Spawn OFF';
      }

      modal?.classList.remove('open');
      this.showToast('Settings saved locally');
    });

    document.getElementById('btnExportJson')?.addEventListener('click', () => {
      if (!this.store) return;
      const json =
        typeof this.store.exportVaultJson === 'function'
          ? this.store.exportVaultJson()
          : JSON.stringify(this.store.vault, null, 2);
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'cxrpos-vault-' + CURRENT_VERSION + '.json';
      a.click();
      URL.revokeObjectURL(url);
      this.showToast('Exported CXRPOS JSON backup');
    });

    const fileInput = document.getElementById('inputImportJson');
    document.getElementById('btnImportJson')?.addEventListener('click', () => {
      fileInput?.click();
    });

    fileInput?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file || !this.store) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const importedCount =
            typeof this.store.importVaultJson === 'function'
              ? this.store.importVaultJson(String(reader.result || ''))
              : 0;
          this.physics?.expandCompactInitialVault();
          this.physics?.syncSpineChains();
          this.safeSaveStore();
          this.updateTelemetryAndHistory();
          const root = this.store.vault.nodes[0];
          if (root) this.selectNode(root.id, { openStudio: false, focus: false });
          this.renderer?.fitOverview();
          modal?.classList.remove('open');
          this.showToast('Imported ' + importedCount + ' nodes');
        } catch (err) {
          this.showToast(err?.message || 'Invalid JSON vault file');
        } finally {
          fileInput.value = '';
        }
      };
      reader.readAsText(file);
    });

    document
      .getElementById('btnResetBlueprint')
      ?.addEventListener('click', () => {
        if (!this.store) return;
        this.applyConstellation100ToStore(this.store);
        this.physics?.syncSpineChains();
        this.safeSaveStore();
        this.updateTelemetryAndHistory();
        const root =
          this.getNodeByTitleSafe('Cxrpos Core') || this.store.vault.nodes[0];
        if (root) this.selectNode(root.id, { openStudio: false, focus: false });
        this.renderer?.fitOverview();
        modal?.classList.remove('open');
        this.showToast('Restored 100-Node Neural Constellation');
      });

    document.getElementById('btnWipeToRoot')?.addEventListener('click', () => {
      if (!this.store) return;
      if (typeof this.store.wipeToRoot === 'function') {
        this.store.wipeToRoot();
      }
      this.physics?.syncSpineChains();
      this.safeSaveStore();
      this.updateTelemetryAndHistory();
      const root = this.store.vault.nodes[0];
      if (root) this.selectNode(root.id, { openStudio: true, focus: true });
      modal?.classList.remove('open');
      this.showToast('Workspace reset to Soma Root');
    });

    const openTerms = () => {
      modal?.classList.remove('open');
      this.legalApi?.openTermsModal();
    };
    document.getElementById('btnReviewTerms')?.addEventListener('click', openTerms);
    document.getElementById('btnFooterTerms')?.addEventListener('click', openTerms);
  }

  bindGlobalShortcuts() {
    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName || '';
      const isTyping =
        tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const searchInput = document.getElementById('quickSearchInput');
        searchInput?.focus();
        searchInput?.select();
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !isTyping) {
        e.preventDefault();
        if (e.shiftKey) {
          document.getElementById('btnRedo')?.click();
        } else {
          document.getElementById('btnUndo')?.click();
        }
        return;
      }

      if (!isTyping && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        this.renderer?.fitOverview();
      }
    });
  }
}

export { UPDATE_LOGS, CURRENT_VERSION };

window.addEventListener('DOMContentLoaded', () => {
  window.cxrposApp = new CxrposApp();
});
