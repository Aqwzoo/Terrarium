import { CURRENT_VERSION } from './changelog.js';

export const ARCHETYPES = {
  SYS:  { label: 'SYS',  hex: '#f59e0b', core: '#fef08a', rgb: '245, 158, 11' },
  BUG:  { label: 'BUG',  hex: '#f43f5e', core: '#fda4af', rgb: '244, 63, 94'  },
  CODE: { label: 'CODE', hex: '#06b6d4', core: '#a5f3fc', rgb: '6, 182, 212'  },
  GFX:  { label: 'GFX',  hex: '#06b6d4', core: '#67e8f9', rgb: '6, 182, 212'  },
  PHYS: { label: 'PHYS', hex: '#f43f5e', core: '#fecdd3', rgb: '244, 63, 94'  },
  LORE: { label: 'LORE', hex: '#f43f5e', core: '#fda4af', rgb: '244, 63, 94'  },
  UI:   { label: 'UI',   hex: '#10b981', core: '#a7f3d0', rgb: '16, 185, 129' },
  LVL:  { label: 'LVL',  hex: '#10b981', core: '#6ee7b7', rgb: '16, 185, 129' },
  AI:   { label: 'AI',   hex: '#a855f7', core: '#e9d5ff', rgb: '168, 85, 247' },
  ART:  { label: 'ART',  hex: '#a855f7', core: '#d8b4fe', rgb: '168, 85, 247' },
  TASK: { label: 'TASK', hex: '#38bdf8', core: '#bae6fd', rgb: '56, 189, 248' }
};

export const DISPLAY_ARCHETYPES = ['SYS', 'CODE', 'PHYS', 'GFX', 'AI', 'UI', 'BUG', 'TASK'];
export const STATUS_LIST = ['Idea', 'In Progress', 'Playtest', 'Bug', 'Done'];
export const ENGINE_LIST = ['Unity', 'Unreal 5', 'Godot 4', 'WebGL / Canvas', 'Custom C++'];

const VAULT_STORAGE_KEY = 'cxrpos_vault_v1';

export function getPalette(archetype) {
  return ARCHETYPES[archetype] || ARCHETYPES.CODE;
}

export function extractWikiLinks(markdown) {
  const found = [];
  const seen = new Set();
  const re = /\[\[([^\[\]\n]+)\]\]/g;
  let match;
  while ((match = re.exec(String(markdown || ''))) !== null) {
    const clean = match[1].trim();
    const key = clean.toLowerCase();
    if (clean && !seen.has(key)) {
      seen.add(key);
      found.push(clean);
    }
  }
  return found;
}

function defaultSettings() {
  return {
    ai: {
      provider: 'gemini',
      apiKey: '',
      model: 'gemini-2.5-flash',
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
      temperature: 0.65,
      autoSpawn: true
    },
    optics: {
      auraScale: 1.30,
      tendrilOpacity: 0.82,
      packetSpeed: 1.10,
      repulsionForce: 900,
      layoutMode: 'constellation'
    }
  };
}

