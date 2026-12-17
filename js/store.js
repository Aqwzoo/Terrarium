import { digest, hashPasscode, inspectSafety, scrubSecretText, HAS_SUBTLE } from './crypto.js';

const STORAGE_KEY = 'terrarium_vault_v4';
const DAY_MS = 86400_000;

export const STORE_VERSION = 'terrarium-4.0.0';

export const PILLAR_COLORS = {
  capture: '#06b6d4',
  record: '#10b981',
  privacy: '#f43f5e',
  brain: '#a855f7',
  living: '#f59e0b',
  spaces: '#818cf8'
};

export const DEFAULT_CONNECTORS = [
  { id: 'claude_code', group: 'LIVE', label: 'Claude Code', enabled: true },
  { id: 'codex', group: 'LIVE', label: 'Codex CLI', enabled: true },
  { id: 'gemini_cli', group: 'LIVE', label: 'Gemini CLI', enabled: true },
  { id: 'lm_studio', group: 'LIVE', label: 'LM Studio', enabled: false },
  { id: 'chrome_ext', group: 'WEB', label: 'Chrome Web Chats', enabled: true },
  { id: 'obsidian', group: 'NOTE', label: 'Obsidian Live (.md)', enabled: true },
  { id: 'notes_apps', group: 'NOTE', label: 'Notion / Zotero / Bear', enabled: false },
  { id: 'kindle', group: 'NOTE', label: 'Kindle / Day One / Keep', enabled: false },
  { id: 'msg_exp', group: 'MSG', label: 'Discord / Telegram / WA / Slack', enabled: false },
  { id: 'mac_suite', group: 'OS', label: 'Apple Notes / Mail / Safari', enabled: false },
  { id: 'any_file', group: 'FILE', label: 'Files, PDF/Img & Drag-Drop', enabled: true }
];

export const TEMPLATES = {
  note: '',
  hub: '### Hub Overview\nCentral index connecting related ideas.\n- Core node: [[Terrarium Soma Core]]',
  decision: '### Decision\n- Context:\n- Choice:\n- Alternatives Rejected:\n- Evidence: [[Terrarium Soma Core]]',
  belief: '### Belief Statement\nState the principle clearly.\n\n### Evidence\n- Supporting: [[Tamper-Evident Hash Ledger]]\n- Counter-evidence to monitor:',
  idea: '### Idea\nShort pitch.\n\n### Next Experiment\n- Smallest test to run:'
};

export const DEFAULT_TAG_RULES = {
  cryptography: ['hash', 'sha-256', 'sha256', 'merkle', 'aes', 'proof', 'seal', 'opentimestamps', 'encrypt'],
  privacy: ['private', 'secret', 'dlp', 'firewall', 'biometric', 'passcode', 'quarantine', 'local-first'],
  agents: ['mcp', 'claude', 'codex', 'gemini', 'cursor', 'windsurf', 'assistant', 'lm studio'],
  knowledge: ['wikilink', 'obsidian', 'folder', 'hub', 'belief', 'review', 'living', 'citation'],
  visuals: ['canvas', 'mindsight', 'anatomy', 'cluster', 'wave', 'table', '3d', 'orbit'],
  career: ['resume', 'portfolio', 'shipped', 'engineered', 'built']
};

export const MODEL_PROVIDERS = [
  'none-code-only', 'local-ollama', 'lm-studio', 'claude', 'chatgpt', 'gemini', 'mistral', 'deepseek'
];

const DEFAULT_SPACES = [
  { id: 'personal', name: 'Personal Vault', e2ee: false },
  { id: 'team-e2ee', name: 'Team Space [E2EE]', e2ee: true },
  { id: 'research', name: 'Research Lab', e2ee: false }
];

const DEFAULT_RESUME = [
  '- Built append-only SHA-256 hash-chained local knowledge ledger with offline proof verification',
  '- Engineered pre-ingestion API key and recovery-phrase DLP firewall with health quarantine',
  '- Designed bioluminescent HTML5 Canvas Mindsight anatomy-to-cluster visualizer with 3D orbit',
  '- Created AES-256-GCM encrypted team Spaces and gated MCP assistant bridge',
  '- Deployed orbital quantum satellite telemetry system across six continents'
].join('\n');

const STOP_WORDS = new Set(['the','and','for','that','with','this','from','have','was','were','are','but','not','you','your','can','will','our','about','into','when','what']);

