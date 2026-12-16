import { GraphStore, ARCHETYPES, STATUS_OPTIONS } from './store.js';
import { SpatialPhysicsEngine } from './physics.js';
import { BioluminescentCanvasRenderer } from './renderer.js';
import { AI_PROVIDER_PRESETS, queryAiCoDesigner } from './ai-agent.js';
import { initLegalAndChangelog } from './changelog.js';

const TRUNK_HEX_MAP = {
  NW: '#a855f7',
  NE: '#818cf8',
  W: '#f43f5e',
  SW: '#10b981',
  S: '#06b6d4',
  SE: '#f59e0b',
  SOMA: '#f59e0b'
};

function getNodeTrunkHex(node, store) {
  if (!node || (node.depth || 0) === 0) return TRUNK_HEX_MAP.SOMA;
  let cursor = node;
  const visited = new Set([cursor.id]);
  while (cursor && cursor.parentId) {
    const parent = store.nodeMap.get(cursor.parentId);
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
      return '<span class="wiki-chip" data-wiki-target="' + label + '">[[' + label + ']]</span>';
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
    this.store = new GraphStore();
    this.physics = new SpatialPhysicsEngine(this.store);
    this.canvas = document.getElementById('graphCanvas');

    this.selectedNodeId = null;
    this.editorMode = 'write';
    this.contextScope = 'full';
    this.aiChatHistory = [];
    this.isAiBusy = false;
    this.acSelectedIndex = 0;
    this.acMatches = [];

    this.legalApi = initLegalAndChangelog();

    this.renderer = new BioluminescentCanvasRenderer(this.canvas, this.store, this.physics, {
      onSelectNode: (nodeId) => this.selectNode(nodeId, { openStudio: true, focus: false }),
      onNodeMoved: () => this.store.saveToStorage()
    });

    this.bindHudEvents();
    this.bindStudioEvents();
    this.bindAiDrawerEvents();
    this.bindContextPackEvents();
    this.bindSettingsEvents();
    this.bindGlobalShortcuts();

    this.syncLayoutButtons();
    this.updateTelemetryAndHistory();

    const rootNode = this.store.getNodeByTitle('Cxrpos Core') || this.store.vault.nodes[0];
    if (rootNode) {
      this.selectNode(rootNode.id, { openStudio: false, focus: false });
    }

    this.renderer.fitOverview();
    this.renderer.start();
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

    if (countNodesEl) countNodesEl.textContent = String(this.store.vault.nodes.length);
    if (countLinksEl) countLinksEl.textContent = String(this.store.links.length);
    if (btnUndo) btnUndo.disabled = !this.store.canUndo();
    if (btnRedo) btnRedo.disabled = !this.store.canRedo();
  }

  syncLayoutButtons() {
    const mode = this.physics.layoutMode;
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
    const node = this.store.getNodeById(nodeId);
    if (!node) return;

    this.selectedNodeId = node.id;
    this.renderer.selectedNodeId = node.id;

    const aiTargetEl = document.getElementById('aiTargetNodeName');
    if (aiTargetEl) aiTargetEl.textContent = node.title;

    if (openStudio) {
      document.getElementById('studioDrawer')?.classList.add('open');
    }

    this.populateStudioDrawer(node);

    if (focus) {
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
    if (metaEl) metaEl.textContent = 'DEPTH ' + (node.depth || 0) + ' · ' + (node.archetype || 'SYS');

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

  refreshSynapseChips(nodeId) {
    const { outgoing, incoming } = this.store.getNeighbors(nodeId);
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
      if (!searchDropdown) return;
      const q = String(query || '').trim().toLowerCase();
      if (!q) {
        searchDropdown.classList.remove('open');
        searchDropdown.innerHTML = '';
        return;
      }

      const matches = this.store.vault.nodes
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

      if (!this.store.getNodeByTitle(query.trim())) {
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
        this.renderer.burstNodePulses(item.dataset.nodeId);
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
        this.physics.setLayoutMode(btn.dataset.layout);
        this.store.saveToStorage();
        this.syncLayoutButtons();
        this.renderer.fitOverview();
      });
    });

    document.getElementById('btnFitGraph')?.addEventListener('click', () => {
      this.renderer.fitOverview();
    });

    document.getElementById('btnUndo')?.addEventListener('click', () => {
      if (this.store.undo()) {
        this.physics.syncSpineChains();
        this.updateTelemetryAndHistory();
        if (this.selectedNodeId) {
          const current =
            this.store.getNodeById(this.selectedNodeId) || this.store.vault.nodes[0];
          if (current) this.selectNode(current.id, { openStudio: this.isStudioOpen(), focus: false });
        }
        this.showToast('Undo applied');
      }
    });

    document.getElementById('btnRedo')?.addEventListener('click', () => {
      if (this.store.redo()) {
        this.physics.syncSpineChains();
        this.updateTelemetryAndHistory();
        if (this.selectedNodeId) {
          const current =
            this.store.getNodeById(this.selectedNodeId) || this.store.vault.nodes[0];
          if (current) this.selectNode(current.id, { openStudio: this.isStudioOpen(), focus: false });
        }
        this.showToast('Redo applied');
      }
    });

    document.getElementById('btnSpawnNode')?.addEventListener('click', () => {
      const num = this.store.vault.nodes.length + 1;
      this.spawnConnectedNode('System Module ' + num);
    });
  }

  spawnConnectedNode(title) {
    this.store.pushHistory();
    const parent =
      (this.selectedNodeId && this.store.getNodeById(this.selectedNodeId)) ||
      this.store.vault.nodes[0];

    const created = this.store.createNode({
      title,
      parentId: parent ? parent.id : null,
      archetype: parent && parent.depth > 0 ? parent.archetype : 'SYS',
      status: 'Planned',
      engine: parent ? parent.engine : ''
    });

    if (parent) {
      this.store.linkNodes(parent.id, created.id);
    }

    this.physics.syncSpineChains();
    this.updateTelemetryAndHistory();
    this.renderer.burstNodePulses(created.id);
    this.selectNode(created.id, { openStudio: true, focus: true });
    this.showToast('Spawned [[' + created.title + ']]');
  }

  bindStudioEvents() {
    document.getElementById('btnCloseStudioDrawer')?.addEventListener('click', () => {
      document.getElementById('studioDrawer')?.classList.remove('open');
    });

    document.getElementById('btnTogglePinNode')?.addEventListener('click', () => {
      if (!this.selectedNodeId) return;
      const isPinned = this.store.togglePinNode(this.selectedNodeId);
      const node = this.store.getNodeById(this.selectedNodeId);
      if (node) this.populateStudioDrawer(node);
      this.updateTelemetryAndHistory();
      this.showToast(isPinned ? 'Node pinned manually' : 'Node unpinned');
    });

    document.getElementById('btnDeleteNode')?.addEventListener('click', () => {
      if (!this.selectedNodeId) return;
      if (this.store.vault.nodes.length <= 1) {
        this.showToast('Cannot delete the final Soma root node');
        return;
      }
      const victim = this.store.getNodeById(this.selectedNodeId);
      const nextId = victim?.parentId || this.store.vault.nodes[0]?.id;
      if (this.store.deleteNode(this.selectedNodeId)) {
        this.physics.syncSpineChains();
        this.updateTelemetryAndHistory();
        const fallback = this.store.getNodeById(nextId) || this.store.vault.nodes[0];
        if (fallback) {
          this.selectNode(fallback.id, { openStudio: true, focus: true });
        }
        this.showToast('Deleted node');
      }
    });

    const titleInput = document.getElementById('studioTitleInput');
    titleInput?.addEventListener('change', (e) => {
      if (!this.selectedNodeId) return;
      const updated = this.store.updateNode(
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
      if (!btn || !this.selectedNodeId) return;
      const updated = this.store.updateNode(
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
      if (!btn || !this.selectedNodeId) return;
      const updated = this.store.updateNode(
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
      if (!this.selectedNodeId) return;
      this.store.updateNode(
        this.selectedNodeId,
        { engine: e.target.value },
        { recordHistory: true, autoCreateWikiLinks: false }
      );
      this.updateTelemetryAndHistory();
    });

    document.getElementById('studioTagsInput')?.addEventListener('change', (e) => {
      if (!this.selectedNodeId) return;
      const tags = e.target.value
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      this.store.updateNode(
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

      if (this.selectedNodeId) {
        const updated = this.store.updateNode(
          this.selectedNodeId,
          { content: nextValue },
          { recordHistory: true, autoCreateWikiLinks: true }
        );
        if (updated) {
          this.physics.syncSpineChains();
          this.refreshMarkdownPreview(nextValue);
          this.refreshSynapseChips(updated.id);
          this.updateTelemetryAndHistory();
        }
      }
    };

    mdInput?.addEventListener('input', () => {
      if (!this.selectedNodeId) return;
      const val = mdInput.value;

      // Live preview and non-spawning save while typing
      this.store.updateNode(
        this.selectedNodeId,
        { content: val },
        { recordHistory: false, autoCreateWikiLinks: false }
      );
      this.refreshMarkdownPreview(val);
      this.refreshSynapseChips(this.selectedNodeId);
      this.physics.syncSpineChains();
      this.updateTelemetryAndHistory();

      // Check for [[WikiLink autocomplete trigger
      const pos = mdInput.selectionStart || 0;
      const before = val.slice(0, pos);
      const match = before.match(/\[\[([^\[\]\r\n]*)$/);
      if (match && acMenu) {
        const query = match[1].toLowerCase();
        this.acMatches = this.store.vault.nodes
          .filter((n) => n.id !== this.selectedNodeId && n.title.toLowerCase().includes(query))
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
      if (!acMenu || !acMenu.classList.contains('open') || this.acMatches.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.acSelectedIndex = (this.acSelectedIndex + 1) % this.acMatches.length;
        acMenu.querySelectorAll('.ac-option').forEach((el, idx) => {
          el.classList.toggle('selected', idx === this.acSelectedIndex);
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.acSelectedIndex =
          (this.acSelectedIndex - 1 + this.acMatches.length) % this.acMatches.length;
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
      if (!this.selectedNodeId) return;
      const beforeCount = this.store.vault.nodes.length;
      const updated = this.store.updateNode(
        this.selectedNodeId,
        { content: mdInput.value },
        { recordHistory: true, autoCreateWikiLinks: true }
      );
      if (updated) {
        this.physics.syncSpineChains();
        this.refreshSynapseChips(updated.id);
        this.updateTelemetryAndHistory();
        const spawnedCount = this.store.vault.nodes.length - beforeCount;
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

    document.getElementById('studioMarkdownPreview')?.addEventListener('click', (e) => {
      const chip = e.target.closest('.wiki-chip');
      if (!chip) return;
      const targetTitle = chip.dataset.wikiTarget;
      let targetNode = this.store.getNodeByTitle(targetTitle);
      if (!targetNode && targetTitle) {
        targetNode = this.store.createNode({
          title: targetTitle,
          parentId: this.selectedNodeId
        });
        this.physics.syncSpineChains();
        this.updateTelemetryAndHistory();
      }
      if (targetNode) {
        this.renderer.burstNodePulses(targetNode.id);
        this.selectNode(targetNode.id, { openStudio: true, focus: true });
      }
    });

    const handleSynapseJump = (e) => {
      const pill = e.target.closest('.synapse-pill');
      if (!pill || !pill.dataset.jumpId) return;
      this.renderer.burstNodePulses(pill.dataset.jumpId);
      this.selectNode(pill.dataset.jumpId, { openStudio: true, focus: true });
    };

    document.getElementById('outgoingLinkChips')?.addEventListener('click', handleSynapseJump);
    document.getElementById('incomingLinkChips')?.addEventListener('click', handleSynapseJump);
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
          '<div class="chat-msg assistant"><strong>CXRPOS Co-Designer</strong> memory cleared. Select any node on the dendritic tree and choose a generator above or send a custom prompt.</div>';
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

    const runAiPrompt = async (rawPrompt) => {
      const prompt = String(rawPrompt || '').trim();
      if (!prompt || this.isAiBusy) return;

      this.isAiBusy = true;
      if (promptInput) promptInput.value = '';
      appendChatBubble('user', escapeHtml(prompt));

      if (telemetryDot) telemetryDot.classList.add('ai');
      if (telemetryStatus) telemetryStatus.textContent = 'AI SYNTHESIZING • CLIENT TLS';

      const activeNode =
        (this.selectedNodeId && this.store.getNodeById(this.selectedNodeId)) ||
        this.store.vault.nodes[0];
      const neighbors = activeNode ? this.store.getNeighbors(activeNode.id).all : [];

      try {
        const result = await queryAiCoDesigner({
          prompt,
          activeNode,
          neighborNodes: neighbors,
          history: this.aiChatHistory,
          aiConfig: this.store.vault.settings.ai
        });

        this.aiChatHistory.push({ role: 'user', content: prompt });
        this.aiChatHistory.push({ role: 'assistant', content: result.reply });

        let bannerHtml = '';
        if (
          Array.isArray(result.actions) &&
          result.actions.length > 0 &&
          this.store.vault.settings.ai.autoSpawn
        ) {
          const applied = this.store.applyAiActions(
            result.actions,
            activeNode ? activeNode.id : null
          );
          this.physics.syncSpineChains();
          this.updateTelemetryAndHistory();

          if (applied.created.length > 0) {
            const newest = applied.created[applied.created.length - 1];
            this.renderer.burstNodePulses(newest.id);
            this.selectNode(newest.id, { openStudio: true, focus: true });
          } else if (activeNode) {
            this.populateStudioDrawer(activeNode);
          }

          const totalOps =
            applied.created.length + applied.updated.length + applied.linked.length;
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

        appendChatBubble('assistant', renderSafeMarkdown(result.reply) + bannerHtml);
      } catch (err) {
        appendChatBubble(
          'assistant',
          '<strong>Connection Notice:</strong> ' + escapeHtml(err?.message || 'Request failed.')
        );
      } finally {
        this.isAiBusy = false;
        if (telemetryDot) telemetryDot.classList.remove('ai');
        if (telemetryStatus) telemetryStatus.textContent = 'LOCAL-FIRST • ZERO-TELEMETRY';
      }
    };

    document.getElementById('btnSendAiPrompt')?.addEventListener('click', () => {
      runAiPrompt(promptInput?.value || '');
    });

    promptInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        runAiPrompt(promptInput.value);
      }
    });

    document.getElementById('aiPresetGrid')?.addEventListener('click', (e) => {
      const chip = e.target.closest('.preset-chip');
      if (!chip || !chip.dataset.prompt) return;
      runAiPrompt(chip.dataset.prompt);
    });
  }

  bindContextPackEvents() {
    const modal = document.getElementById('contextPackModal');
    const textarea = document.getElementById('contextPackTextarea');
    const tokenBadge = document.getElementById('contextTokenBadge');

    const refreshContextPack = () => {
      const compiled = this.store.compileMasterContext({
        scope: this.contextScope,
        focusNodeId: this.selectedNodeId
      });
      if (textarea) textarea.value = compiled.markdown;
      if (tokenBadge) {
        tokenBadge.textContent =
          '~' + compiled.estimatedTokens.toLocaleString() + ' tokens (' + compiled.nodeCount + ' nodes)';
      }
    };

    document.getElementById('btnOpenContextPack')?.addEventListener('click', () => {
      refreshContextPack();
      modal?.classList.add('open');
    });

    document.getElementById('btnCloseContextPack')?.addEventListener('click', () => {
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

    document.getElementById('btnCopyContextPack')?.addEventListener('click', () => {
      if (!textarea) return;
      navigator.clipboard.writeText(textarea.value).then(() => {
        this.showToast('Copied MASTER_CONTEXT.md to clipboard');
      });
    });

    document.getElementById('btnDownloadContextPack')?.addEventListener('click', () => {
      if (!textarea) return;
      const blob = new Blob([textarea.value], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'MASTER_CONTEXT.md';
      a.click();
      URL.revokeObjectURL(url);
      this.showToast('Downloaded MASTER_CONTEXT.md');
    });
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

    const auraInput = document.getElementById('setOpticAura');
    const lblAura = document.getElementById('lblOpticAura');
    const tendrilInput = document.getElementById('setOpticTendril');
    const lblTendril = document.getElementById('lblOpticTendril');
    const packetInput = document.getElementById('setOpticPacket');
    const lblPacket = document.getElementById('lblOpticPacket');
    const repulseInput = document.getElementById('setOpticRepulsion');
    const lblRepulse = document.getElementById('lblOpticRepulsion');

    const syncSettingsForm = () => {
      const { ai, optics } = this.store.vault.settings;
      if (providerSel) providerSel.value = ai.provider || 'anthropic';
      if (modelInput) modelInput.value = ai.model || '';
      if (keyInput) keyInput.value = ai.apiKey || '';
      if (endpointInput) endpointInput.value = ai.baseUrl || '';
      if (tempInput) tempInput.value = String(ai.temperature ?? 0.65);
      if (lblTemp) lblTemp.textContent = Number(ai.temperature ?? 0.65).toFixed(2);
      if (autoSpawnCheck) autoSpawnCheck.checked = Boolean(ai.autoSpawn);

      if (auraInput) auraInput.value = String(optics.auraScale ?? 1.30);
      if (lblAura) lblAura.textContent = Number(optics.auraScale ?? 1.30).toFixed(2);
      if (tendrilInput) tendrilInput.value = String(optics.tendrilOpacity ?? 0.82);
      if (lblTendril) lblTendril.textContent = Number(optics.tendrilOpacity ?? 0.82).toFixed(2);
      if (packetInput) packetInput.value = String(optics.packetSpeed ?? 1.10);
      if (lblPacket) lblPacket.textContent = Number(optics.packetSpeed ?? 1.10).toFixed(2);
      if (repulseInput) repulseInput.value = String(optics.repulsionForce ?? 900);
      if (lblRepulse) lblRepulse.textContent = String(optics.repulsionForce ?? 900);

      const autoStatusEl = document.getElementById('aiAutoSpawnStatus');
      if (autoStatusEl) {
        autoStatusEl.textContent = ai.autoSpawn ? 'Auto-Spawn ON' : 'Auto-Spawn OFF';
      }
    };

    syncSettingsForm();

    document.getElementById('btnOpenSettings')?.addEventListener('click', () => {
      syncSettingsForm();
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
      this.store.updateSettings({
        ai: {
          provider: providerSel?.value || 'anthropic',
          model: modelInput?.value.trim() || 'claude-sonnet-4-20250514',
          apiKey: keyInput?.value.trim() || '',
          baseUrl: endpointInput?.value.trim() || 'https://api.anthropic.com/v1/messages',
          temperature: Number(tempInput?.value ?? 0.65),
          autoSpawn: Boolean(autoSpawnCheck?.checked)
        },
        optics: {
          auraScale: Number(auraInput?.value ?? 1.30),
          tendrilOpacity: Number(tendrilInput?.value ?? 0.82),
          packetSpeed: Number(packetInput?.value ?? 1.10),
          repulsionForce: Number(repulseInput?.value ?? 900)
        }
      });

      const autoStatusEl = document.getElementById('aiAutoSpawnStatus');
      if (autoStatusEl) {
        autoStatusEl.textContent = this.store.vault.settings.ai.autoSpawn
          ? 'Auto-Spawn ON'
          : 'Auto-Spawn OFF';
      }

      modal?.classList.remove('open');
      this.showToast('Settings saved locally');
    });

    document.getElementById('btnExportJson')?.addEventListener('click', () => {
      const json = this.store.exportVaultJson();
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'cxrpos-vault-v1.0.4.json';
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
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const importedCount = this.store.importVaultJson(String(reader.result || ''));
          this.physics.expandCompactInitialVault();
          this.physics.syncSpineChains();
          this.updateTelemetryAndHistory();
          const root = this.store.vault.nodes[0];
          if (root) this.selectNode(root.id, { openStudio: false, focus: false });
          this.renderer.fitOverview();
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

    document.getElementById('btnResetBlueprint')?.addEventListener('click', () => {
      this.store.resetToBlueprint();
      this.physics.syncSpineChains();
      this.updateTelemetryAndHistory();
      const root = this.store.getNodeByTitle('Cxrpos Core') || this.store.vault.nodes[0];
      if (root) this.selectNode(root.id, { openStudio: false, focus: false });
      this.renderer.fitOverview();
      modal?.classList.remove('open');
      this.showToast('Restored 54-node Game-Dev & Educator Blueprint');
    });

    document.getElementById('btnWipeToRoot')?.addEventListener('click', () => {
      this.store.wipeToRoot();
      this.physics.syncSpineChains();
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
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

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
        this.renderer.fitOverview();
      }
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.cxrposApp = new CxrposApp();
});