export function createStarterBlueprint() {
  const now = new Date().toISOString();
  return [
    {
      id: 'node_core',
      parentId: null,
      depth: 0,
      title: 'Cxrpos Core',
      archetype: 'SYS',
      status: 'In Progress',
      tags: ['kernel', 'architecture'],
      x: 0,
      y: 0,
      pinned: true,
      createdAt: now,
      updatedAt: now,
      content:
        '# Cxrpos Core\n\nCentral game architecture hub linking [[Character Controller & Locomotion]], [[Combat Kinematics & Hitstop]], [[Bioluminescent Shader Pipeline]], [[GOAP Encounter Director]], [[Diegetic Telemetry HUD]], and [[Regression & Bug Triage]].'
    },
    {
      id: 'node_gp_1',
      parentId: 'node_core',
      depth: 1,
      title: 'Character Controller & Locomotion',
      archetype: 'CODE',
      status: 'In Progress',
      tags: ['gameplay', 'engine:Unity'],
      x: -185,
      y: -120,
      pinned: false,
      createdAt: now,
      updatedAt: now,
      content:
        '# Character Controller & Locomotion\n\nDeterministic fixed-timestep movement state machine under [[Cxrpos Core]], delegating collision sweeps to [[Kinematic Capsule Solver]].'
    },
    {
      id: 'node_gp_2',
      parentId: 'node_gp_1',
      depth: 2,
      title: 'Kinematic Capsule Solver',
      archetype: 'CODE',
      status: 'Done',
      tags: ['kinematics', 'collision'],
      x: -325,
      y: -195,
      pinned: false,
      createdAt: now,
      updatedAt: now,
      content:
        '# Kinematic Capsule Solver\n\nCollide-and-slide iterative solver with slope projection and coyote-time ledge buffering for [[Character Controller & Locomotion]].'
    },
    {
      id: 'node_ph_1',
      parentId: 'node_core',
      depth: 1,
      title: 'Combat Kinematics & Hitstop',
      archetype: 'PHYS',
      status: 'In Progress',
      tags: ['combat', 'game-feel'],
      x: -205,
      y: 65,
      pinned: false,
      createdAt: now,
      updatedAt: now,
      content:
        '# Combat Kinematics & Hitstop\n\nFrame-freeze impact curves and impulse vectors connected to [[Cxrpos Core]] and [[Trauma Camera & Spring Rig]].'
    },
    {
      id: 'node_ph_2',
      parentId: 'node_ph_1',
      depth: 2,
      title: 'Trauma Camera & Spring Rig',
      archetype: 'PHYS',
      status: 'Playtest',
      tags: ['camera', 'damped-spring'],
      x: -340,
      y: 135,
      pinned: false,
      createdAt: now,
      updatedAt: now,
      content:
        '# Trauma Camera & Spring Rig\n\nCritically damped harmonic oscillator (`F = -kx - cv`) driving rotational Perlin trauma for [[Combat Kinematics & Hitstop]].'
    },
    {
      id: 'node_gf_1',
      parentId: 'node_core',
      depth: 1,
      title: 'Bioluminescent Shader Pipeline',
      archetype: 'GFX',
      status: 'Done',
      tags: ['shaders', 'hdr'],
      x: 20,
      y: 195,
      pinned: false,
      createdAt: now,
      updatedAt: now,
      content:
        '# Bioluminescent Shader Pipeline\n\nMulti-pass HDR emissive pipeline connected to [[Cxrpos Core]] and [[Dual-Kawase Bloom & Rim Lighting]].'
    },
    {
      id: 'node_gf_2',
      parentId: 'node_gf_1',
      depth: 2,
      title: 'Dual-Kawase Bloom & Rim Lighting',
      archetype: 'GFX',
      status: 'Done',
      tags: ['post-fx', 'bloom'],
      x: 90,
      y: 315,
      pinned: false,
      createdAt: now,
      updatedAt: now,
      content:
        '# Dual-Kawase Bloom & Rim Lighting\n\nDownsample/upsample pyramid filter with Fresnel rim falloff feeding [[Bioluminescent Shader Pipeline]].'
    },
    {
      id: 'node_ai_1',
      parentId: 'node_core',
      depth: 1,
      title: 'GOAP Encounter Director',
      archetype: 'AI',
      status: 'In Progress',
      tags: ['ai', 'utility'],
      x: 190,
      y: -120,
      pinned: false,
      createdAt: now,
      updatedAt: now,
      content:
        '# GOAP Encounter Director\n\nGoal-Oriented Action Planner pacing squad flank tokens under [[Cxrpos Core]] and [[Blackboard Sensory Memory]].'
    },
    {
      id: 'node_ai_2',
      parentId: 'node_ai_1',
      depth: 2,
      title: 'Blackboard Sensory Memory',
      archetype: 'AI',
      status: 'Done',
      tags: ['perception', 'blackboard'],
      x: 325,
      y: -200,
      pinned: false,
      createdAt: now,
      updatedAt: now,
      content:
        '# Blackboard Sensory Memory\n\nDecaying acoustic and line-of-sight stimulus confidence map for [[GOAP Encounter Director]].'
    },
    {
      id: 'node_ui_1',
      parentId: 'node_core',
      depth: 1,
      title: 'Diegetic Telemetry HUD',
      archetype: 'UI',
      status: 'In Progress',
      tags: ['ui', 'hud'],
      x: -125,
      y: 190,
      pinned: false,
      createdAt: now,
      updatedAt: now,
      content:
        '# Diegetic Telemetry HUD\n\nMinimal world-space reticle and stamina arc synced to [[Cxrpos Core]] and [[Combat Kinematics & Hitstop]].'
    },
    {
      id: 'node_qa_1',
      parentId: 'node_core',
      depth: 1,
      title: 'Regression & Bug Triage',
      archetype: 'SYS',
      status: 'In Progress',
      tags: ['qa', 'telemetry'],
      x: 205,
      y: 70,
      pinned: false,
      createdAt: now,
      updatedAt: now,
      content:
        '# Regression & Bug Triage\n\nAutomated determinism checks under [[Cxrpos Core]], tracking [[BUG-104: High-Speed Dash Tunneling]].'
    },
    {
      id: 'node_qa_2',
      parentId: 'node_qa_1',
      depth: 2,
      title: 'BUG-104: High-Speed Dash Tunneling',
      archetype: 'BUG',
      status: 'Bug',
      tags: ['bug', 'ccd'],
      x: 345,
      y: 130,
      pinned: false,
      createdAt: now,
      updatedAt: now,
      content:
        '# BUG-104: High-Speed Dash Tunneling\n\nSub-step sweep required in [[Kinematic Capsule Solver]] when dash velocity exceeds 28 m/s. Tracked by [[Regression & Bug Triage]].'
    }
  ];
}