export function escapeHtml(raw) {
  return String(raw ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function makeTrigrams(text) {
  const s = '  ' + String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + '  ';
  const set = new Set();
  for (let i = 0; i < s.length - 2; i++) set.add(s.slice(i, i + 3));
  return set;
}

function trigramSim(a, b) {
  const ta = makeTrigrams(a);
  const tb = makeTrigrams(b);
  if (!ta.size || !tb.size) return 0;
  let hits = 0;
  for (const g of ta) if (tb.has(g)) hits++;
  return hits / Math.sqrt(ta.size * tb.size);
}

function seedDefinitions() {
  const now = Date.now();
  return [
    {
      id: 't_1', title: 'Terrarium Soma Core', pillar: 'brain', type: 'hub', folder: '00-Core',
      spaceId: 'personal', speakerRole: 'human', author: 'You', source: 'obsidian',
      tags: ['soma', 'architecture', 'local-first'], cx: 0, cy: 0, reviewed: true,
      ts: new Date(now - 10 * DAY_MS).toISOString(),
      content: '### Terrarium Soma Core\nLocal-first knowledge vault uniting [[Tamper-Evident Hash Ledger]], [[Privacy Firewall & Gate]], [[Mindsight Spatial Projection]], [[Living Project Brief]], and [[Universal MCP Memory Bridge]].'
    },
    {
      id: 't_2', title: 'Live CLI & Web Capture', pillar: 'capture', type: 'note', folder: '01-Capture',
      spaceId: 'personal', speakerRole: 'human', author: 'You', source: 'claude_code',
      tags: ['capture', 'cli', 'chrome'], cx: -245, cy: -145, reviewed: true,
      ts: new Date(now - 9 * DAY_MS).toISOString(),
      content: '### Live CLI & Web Capture\nCaptures chats from Claude Code, Codex, Gemini CLI, and web chats while separating human, assistant, and other speakers. Connects [[Terrarium Soma Core]] and [[Tamper-Evident Hash Ledger]].'
    },
    {
      id: 't_3', title: 'Tamper-Evident Hash Ledger', pillar: 'record', type: 'note', folder: '02-Record',
      spaceId: 'personal', speakerRole: 'human', author: 'You', source: 'obsidian',
      tags: ['cryptography', 'sha256', 'opentimestamps'], cx: 245, cy: -145, reviewed: true,
      ts: new Date(now - 8 * DAY_MS).toISOString(),
      content: '### Tamper-Evident Hash Ledger\nAppend-only SHA-256 hash-chained ledger sealing every capture and edit to the block before it. Edits append new versions and never overwrite prior text. Links [[Exportable Proofs]].'
    },
    {
      id: 't_4', title: 'Exportable Proofs', pillar: 'record', type: 'note', folder: '02-Record',
      spaceId: 'personal', speakerRole: 'assistant', author: 'Assistant', source: 'claude_code',
      tags: ['verification', 'audit'], cx: 325, cy: -20, reviewed: false,
      ts: new Date(now - 7 * DAY_MS).toISOString(),
      content: '### Exportable Proofs\nStandalone .proof.json file containing content hash, entry hash, prev hash, and chain slice for offline verification. Supports [[Tamper-Evident Hash Ledger]].'
    },
    {
      id: 't_5', title: 'Privacy Firewall & Gate', pillar: 'privacy', type: 'decision', folder: '03-Privacy',
      spaceId: 'personal', speakerRole: 'human', author: 'You', source: 'obsidian',
      tags: ['privacy', 'dlp', 'gate'], cx: -265, cy: 130, reviewed: true,
      ts: new Date(now - 6 * DAY_MS).toISOString(),
      content: '### Privacy Firewall & Gate\nPre-ingestion DLP blocks API keys, private keys, recovery phrases, and excluded terms. Routes third-party health notes to quarantine. Links [[Terrarium Soma Core]].'
    },
    {
      id: 't_6', title: 'Mindsight Spatial Projection', pillar: 'brain', type: 'idea', folder: '04-SecondBrain',
      spaceId: 'personal', speakerRole: 'human', author: 'You', source: 'obsidian',
      tags: ['mindsight', 'canvas', '3d'], cx: 0, cy: -230, reviewed: true,
      ts: new Date(now - 5 * DAY_MS).toISOString(),
      content: '### Mindsight Spatial Projection\nBioluminescent HTML5 Canvas morphing from anatomical brainstem/cortex into semantic clusters with 2D pan and 3D orbit projection. Links [[Terrarium Soma Core]].'
    },
    {
      id: 't_7', title: 'Living Project Brief', pillar: 'living', type: 'hub', folder: '05-Projects',
      spaceId: 'personal', speakerRole: 'human', author: 'You', source: 'obsidian',
      tags: ['living-file', 'citations'], cx: 255, cy: 155, reviewed: true,
      ts: new Date(now - 4 * DAY_MS).toISOString(),
      content: '### Living Project Brief\nSelf-updating project synthesis citing [[Tamper-Evident Hash Ledger]], [[Privacy Firewall & Gate]], and [[Universal MCP Memory Bridge]].'
    },
    {
      id: 't_8', title: 'Universal MCP Memory Bridge', pillar: 'spaces', type: 'decision', folder: '06-Spaces',
      spaceId: 'team-e2ee', speakerRole: 'assistant', author: 'Assistant', source: 'gemini_cli',
      tags: ['mcp', 'e2ee', 'agents'], cx: 0, cy: 230, reviewed: false,
      ts: new Date(now - 3 * DAY_MS).toISOString(),
      content: '### Universal MCP Memory Bridge\nJSON-RPC memory bridge gated by local lock and No-AI offline mode, paired with AES-256-GCM encrypted Team Spaces. Links [[Privacy Firewall & Gate]].'
    },
    {
      id: 't_9', title: 'Local Ownership Over Cloud Lock-In', pillar: 'brain', type: 'belief', folder: '04-SecondBrain',
      spaceId: 'research', speakerRole: 'human', author: 'You', source: 'obsidian',
      tags: ['belief', 'local-first'], cx: -120, cy: -215, reviewed: true,
      ts: new Date(now - 2 * DAY_MS).toISOString(),
      content: '### Belief\nEvery person should hold cryptographic proof and plain-Markdown copies of their own thoughts without subscription lock-in. Evidence: [[Terrarium Soma Core]].'
    },
    {
      id: 't_10', title: 'External Guest Transcript Sample', pillar: 'capture', type: 'chat', folder: '01-Capture',
      spaceId: 'team-e2ee', speakerRole: 'other', author: 'Guest', source: 'msg_exp',
      tags: ['external', 'sample'], cx: -175, cy: 235, reviewed: false,
      ts: new Date(now - 1 * DAY_MS).toISOString(),
      content: '### External Guest Transcript\nSample message from another person (speakerRole: other). Use Purge Others in the left rail to archive all external messages (Undo restores them).'
    }
  ];
}

export class TerrariumStore {
  constructor() {
    this.undoStack = [];
    this.state = {
      version: STORE_VERSION,
      spaces: DEFAULT_SPACES.map((s) => ({ ...s })),
      entries: [],
      ledgerChain: [],
      connectors: DEFAULT_CONNECTORS.map((c) => ({ ...c })),
      tagRules: structuredClone(DEFAULT_TAG_RULES),
      auditLog: [],
      settings: {
        assistantGateUnlocked: false,
        gatePasscodeHash: null,
        noAiMode: false,
        mindsightBlend: 0.4,
        activeSpace: 'personal',
        modelProvider: 'none-code-only',
        excludedTerms: ['my-secret-project-token'],
        resumeDraft: DEFAULT_RESUME
      }
    };
  }

  async init() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.entries) && parsed.entries.length > 0) {
          this.state = { ...this.state, ...parsed, version: STORE_VERSION };
          if (!Array.isArray(this.state.spaces) || !this.state.spaces.length) {
            this.state.spaces = DEFAULT_SPACES.map((s) => ({ ...s }));
          }
          if (!this.state.tagRules) this.state.tagRules = structuredClone(DEFAULT_TAG_RULES);
          this.recomputeAnatomy();
          return;
        }
      }
    } catch { /* fall through to seed */ }
    await this.seedFresh();
    this.recomputeAnatomy();
  }

  async seedFresh() {
    this.state.entries = [];
    this.state.ledgerChain = [];
    this.state.auditLog = [];
    this.state.spaces = DEFAULT_SPACES.map((s) => ({ ...s }));
    const defs = seedDefinitions();
    for (const d of defs) {
      const cd = await digest(d.content);
      const block = await this.appendBlock('CAPTURE', d.id, 1, d.ts, d.speakerRole, cd.hex, cd.algo);
      this.state.entries.push({
        id: d.id, title: d.title, pillar: d.pillar, pillarColor: PILLAR_COLORS[d.pillar],
        type: d.type, folder: d.folder, spaceId: d.spaceId, speakerRole: d.speakerRole,
        author: d.author, source: d.source, tags: d.tags, timestamp: d.ts,
        hashAlgo: cd.algo, prevHash: block.prevHash, entryHash: block.blockHash, contentHash: cd.hex,
        version: 1, archived: false, privateLocked: false, reviewed: d.reviewed,
        quarantineAutoSort: false, otsReceipt: d.id === 't_3' ? 'ots-pending:' + block.blockHash.slice(0, 18) : null,
        versions: [{ version: 1, timestamp: d.ts, prevHash: block.prevHash, entryHash: block.blockHash, contentHash: cd.hex, hashAlgo: cd.algo, content: d.content }],
        clusterCenter: { x: d.cx, y: d.cy }, anatX: 0, anatY: 0, x: d.cx, y: d.cy, z: 0,
        content: d.content
      });
    }
    this.logAudit('system', 'VAULT_SEEDED', `Seeded ${defs.length} entries (${HAS_SUBTLE ? 'SHA-256' : 'SYNC-256'}).`);
    this.save();
  }

  async appendBlock(type, entryId, version, timestamp, speakerRole, contentHash, algo) {
    const seq = this.state.ledgerChain.length;
    const prevHash = seq === 0 ? '0'.repeat(64) : this.state.ledgerChain[seq - 1].blockHash;
    const payload = JSON.stringify({ seq, type, entryId, version, timestamp, speakerRole, contentHash, prevHash });
    const d = await digest(payload, algo);
    const block = { seq, type, entryId, version, timestamp, speakerRole, contentHash, prevHash, blockHash: d.hex, hashAlgo: d.algo };
    this.state.ledgerChain.push(block);
    return block;
  }

  save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state)); } catch { /* quota */ }
  }

  pushUndo(label) {
    this.undoStack.push({
      label,
      snap: JSON.stringify({
        entries: this.state.entries,
        ledgerChain: this.state.ledgerChain,
        connectors: this.state.connectors,
        spaces: this.state.spaces
      })
    });
    if (this.undoStack.length > 40) this.undoStack.shift();
  }

  undo() {
    if (!this.undoStack.length) return null;
    const item = this.undoStack.pop();
    const data = JSON.parse(item.snap);
    this.state.entries = data.entries;
    this.state.ledgerChain = data.ledgerChain;
    this.state.connectors = data.connectors;
    this.state.spaces = data.spaces;
    this.recomputeAnatomy();
    this.logAudit('user', 'UNDO', 'Reverted: ' + item.label);
    this.save();
    return item.label;
  }

  logAudit(actor, action, detail) {
    this.state.auditLog.unshift({
      id: 'aud_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
      timestamp: new Date().toISOString(),
      actor,
      action,
      detail: scrubSecretText(detail)
    });
    if (this.state.auditLog.length > 200) this.state.auditLog.length = 200;
  }

  getHeadHash() {
    const c = this.state.ledgerChain;
    return c.length ? c[c.length - 1].blockHash : '0'.repeat(64);
  }
  getActive() { return this.state.entries.filter((e) => !e.archived); }
  getById(id) { return this.state.entries.find((e) => e.id === id) || null; }
  getByTitle(title) {
    const q = String(title || '').trim().toLowerCase();
    return this.state.entries.find((e) => !e.archived && e.title.toLowerCase() === q) || null;
  }

  extractWikiLinks(content) {
    const out = [];
    const rx = /\[\[([^\[\]\r\n]+)\]\]/g;
    let m;
    while ((m = rx.exec(String(content || ''))) !== null) {
      const target = m[1].split('|')[0].trim();
      if (target) out.push(target);
    }
    return out;
  }

  getSynapses(id) {
    const e = this.getById(id);
    if (!e) return { outgoing: [], incoming: [] };
    const outSet = new Set(this.extractWikiLinks(e.content).map((t) => t.toLowerCase()));
    const active = this.getActive();
    return {
      outgoing: active.filter((x) => x.id !== id && outSet.has(x.title.toLowerCase())),
      incoming: active.filter((x) => x.id !== id && this.extractWikiLinks(x.content).some((t) => t.toLowerCase() === e.title.toLowerCase()))
    };
  }

  recomputeAnatomy() {
    const active = this.getActive();
    const total = active.length;
    for (let i = 0; i < total; i++) {
      const e = active[i];
      const t = total > 1 ? i / (total - 1) : 0.5;
      if (t < 0.24) {
        const st = t / 0.24;
        e.anatX = Math.sin(st * Math.PI * 2) * 18;
        e.anatY = 248 - st * 150;
      } else {
        const ct = (t - 0.24) / 0.76;
        const a = -Math.PI * 0.94 + ct * Math.PI * 1.88;
        const r = 118 + ((i * 53) % 132);
        e.anatX = Math.cos(a) * r * 1.24;
        e.anatY = Math.sin(a) * r * 0.84 - 36;
      }
      if (!e.clusterCenter) {
        const ang = i * 2.399963;
        const rad = 105 + ((i * 31) % 175);
        e.clusterCenter = { x: Math.cos(ang) * rad, y: Math.sin(ang) * rad };
      }
      if (!Number.isFinite(e.z)) e.z = ((i % 7) - 3) * 42;
    }
  }

  async capture({
    title, content, pillar = 'capture', type = 'note', folder = '01-Capture',
    spaceId = 'personal', speakerRole = 'human', author = 'You', source = 'manual',
    tags = [], privateLocked = false, reviewed = false, actor = 'user', _skipSpawn = false, _skipUndo = false
  }) {
    const safety = inspectSafety(title + '\n' + content, this.state.settings.excludedTerms);
    if (safety.blocked) {
      this.logAudit(actor, 'DLP_BLOCKED', 'Blocked capture: ' + safety.reason);
      this.save();
      throw new Error(`Blocked by Privacy Firewall (${safety.reason}).`);
    }
    if (!_skipUndo) this.pushUndo('Capture: ' + title);

    const id = 't_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 999);
    const ts = new Date().toISOString();
    const cleanTitle = String(title || 'Untitled').trim();
    const cleanBody = String(content || '').trim();
    const cd = await digest(cleanBody);
    const role = ['human', 'assistant', 'other'].includes(speakerRole) ? speakerRole : 'human';
    const block = await this.appendBlock('CAPTURE', id, 1, ts, role, cd.hex, cd.algo);
    const idx = this.state.entries.length;
    const ang = idx * 2.399963;
    const rad = 115 + ((idx * 31) % 175);

    const entry = {
      id, title: cleanTitle,
      pillar: PILLAR_COLORS[pillar] ? pillar : 'capture',
      pillarColor: PILLAR_COLORS[pillar] || PILLAR_COLORS.capture,
      type, folder: safety.healthQuarantine ? '99-Health-Quarantine' : String(folder || '01-Capture'),
      spaceId, speakerRole: role, author, source,
      tags: Array.isArray(tags) ? [...new Set(tags.filter(Boolean))] : [],
      timestamp: ts, hashAlgo: cd.algo, prevHash: block.prevHash, entryHash: block.blockHash, contentHash: cd.hex,
      version: 1, archived: false, privateLocked: Boolean(privateLocked), reviewed: Boolean(reviewed),
      quarantineAutoSort: safety.healthQuarantine, otsReceipt: null,
      versions: [{ version: 1, timestamp: ts, prevHash: block.prevHash, entryHash: block.blockHash, contentHash: cd.hex, hashAlgo: cd.algo, content: cleanBody }],
      clusterCenter: { x: Math.cos(ang) * rad, y: Math.sin(ang) * rad },
      anatX: 0, anatY: 0, x: 0, y: 0, z: ((idx % 7) - 3) * 42,
      content: cleanBody
    };
    this.state.entries.push(entry);

    if (!_skipSpawn) {
      for (const target of this.extractWikiLinks(cleanBody).slice(0, 6)) {
        if (!this.getByTitle(target)) {
          await this.capture({
            title: target, content: `### ${target}\nAuto-linked from [[${cleanTitle}]].`,
            pillar: entry.pillar, folder: entry.folder, spaceId: entry.spaceId,
            speakerRole: 'assistant', author: 'Terrarium', source: 'wikilink_spawn',
            tags: ['auto-linked'], actor: 'system', _skipSpawn: true, _skipUndo: true
          });
        }
      }
    }

    this.recomputeAnatomy();
    this.logAudit(actor, safety.healthQuarantine ? 'CAPTURE_QUARANTINED' : 'CAPTURE_SEALED', `${id} (${cleanTitle})`);
    this.save();
    return entry;
  }

  async commitVersion(id, patch, actor = 'user') {
    const e = this.getById(id);
    if (!e) return null;
    const nextTitle = typeof patch.title === 'string' && patch.title.trim() ? patch.title.trim() : e.title;
    const nextBody = typeof patch.content === 'string' ? patch.content : e.content;
    const safety = inspectSafety(nextTitle + '\n' + nextBody, this.state.settings.excludedTerms);
    if (safety.blocked) {
      this.logAudit(actor, 'DLP_BLOCKED', 'Blocked edit: ' + safety.reason);
      this.save();
      throw new Error(`Blocked by Privacy Firewall (${safety.reason}).`);
    }
    this.pushUndo(`Edit v${e.version + 1}: ${e.title}`);

    const ts = new Date().toISOString();
    const nv = e.version + 1;
    const role = ['human', 'assistant', 'other'].includes(patch.speakerRole) ? patch.speakerRole : e.speakerRole;
    const cd = await digest(nextBody);
    const block = await this.appendBlock('VERSION', e.id, nv, ts, role, cd.hex, cd.algo);

    e.title = nextTitle;
    e.content = nextBody;
    e.version = nv;
    e.timestamp = ts;
    e.speakerRole = role;
    if (patch.type) e.type = patch.type;
    if (typeof patch.author === 'string') e.author = patch.author;
    if (typeof patch.folder === 'string' && patch.folder.trim()) {
      e.folder = safety.healthQuarantine ? '99-Health-Quarantine' : patch.folder.trim();
    }
    if (PILLAR_COLORS[patch.pillar]) { e.pillar = patch.pillar; e.pillarColor = PILLAR_COLORS[patch.pillar]; }
    if (patch.spaceId) e.spaceId = patch.spaceId;
    if (Array.isArray(patch.tags)) e.tags = [...new Set(patch.tags.filter(Boolean))];
    e.hashAlgo = cd.algo;
    e.prevHash = block.prevHash;
    e.entryHash = block.blockHash;
    e.contentHash = cd.hex;
    e.quarantineAutoSort = safety.healthQuarantine;
    e.versions.push({ version: nv, timestamp: ts, prevHash: block.prevHash, entryHash: block.blockHash, contentHash: cd.hex, hashAlgo: cd.algo, content: nextBody });
    this.logAudit(actor, 'VERSION_COMMITTED', `${e.id} -> v${nv}`);
    this.save();
    return e;
  }

  async archive(id) {
    const e = this.getById(id);
    if (!e || e.archived) return false;
    this.pushUndo('Archive: ' + e.title);
    e.archived = true;
    const cd = await digest('ARCHIVE:' + e.id + ':' + e.version);
    await this.appendBlock('ARCHIVE', e.id, e.version, new Date().toISOString(), 'human', cd.hex, cd.algo);
    this.recomputeAnatomy();
    this.logAudit('user', 'ENTRY_ARCHIVED', `${e.id} (${e.title})`);
    this.save();
    return true;
  }

  markReviewed(id) {
    const e = this.getById(id);
    if (!e) return false;
    e.reviewed = !e.reviewed;
    this.save();
    return e.reviewed;
  }

  togglePrivate(id) {
    const e = this.getById(id);
    if (!e) return false;
    this.pushUndo('Toggle Privacy: ' + e.title);
    e.privateLocked = !e.privateLocked;
    this.logAudit('user', 'PRIVACY_TOGGLE', `${e.id} -> ${e.privateLocked}`);
    this.save();
    return e.privateLocked;
  }

  prepareOts(id) {
    const e = this.getById(id);
    if (!e) return null;
    e.otsReceipt = `ots-pending:${new Date().toISOString().slice(0, 10)}:${e.entryHash.slice(0, 16)}`;
    this.logAudit('user', 'OTS_PREPARED', e.id);
    this.save();
    return e.otsReceipt;
  }

  createSpace(name, e2ee) {
    const clean = String(name || '').trim();
    if (!clean) throw new Error('Enter a Space name.');
    const id = clean.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24) || ('sp-' + Date.now().toString(36));
    if (this.state.spaces.some((s) => s.id === id)) throw new Error('Space already exists.');
    this.pushUndo('Create Space: ' + clean);
    this.state.spaces.push({ id, name: clean + (e2ee ? ' [E2EE]' : ''), e2ee: Boolean(e2ee) });
    this.logAudit('user', 'SPACE_CREATED', id);
    this.save();
    return id;
  }

  purgeOthers() {
    const others = this.getActive().filter((e) => e.speakerRole === 'other');
    if (!others.length) return 0;
    this.pushUndo(`Purge Others (${others.length})`);
    for (const e of others) e.archived = true;
    this.recomputeAnatomy();
    this.logAudit('user', 'PURGED_OTHERS', `Archived ${others.length} external speaker notes.`);
    this.save();
    return others.length;
  }

  autoTagAll() {
    let added = 0;
    this.pushUndo('Auto-tag entries');
    for (const e of this.getActive()) {
      const hay = (e.title + ' ' + e.content).toLowerCase();
      for (const [tag, words] of Object.entries(this.state.tagRules || {})) {
        if (!e.tags.includes(tag) && words.some((w) => hay.includes(w.toLowerCase()))) {
          e.tags.push(tag);
          added++;
        }
      }
    }
    this.logAudit('user', 'AUTO_TAG', `Added ${added} tags.`);
    this.save();
    return added;
  }

  autoOrganizeFolders() {
    const map = { capture: '01-Capture', record: '02-Record', privacy: '03-Privacy', brain: '04-SecondBrain', living: '05-Projects', spaces: '06-Spaces' };
    let moved = 0;
    this.pushUndo('Auto-organize folders');
    for (const e of this.getActive()) {
      if (e.quarantineAutoSort) continue;
      const target = map[e.pillar] || '01-Capture';
      if (e.folder !== target) { e.folder = target; moved++; }
    }
    this.logAudit('user', 'AUTO_ORGANIZE', `Moved ${moved} entries.`);
    this.save();
    return moved;
  }

  async verifyChain() {
    const c = this.state.ledgerChain;
    for (let i = 0; i < c.length; i++) {
      const b = c[i];
      const expectedPrev = i === 0 ? '0'.repeat(64) : c[i - 1].blockHash;
      if (b.prevHash !== expectedPrev) return { valid: false, at: 'block#' + i, reason: 'PREV_LINK_BROKEN' };
      const payload = JSON.stringify({ seq: b.seq, type: b.type, entryId: b.entryId, version: b.version, timestamp: b.timestamp, speakerRole: b.speakerRole, contentHash: b.contentHash, prevHash: b.prevHash });
      const check = await digest(payload, b.hashAlgo);
      if (check.hex !== b.blockHash) return { valid: false, at: 'block#' + i, reason: 'BLOCK_HASH_MISMATCH' };
    }
    for (const e of this.getActive()) {
      const check = await digest(e.content, e.hashAlgo);
      if (check.hex !== e.contentHash) return { valid: false, at: e.id, reason: 'CONTENT_HASH_MISMATCH' };
    }
    return { valid: true, blocks: c.length, active: this.getActive().length, head: this.getHeadHash() };
  }

  async verifyProofBundle(rawJson) {
    const p = JSON.parse(String(rawJson || ''));
    const cd = await digest(p.exactContentBytes, p.hashAlgorithm);
    const contentMatch = cd.hex === p.contentHash;
    let chainMatch = true;
    const blocks = Array.isArray(p.entryChainBlocks) ? p.entryChainBlocks : [];
    for (const b of blocks) {
      const payload = JSON.stringify({ seq: b.seq, type: b.type, entryId: b.entryId, version: b.version, timestamp: b.timestamp, speakerRole: b.speakerRole, contentHash: b.contentHash, prevHash: b.prevHash });
      const check = await digest(payload, b.hashAlgo);
      if (check.hex !== b.blockHash) chainMatch = false;
    }
    return { contentMatch, chainMatch, algo: p.hashAlgorithm, title: p.title, blocksChecked: blocks.length };
  }

  exportProof(id) {
    const e = this.getById(id) || this.getActive()[0];
    if (!e) return null;
    return JSON.stringify({
      schema: 'terrarium-proof-v4',
      exportedAt: new Date().toISOString(),
      hashAlgorithm: e.hashAlgo,
      entryId: e.id, title: e.title, version: e.version, speakerRole: e.speakerRole,
      timestamp: e.timestamp, contentHash: e.contentHash, entryHash: e.entryHash, prevHash: e.prevHash,
      openTimestampsCommitment: e.otsReceipt || 'unanchored',
      ledgerHeadHash: this.getHeadHash(),
      entryChainBlocks: this.state.ledgerChain.filter((b) => b.entryId === e.id),
      exactContentBytes: e.content
    }, null, 2);
  }

  search(query, { spaceFilter = 'all', includePrivate = true, days = 'all' } = {}) {
    const q = String(query || '').trim().toLowerCase();
    const cutoff = days === 'all' ? 0 : Date.now() - Number(days) * DAY_MS;
    const pool = this.getActive().filter((e) => {
      if (spaceFilter !== 'all' && e.spaceId !== spaceFilter) return false;
      if (!includePrivate && e.privateLocked) return false;
      if (cutoff && Date.parse(e.timestamp) < cutoff) return false;
      return true;
    });
    if (!q) return pool.map((entry) => ({ entry, score: 1 }));
    const terms = q.split(/\s+/).filter(Boolean);
    const out = [];
    for (const e of pool) {
      const hay = `${e.title} ${e.content} ${e.tags.join(' ')} ${e.folder} ${e.pillar} ${e.speakerRole} ${e.type}`.toLowerCase();
      let score = trigramSim(q, e.title + ' ' + e.content) * 3;
      for (const term of terms) {
        if (e.title.toLowerCase().includes(term)) score += 4;
        if (e.tags.some((t) => t.toLowerCase().includes(term))) score += 3;
        if (e.folder.toLowerCase().includes(term) || e.pillar.toLowerCase().includes(term)) score += 2;
        if (hay.includes(term)) score += 1.2;
      }
      if (score > 0.35) out.push({ entry: e, score });
    }
    return out.sort((a, b) => b.score - a.score);
  }

  buildLivingFiles() {
    const groups = new Map();
    for (const e of this.getActive()) {
      if (e.quarantineAutoSort) continue;
      if (!groups.has(e.folder)) groups.set(e.folder, []);
      groups.get(e.folder).push(e);
    }
    return [...groups.entries()].sort().map(([folder, items]) => ({
      folder,
      items: items.map((e) => ({
        id: e.id,
        title: e.title,
        hash: e.entryHash.slice(0, 10),
        summary: e.content.split('\n').map((l) => l.replace(/^#+\s*/, '').trim()).find((l) => l && l !== e.title) || e.title
      }))
    }));
  }

  auditResume(text) {
    const lines = String(text || '').split('\n').map((l) => l.replace(/^[-*•]\s*/, '').trim()).filter((l) => l.length > 8 && !l.startsWith('#'));
    const active = this.getActive();
    return lines.map((claim) => {
      const kws = claim.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
      const matches = active.filter((e) => {
        const hay = `${e.title} ${e.content} ${e.tags.join(' ')}`.toLowerCase();
        return kws.filter((kw) => hay.includes(kw)).length >= Math.min(2, Math.max(1, kws.length));
      });
      return { claim, backed: matches.length > 0, cites: matches.map((m) => ({ id: m.id, title: m.title, hash: m.entryHash.slice(0, 10) })) };
    });
  }

  toMarkdown(e) {
    return `---\nid: ${e.id}\ntitle: "${e.title.replace(/"/g, '\\"')}"\npillar: ${e.pillar}\ntype: ${e.type}\nfolder: ${e.folder}\nspace: ${e.spaceId}\nspeaker: ${e.speakerRole}\ntags: [${e.tags.join(', ')}]\nversion: ${e.version}\nhash: ${e.entryHash}\n---\n\n${e.content}\n`;
  }

  compileContext() {
    const pub = this.getActive().filter((e) => !e.privateLocked);
    return [
      `# TERRARIUM MASTER CONTEXT (${STORE_VERSION})`,
      `- Public Active Entries: ${pub.length} (Private & Archived excluded)`,
      `- Ledger Blocks: ${this.state.ledgerChain.length}`,
      `- Ledger Head: \`${this.getHeadHash()}\``,
      '',
      ...pub.map((e) => `## ${e.title} [${e.id} | v${e.version} | ${e.speakerRole} | ${e.spaceId}]\n${e.content}`)
    ].join('\n\n');
  }

  exportSpaceEntries(spaceId) {
    return this.getActive().filter((e) => e.spaceId === spaceId);
  }

  async importSpaceEntries(spaceId, list) {
    let count = 0;
    for (const item of list || []) {
      await this.capture({
        title: item.title, content: item.content, pillar: item.pillar || 'spaces',
        type: item.type || 'note', folder: item.folder || '06-Spaces',
        spaceId, speakerRole: item.speakerRole || 'human', author: item.author || 'E2EE Peer',
        source: 'e2ee_import', tags: item.tags || ['e2ee'], actor: 'e2ee', _skipSpawn: true
      });
      count++;
    }
    return count;
  }

  async setGatePasscode(pass) {
    if (!pass) { this.state.settings.gatePasscodeHash = null; }
    else { this.state.settings.gatePasscodeHash = await hashPasscode(pass); }
    this.save();
  }

  async checkGatePasscode(pass) {
    if (!this.state.settings.gatePasscodeHash) return true;
    return (await hashPasscode(pass)) === this.state.settings.gatePasscodeHash;
  }

  async handleMcpRpc(req) {
    const { id = 1, method, params = {} } = req || {};
    if (this.state.settings.noAiMode) return { jsonrpc: '2.0', id, error: { code: -32001, message: 'NO_AI_MODE_ACTIVE' } };
    if (!this.state.settings.assistantGateUnlocked) return { jsonrpc: '2.0', id, error: { code: -32001, message: 'GATE_LOCKED' } };
    if (method === 'tools/list') {
      return { jsonrpc: '2.0', id, result: { tools: ['terrarium_search', 'terrarium_capture', 'terrarium_living_files', 'terrarium_undo'] } };
    }
    if (method === 'tools/call') {
      const { name, arguments: args = {} } = params;
      if (name === 'terrarium_search') {
        const hits = this.search(args.query || '', { includePrivate: false });
        this.logAudit('mcp', 'MCP_SEARCH', args.query || '*');
        this.save();
        return { jsonrpc: '2.0', id, result: hits.slice(0, 6).map((h) => ({ id: h.entry.id, title: h.entry.title, hash: h.entry.entryHash.slice(0, 12) })) };
      }
      if (name === 'terrarium_capture') {
        const created = await this.capture({ title: args.title || 'Assistant Note', content: args.content || '', speakerRole: 'assistant', source: 'mcp', tags: ['mcp'], actor: 'mcp' });
        return { jsonrpc: '2.0', id, result: { id: created.id, hash: created.entryHash } };
      }
      if (name === 'terrarium_living_files') return { jsonrpc: '2.0', id, result: this.buildLivingFiles() };
      if (name === 'terrarium_undo') return { jsonrpc: '2.0', id, result: { reverted: this.undo() } };
    }
    return { jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found' } };
  }

  exportJson() { return JSON.stringify(this.state, null, 2); }

  importJson(raw) {
    const parsed = JSON.parse(String(raw || ''));
    if (!parsed || !Array.isArray(parsed.entries) || !parsed.entries.length) throw new Error('Invalid Terrarium vault JSON.');
    this.pushUndo('Import Vault JSON');
    this.state = { ...this.state, ...parsed, version: STORE_VERSION };
    this.recomputeAnatomy();
    this.logAudit('user', 'VAULT_IMPORTED', `Imported ${parsed.entries.length} entries.`);
    this.save();
    return parsed.entries.length;
  }
}