export class GraphStore {
  constructor(onChangeCallback) {
    this.onChange = onChangeCallback || (() => {});
    this.vault = {
      meta: { version: CURRENT_VERSION, updatedAt: new Date().toISOString() },
      settings: defaultSettings(),
      nodes: []
    };
    this.nodeMap = new Map();
    this.titleMap = new Map();
    this.links = [];
    this.undoStack = [];
    this.redoStack = [];
    this.saveDebounce = null;
  }

  load() {
    try {
      const raw = localStorage.getItem(VAULT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.nodes) && parsed.nodes.length > 0) {
          this.vault.meta = { ...this.vault.meta, ...(parsed.meta || {}), version: CURRENT_VERSION };
          this.vault.settings = {
            ai: { ...defaultSettings().ai, ...(parsed.settings?.ai || {}) },
            optics: { ...defaultSettings().optics, ...(parsed.settings?.optics || {}) }
          };
          this.vault.nodes = parsed.nodes;
          this.reindex();
          return;
        }
      }
    } catch {}

    this.vault.nodes = createStarterBlueprint();
    this.reindex();
    this.persistNow();
  }

  persistSoon() {
    clearTimeout(this.saveDebounce);
    this.saveDebounce = setTimeout(() => this.persistNow(), 350);
  }

  persistNow() {
    this.vault.meta.updatedAt = new Date().toISOString();
    const clean = {
      meta: this.vault.meta,
      settings: this.vault.settings,
      nodes: this.vault.nodes.map((n) => ({
        id: n.id,
        parentId: n.parentId || null,
        depth: typeof n.depth === 'number' ? n.depth : 1,
        title: n.title,
        archetype: n.archetype || 'SYS',
        status: n.status || 'Idea',
        tags: Array.isArray(n.tags) ? n.tags : [],
        x: Math.round((n.x || 0) * 10) / 10,
        y: Math.round((n.y || 0) * 10) / 10,
        pinned: Boolean(n.pinned),
        createdAt: n.createdAt || new Date().toISOString(),
        updatedAt: n.updatedAt || new Date().toISOString(),
        content: n.content || ''
      }))
    };
    try {
      localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(clean));
    } catch {}
  }

  pushHistory() {
    const snapshot = JSON.stringify(this.vault.nodes.map((n) => ({
      id: n.id,
      parentId: n.parentId,
      depth: n.depth,
      title: n.title,
      archetype: n.archetype,
      status: n.status,
      tags: [...(n.tags || [])],
      x: n.x,
      y: n.y,
      pinned: Boolean(n.pinned),
      createdAt: n.createdAt,
      updatedAt: n.updatedAt,
      content: n.content
    })));
    if (this.undoStack[this.undoStack.length - 1] === snapshot) return;
    this.undoStack.push(snapshot);
    if (this.undoStack.length > 35) this.undoStack.shift();
    this.redoStack.length = 0;
  }

  undo() {
    if (this.undoStack.length === 0) return false;
    const currentSnap = JSON.stringify(this.vault.nodes);
    this.redoStack.push(currentSnap);
    const prev = JSON.parse(this.undoStack.pop());
    this.vault.nodes = prev;
    this.reindex();
    this.persistSoon();
    this.onChange('undo');
    return true;
  }

  redo() {
    if (this.redoStack.length === 0) return false;
    const currentSnap = JSON.stringify(this.vault.nodes);
    this.undoStack.push(currentSnap);
    const next = JSON.parse(this.redoStack.pop());
    this.vault.nodes = next;
    this.reindex();
    this.persistSoon();
    this.onChange('redo');
    return true;
  }

  reindex() {
    this.nodeMap.clear();
    this.titleMap.clear();

    this.vault.nodes.forEach((n, idx) => {
      if (typeof n.x !== 'number') n.x = (Math.random() - 0.5) * 240;
      if (typeof n.y !== 'number') n.y = (Math.random() - 0.5) * 240;
      if (typeof n.depth !== 'number') n.depth = idx === 0 ? 0 : 1;
      if (!ARCHETYPES[n.archetype]) n.archetype = 'SYS';
      n.pinned = Boolean(n.pinned);
      this.nodeMap.set(n.id, n);
      if (n.title) {
        this.titleMap.set(n.title.trim().toLowerCase(), n);
      }
    });

    const edgeMap = new Map();
    this.vault.nodes.forEach((src) => {
      const outgoing = extractWikiLinks(src.content);
      src._outgoingTitles = outgoing;
      src._backlinkIds = [];

      if (src.parentId && this.nodeMap.has(src.parentId) && src.parentId !== src.id) {
        const parent = this.nodeMap.get(src.parentId);
        const key = [parent.id, src.id].sort().join('::');
        if (!edgeMap.has(key)) {
          edgeMap.set(key, {
            id: key,
            source: parent.id,
            target: src.id,
            isPrimary: true
          });
        }
      }

      outgoing.forEach((rawTitle) => {
        const dst = this.titleMap.get(rawTitle.toLowerCase());
        if (!dst || dst.id === src.id) return;
        const key = [src.id, dst.id].sort().join('::');
        if (!edgeMap.has(key)) {
          edgeMap.set(key, {
            id: key,
            source: src.id,
            target: dst.id,
            isPrimary: src.parentId === dst.id || dst.parentId === src.id
          });
        }
      });
    });

    this.vault.nodes.forEach((src) => {
      (src._outgoingTitles || []).forEach((title) => {
        const dst = this.titleMap.get(title.toLowerCase());
        if (dst && dst.id !== src.id && !dst._backlinkIds.includes(src.id)) {
          dst._backlinkIds.push(src.id);
        }
      });
    });

    this.links = Array.from(edgeMap.values());
  }

  createNode({ title, parentId, archetype, status, tags, content, recordHistory = true }) {
    if (recordHistory) this.pushHistory();

    const now = new Date().toISOString();
    const parent =
      (parentId ? this.nodeMap.get(parentId) : null) ||
      this.titleMap.get('cxrpos core') ||
      this.vault.nodes[0];

    const baseTitle = String(title || '').trim() || 'System ' + (this.vault.nodes.length + 1);
    let uniqueTitle = baseTitle;
    let suffix = 2;
    while (this.titleMap.has(uniqueTitle.toLowerCase())) {
      uniqueTitle = baseTitle + ' ' + suffix++;
    }

    const resolvedArchetype = ARCHETYPES[archetype]
      ? archetype
      : parent
      ? parent.archetype
      : 'CODE';

    let body = String(content || '').trim();
    if (parent && !body.includes('[[' + parent.title + ']]')) {
      body = (body ? body + '\n\n' : '') + 'Connected to [[' + parent.title + ']].';
    }

    const px = parent ? parent.x || 0 : 0;
    const py = parent ? parent.y || 0 : 0;
    const angle = Math.random() * Math.PI * 2;
    const dist = 120 + Math.random() * 45;

    const node = {
      id: 'node_' + Math.random().toString(36).slice(2, 10),
      parentId: parent ? parent.id : null,
      depth: parent ? (parent.depth || 0) + 1 : 1,
      title: uniqueTitle,
      archetype: resolvedArchetype,
      status: STATUS_LIST.includes(status) ? status : 'Idea',
      tags: Array.isArray(tags) ? tags : [],
      x: Math.round(px + Math.cos(angle) * dist),
      y: Math.round(py + Math.sin(angle) * dist),
      vx: Math.cos(angle) * 2.2,
      vy: Math.sin(angle) * 2.2,
      pinned: false,
      createdAt: now,
      updatedAt: now,
      content: body || '# ' + uniqueTitle + '\n\n'
    };

    this.vault.nodes.push(node);
    this.reindex();
    this.persistSoon();
    this.onChange('create', node.id);
    return node;
  }

  renameNode(nodeId, rawNewTitle) {
    const node = this.nodeMap.get(nodeId);
    if (!node) return { ok: false };

    const oldTitle = node.title;
    const newTitle = String(rawNewTitle || '').trim();
    if (!newTitle || newTitle === oldTitle) return { ok: true };

    const conflict = this.titleMap.get(newTitle.toLowerCase());
    if (conflict && conflict.id !== node.id) {
      return { ok: false, error: 'A node named "' + newTitle + '" already exists.' };
    }

    this.pushHistory();
    const escaped = oldTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp('\\[\\[' + escaped + '\\]\\]', 'gi');

    this.vault.nodes.forEach((n) => {
      if (n.content && re.test(n.content)) {
        n.content = n.content.replace(re, '[[' + newTitle + ']]');
      }
    });

    node.title = newTitle;
    node.updatedAt = new Date().toISOString();
    this.reindex();
    this.persistSoon();
    this.onChange('rename', node.id);
    return { ok: true };
  }

  deleteNode(nodeId) {
    const idx = this.vault.nodes.findIndex((n) => n.id === nodeId);
    if (idx === -1) return null;

    this.pushHistory();
    const removed = this.vault.nodes[idx];

    this.vault.nodes.forEach((n) => {
      if (n.parentId === removed.id) {
        n.parentId = removed.parentId || null;
        n.depth = Math.max(0, (n.depth || 1) - 1);
      }
    });

    this.vault.nodes.splice(idx, 1);
    this.reindex();
    this.persistSoon();
    this.onChange('delete', removed.id);
    return removed;
  }

  toggleNodePin(nodeId) {
    const node = this.nodeMap.get(nodeId);
    if (!node) return false;
    node.pinned = !node.pinned;
    node.updatedAt = new Date().toISOString();
    this.persistSoon();
    this.onChange('pin', node.id);
    return node.pinned;
  }

  autoSpawnMissingWikiLinks(node) {
    const titles = extractWikiLinks(node.content);
    const spawned = [];
    titles.forEach((title) => {
      if (!this.titleMap.has(title.toLowerCase())) {
        const created = this.createNode({
          title,
          parentId: node.id,
          recordHistory: false
        });
        spawned.push(created);
      }
    });
    return spawned;
  }

  resetBlueprint(singleRootOnly = false) {
    this.pushHistory();
    const starter = createStarterBlueprint();
    this.vault.nodes = singleRootOnly ? [starter[0]] : starter;
    this.reindex();
    this.persistNow();
    this.onChange('reset');
  }

  exportVaultJson() {
    this.persistNow();
    return localStorage.getItem(VAULT_STORAGE_KEY) || JSON.stringify(this.vault, null, 2);
  }

  importVaultJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || !Array.isArray(parsed.nodes) || parsed.nodes.length === 0) {
      throw new Error('Invalid CXRPOS vault JSON format.');
    }
    this.pushHistory();
    this.vault.nodes = parsed.nodes;
    if (parsed.settings) {
      this.vault.settings = {
        ai: { ...this.vault.settings.ai, ...(parsed.settings.ai || {}) },
        optics: { ...this.vault.settings.optics, ...(parsed.settings.optics || {}) }
      };
    }
    this.reindex();
    this.persistNow();
    this.onChange('import');
  }

  compileMasterContextPack(scope = 'full', focusNodeId = null) {
    const focus =
      (focusNodeId ? this.nodeMap.get(focusNodeId) : null) ||
      this.titleMap.get('cxrpos core') ||
      this.vault.nodes[0];

    let nodes = this.vault.nodes;
    if (scope === 'branch' && focus) {
      const keep = new Set([focus.id]);
      if (focus.parentId) keep.add(focus.parentId);
      (focus._backlinkIds || []).forEach((id) => keep.add(id));
      (focus._outgoingTitles || []).forEach((t) => {
        const dst = this.titleMap.get(t.toLowerCase());
        if (dst) keep.add(dst.id);
      });
      this.vault.nodes.forEach((n) => {
        if (n.parentId === focus.id) keep.add(n.id);
      });
      nodes = this.vault.nodes.filter((n) => keep.has(n.id));
    }

    const bugs = nodes.filter((n) => n.status === 'Bug' || n.archetype === 'BUG');
    const lines = [
      '# MASTER_CONTEXT.md — CXRPOS (' + CURRENT_VERSION + ') Spatial Game Architecture',
      '',
      '> **Context Pack for External AI Coding Agents (Cursor / Claude / ChatGPT):**',
      '> Authoritative architecture specification, dependency graph, math contracts, and active bug queue.',
      '',
      '## 1. Graph Summary',
      '- **Scope:** ' + (scope === 'branch' && focus ? 'Sub-Graph around ' + focus.title : 'Complete Game Architecture'),
      '- **Systems:** ' + nodes.length + ' nodes · ' + this.links.length + ' synaptic dependencies',
      '- **Open Bugs:** ' + bugs.length,
      '',
      '## 2. System Hierarchy & Dependencies'
    ];

    nodes.forEach((n) => {
      const indent = '  '.repeat(Math.min(4, n.depth || 0));
      const deps = (n._outgoingTitles || []).map((t) => '[[' + t + ']]').join(', ') || 'None';
      lines.push(indent + '- **' + n.title + '** `[' + n.archetype + ' | ' + n.status + ']` -> ' + deps);
    });

    lines.push('', '## 3. Subsystem Specifications');
    nodes.forEach((n) => {
      lines.push(
        '',
        '### ' + n.title + ' (`' + n.archetype + '` · `' + n.status + '`)',
        n.tags && n.tags.length ? '- **Tags:** `' + n.tags.join('`, `') + '`' : '',
        String(n.content || '').trim()
      );
    });

    if (bugs.length > 0) {
      lines.push('', '## 4. Active Bug Triage');
      bugs.forEach((b) => {
        lines.push('- **[BUG] ' + b.title + ':** ' + String(b.content || '').replace(/\s+/g, ' ').slice(0, 220));
      });
    }

    return lines.filter((line, i, arr) => !(line === '' && arr[i - 1] === '')).join('\n');
  }
}
