import { initLegalAndChangelog } from './changelog.js';
import {
  DISPLAY_ARCHETYPES,
  STATUS_LIST,
  ENGINE_LIST,
  getPalette,
  GraphStore
} from './store.js';
import { SpatialPhysicsEngine } from './physics.js';
import { BioluminescentCanvasRenderer } from './renderer.js';
import { AI_PROVIDER_PRESETS, queryAiCoDesigner } from './ai-agent.js';

(function bootstrapCxrpos() {
  const legal = initLegalAndChangelog();

  // DOM References
  const canvas = document.getElementById('graphCanvas');
  const countNodesEl = document.getElementById('countNodes');
  const countLinksEl = document.getElementById('countLinks');
  const telemetryDot = document.getElementById('telemetryDot');
  const telemetryStatus = document.getElementById('telemetryStatus');
  const btnUndo = document.getElementById('btnUndo');
  const btnRedo = document.getElementById('btnRedo');

  const quickSearchInput = document.getElementById('quickSearchInput');
  const quickSearchDropdown = document.getElementById('quickSearchDropdown');

  const studioDrawer = document.getElementById('studioDrawer');
  const studioNodeDot = document.getElementById('studioNodeDot');
  const studioNodeMeta = document.getElementById('studioNodeMeta');
  const studioTitleInput = document.getElementById('studioTitleInput');
  const studioArchetypePills = document.getElementById('studioArchetypePills');
  const studioStatusPills = document.getElementById('studioStatusPills');
  const studioEngineSelect = document.getElementById('studioEngineSelect');
  const studioTagsInput = document.getElementById('studioTagsInput');
  const studioEditorContainer = document.getElementById('studioEditorContainer');
  const studioMarkdownInput = document.getElementById('studioMarkdownInput');
  const studioMarkdownPreview = document.getElementById('studioMarkdownPreview');
  const wikiAutocompleteMenu = document.getElementById('wikiAutocompleteMenu');
  const outgoingLinkCount = document.getElementById('outgoingLinkCount');
  const incomingLinkCount = document.getElementById('incomingLinkCount');
  const outgoingLinkChips = document.getElementById('outgoingLinkChips');
  const incomingLinkChips = document.getElementById('incomingLinkChips');
  const btnTogglePinNode = document.getElementById('btnTogglePinNode');
  const btnDeleteNode = document.getElementById('btnDeleteNode');

  const aiDrawer = document.getElementById('aiDrawer');
  const aiTargetNodeName = document.getElementById('aiTargetNodeName');
  const aiAutoSpawnStatus = document.getElementById('aiAutoSpawnStatus');
  const aiChatStream = document.getElementById('aiChatStream');
  const aiUserPrompt = document.getElementById('aiUserPrompt');

  const contextPackModal = document.getElementById('contextPackModal');
  const contextPackTextarea = document.getElementById('contextPackTextarea');
  const contextTokenBadge = document.getElementById('contextTokenBadge');

  const settingsModal = document.getElementById('settingsModal');
  const toastBanner = document.getElementById('toastBanner');

  let selectedNodeId = null;
  let editorMode = 'write';
  let contextScope = 'full';
  let deleteArmed = false;
  let aiBusy = false;
  const aiHistory = [];
  const acState = { open: false, items: [], index: 0, startPos: -1 };

  function showToast(msg) {
    toastBanner.textContent = msg;
    toastBanner.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toastBanner.classList.remove('show'), 2500);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function refreshHudCounters() {
    countNodesEl.textContent = store.vault.nodes.length;
    countLinksEl.textContent = store.links.length;
    btnUndo.disabled = store.undoStack.length === 0;
    btnRedo.disabled = store.redoStack.length === 0;
  }

  // Initialize Store, Physics, and 60 FPS 2D Canvas Renderer
  const store = new GraphStore((reason, affectedId) => {
    refreshHudCounters();
    if (physics.layoutMode === 'radial') {
      physics.computeRadialTargets();
    }
    if (affectedId && renderer) {
      renderer.burstNodePulses(affectedId);
    }
    if (selectedNodeId && !store.nodeMap.has(selectedNodeId)) {
      selectedNodeId = null;
      renderer.selectedNodeId = null;
      studioDrawer.classList.remove('open');
    } else if (selectedNodeId) {
      const current = store.nodeMap.get(selectedNodeId);
      if (current) {
        studioTitleInput.value = current.title;
        studioMarkdownInput.value = current.content || '';
        renderSynapseChips(current);
        if (editorMode !== 'write') renderMarkdownPreview();
      }
    }
    updateAiHeader();
  });

  store.load();

  const physics = new SpatialPhysicsEngine(store);
  const renderer = new BioluminescentCanvasRenderer(canvas, store, physics, {
    onSelectNode: (id) => selectNode(id, true),
    onNodeMoved: (id) => {
      store.persistSoon();
      renderer.burstNodePulses(id);
    }
  });

  refreshHudCounters();
  renderer.start();

  // Select & Inspect Node
  function selectNode(nodeId, animateFocus = false) {
    const node = store.nodeMap.get(nodeId);
    if (!node) return;

    selectedNodeId = node.id;
    renderer.selectedNodeId = node.id;
    deleteArmed = false;
    btnDeleteNode.textContent = 'Delete';

    const pal = getPalette(node.archetype);
    studioNodeDot.style.background = pal.hex;
    studioNodeMeta.textContent = 'DEPTH ' + (node.depth || 0) + ' · ' + node.archetype;

    studioTitleInput.value = node.title;
    studioMarkdownInput.value = node.content || '';
    updatePinButtonUi(node.pinned);

    const tags = Array.isArray(node.tags) ? node.tags : [];
    let engine = '';
    const cleanTags = [];
    tags.forEach((t) => {
      if (t.toLowerCase().startsWith('engine:')) {
        engine = t.slice(7);
      } else {
        cleanTags.push(t);
      }
    });
    studioEngineSelect.value = ENGINE_LIST.includes(engine) ? engine : '';
    studioTagsInput.value = cleanTags.join(', ');

    renderStudioPills(node);
    renderSynapseChips(node);
    if (editorMode !== 'write') renderMarkdownPreview();
    closeAutocomplete();

    studioDrawer.classList.add('open');
    updateAiHeader();

    if (animateFocus) {
      renderer.focusNode(
        node,
        studioDrawer.classList.contains('open'),
        aiDrawer.classList.contains('open')
      );
    }
  }

  function updatePinButtonUi(isPinned) {
    btnTogglePinNode.textContent = isPinned ? 'Pinned' : 'Pin';
    btnTogglePinNode.classList.toggle('active', Boolean(isPinned));
  }

  function renderStudioPills(node) {
    studioArchetypePills.innerHTML = '';
    DISPLAY_ARCHETYPES.forEach((arch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'arch-tag-btn' + (node.archetype === arch ? ' active' : '');
      btn.textContent = arch;
      btn.addEventListener('click', () => {
        store.pushHistory();
        node.archetype = arch;
        node.updatedAt = new Date().toISOString();
        store.persistSoon();
        selectNode(node.id, false);
        renderer.burstNodePulses(node.id);
      });
      studioArchetypePills.appendChild(btn);
    });

    studioStatusPills.innerHTML = '';
    STATUS_LIST.forEach((st) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const active = node.status === st;
      btn.className = 'status-tag-btn' + (active ? (st === 'Bug' ? ' bug' : ' active') : '');
      btn.textContent = st;
      btn.addEventListener('click', () => {
        store.pushHistory();
        node.status = st;
        node.updatedAt = new Date().toISOString();
        store.persistSoon();
        renderStudioPills(node);
      });
      studioStatusPills.appendChild(btn);
    });
  }

  function renderSynapseChips(node) {
    const outgoing = node._outgoingTitles || [];
    const incoming = node._backlinkIds || [];
    outgoingLinkCount.textContent = outgoing.length;
    incomingLinkCount.textContent = incoming.length;

    outgoingLinkChips.innerHTML = '';
    if (outgoing.length === 0) {
      outgoingLinkChips.innerHTML = '<span class="muted-caption">No outgoing [[WikiLinks]]</span>';
    } else {
      outgoing.forEach((title) => {
        const target = store.titleMap.get(title.toLowerCase());
        const pal = target ? getPalette(target.archetype) : { hex: '#71717a' };
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'synapse-pill';
        const dotEl = document.createElement('span');
        dotEl.className = 'dot';
        dotEl.style.background = pal.hex;
        const labelEl = document.createElement('span');
        labelEl.textContent = title;
        pill.appendChild(dotEl);
        pill.appendChild(labelEl);
        pill.addEventListener('click', () => resolveWikiLink(title));
        outgoingLinkChips.appendChild(pill);
      });
    }

    incomingLinkChips.innerHTML = '';
    if (incoming.length === 0) {
      incomingLinkChips.innerHTML = '<span class="muted-caption">No incoming backlinks</span>';
    } else {
      incoming.forEach((id) => {
        const src = store.nodeMap.get(id);
        if (!src) return;
        const pal = getPalette(src.archetype);
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'synapse-pill';
        const dotEl = document.createElement('span');
        dotEl.className = 'dot';
        dotEl.style.background = pal.hex;
        const labelEl = document.createElement('span');
        labelEl.textContent = src.title;
        pill.appendChild(dotEl);
        pill.appendChild(labelEl);
        pill.addEventListener('click', () => {
          renderer.burstNodePulses(src.id);
          selectNode(src.id, true);
        });
        incomingLinkChips.appendChild(pill);
      });
    }
  }

  function resolveWikiLink(rawTitle) {
    const clean = String(rawTitle || '').trim();
    if (!clean) return;
    let target = store.titleMap.get(clean.toLowerCase());
    if (!target) {
      target = store.createNode({ title: clean, parentId: selectedNodeId });
      showToast('Sprouted linked system "' + target.title + '"');
    } else {
      renderer.burstNodePulses(target.id);
    }
    selectNode(target.id, true);
  }

  // XSS-Safe Markdown Rendering (Sanitizes all raw HTML entities prior to token expansion)
  function renderMarkdownPreview() {
    const node = store.nodeMap.get(selectedNodeId);
    if (!node) return;

    const lines = String(node.content || '').split('\n');
    let html = '';
    let inFence = false;
    let fenceBuf = [];
    let listType = null;
    const wikiChipTargets = [];

    const closeList = () => {
      if (listType) {
        html += '</' + listType + '>';
        listType = null;
      }
    };

    const formatInline = (rawText) => {
      const codeTokens = [];
      // 1. Escape all HTML characters first so user input can never inject tags or event handlers
      let out = escapeHtml(rawText);

      // 2. Isolate inline code spans before applying bold/italic/wikilink transforms
      out = out.replace(/`([^`\n]+)`/g, (_, body) => {
        const key = '@@CODE_' + codeTokens.length + '@@';
        codeTokens.push('<code>' + body + '</code>');
        return key;
      });

      out = out.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
      out = out.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');

      // 3. Replace [[WikiLinks]] with indexed safe buttons (raw title stored in JS array, never interpolated unescaped)
      out = out.replace(/\[\[([^\[\]\n]+)\]\]/g, (_, escapedLinkName) => {
        const unescapedName = escapedLinkName
          .replace(/&#39;/g, "'")
          .replace(/&quot;/g, '"')
          .replace(/&gt;/g, '>')
          .replace(/&lt;/g, '<')
          .replace(/&amp;/g, '&')
          .trim();
        const chipIdx = wikiChipTargets.length;
        wikiChipTargets.push(unescapedName);
        return '<span class="wiki-chip" data-wiki-idx="' + chipIdx + '">[[' + escapedLinkName.trim() + ']]</span>';
      });

      codeTokens.forEach((tok, i) => {
        out = out.replace('@@CODE_' + i + '@@', tok);
      });
      return out;
    };

    lines.forEach((line) => {
      if (line.trim().startsWith('```')) {
        if (!inFence) {
          closeList();
          inFence = true;
          fenceBuf = [];
        } else {
          html += '<pre><code>' + escapeHtml(fenceBuf.join('\n')) + '</code></pre>';
          inFence = false;
        }
        return;
      }
      if (inFence) {
        fenceBuf.push(line);
        return;
      }

      const trimmed = line.trim();
      if (!trimmed) {
        closeList();
        return;
      }

      if (trimmed.startsWith('### ')) {
        closeList();
        html += '<h3>' + formatInline(trimmed.slice(4)) + '</h3>';
      } else if (trimmed.startsWith('## ')) {
        closeList();
        html += '<h2>' + formatInline(trimmed.slice(3)) + '</h2>';
      } else if (trimmed.startsWith('# ')) {
        closeList();
        html += '<h1>' + formatInline(trimmed.slice(2)) + '</h1>';
      } else if (/^[-*]\s+/.test(trimmed)) {
        if (listType !== 'ul') {
          closeList();
          html += '<ul>';
          listType = 'ul';
        }
        html += '<li>' + formatInline(trimmed.replace(/^[-*]\s+/, '')) + '</li>';
      } else if (/^\d+\.\s+/.test(trimmed)) {
        if (listType !== 'ol') {
          closeList();
          html += '<ol>';
          listType = 'ol';
        }
        html += '<li>' + formatInline(trimmed.replace(/^\d+\.\s+/, '')) + '</li>';
      } else {
        closeList();
        html += '<p>' + formatInline(trimmed) + '</p>';
      }
    });

    closeList();
    if (inFence) {
      html += '<pre><code>' + escapeHtml(fenceBuf.join('\n')) + '</code></pre>';
    }

    studioMarkdownPreview.innerHTML =
      html || '<p class="muted-caption">Empty system spec. Switch to Write mode to author notes.</p>';

    studioMarkdownPreview.querySelectorAll('.wiki-chip').forEach((el) => {
      const idx = Number(el.dataset.wikiIdx);
      const targetTitle = wikiChipTargets[idx];
      if (targetTitle) {
        el.addEventListener('click', () => resolveWikiLink(targetTitle));
      }
    });
  }

  // [[WikiLink]] Autocomplete
  function checkWikiAutocomplete() {
    const pos = studioMarkdownInput.selectionStart;
    const before = studioMarkdownInput.value.slice(0, pos);
    const match = /\[\[([^\[\]\n]*)$/.exec(before);
    if (!match) {
      closeAutocomplete();
      return;
    }

    const query = match[1].trim().toLowerCase();
    const matches = store.vault.nodes
      .filter((n) => n.id !== selectedNodeId && n.title.toLowerCase().includes(query))
      .slice(0, 6);

    const items = matches.map((n) => ({ create: false, node: n, label: n.title }));
    if (query && !store.titleMap.has(query)) {
      items.push({ create: true, rawTitle: match[1].trim(), label: '+ Sprout "' + match[1].trim() + '"' });
    }

    if (items.length === 0) {
      closeAutocomplete();
      return;
    }

    acState.open = true;
    acState.items = items;
    acState.index = 0;
    acState.startPos = pos - match[0].length;
    renderAutocomplete();
  }

  function renderAutocomplete() {
    if (!acState.open) {
      wikiAutocompleteMenu.classList.remove('open');
      return;
    }
    wikiAutocompleteMenu.innerHTML = '';
    acState.items.forEach((item, i) => {
      const row = document.createElement('div');
      row.className = 'ac-option' + (i === acState.index ? ' selected' : '');
      if (item.create) {
        const lbl = document.createElement('span');
        lbl.textContent = item.label;
        const kbd = document.createElement('span');
        kbd.className = 'kbd-hint';
        kbd.textContent = 'New';
        row.appendChild(lbl);
        row.appendChild(kbd);
      } else {
        const pal = getPalette(item.node.archetype);
        const left = document.createElement('span');
        left.style.cssText = 'display:flex; align-items:center; gap:7px;';
        const dot = document.createElement('span');
        dot.className = 'dot';
        dot.style.background = pal.hex;
        const lbl = document.createElement('span');
        lbl.textContent = item.label;
        left.appendChild(dot);
        left.appendChild(lbl);

        const tag = document.createElement('span');
        tag.className = 'mono-dim';
        tag.textContent = item.node.archetype;

        row.appendChild(left);
        row.appendChild(tag);
      }
      row.addEventListener('mousedown', (e) => {
        e.preventDefault();
        commitAutocomplete(item);
      });
      wikiAutocompleteMenu.appendChild(row);
    });
    wikiAutocompleteMenu.classList.add('open');
  }

  function commitAutocomplete(item) {
    const current = store.nodeMap.get(selectedNodeId);
    if (!current) return;

    let linkedTitle = '';
    if (item.create) {
      const created = store.createNode({ title: item.rawTitle, parentId: current.id });
      linkedTitle = created.title;
    } else {
      linkedTitle = item.node.title;
      renderer.burstNodePulses(item.node.id);
    }

    const val = studioMarkdownInput.value;
    const cursor = studioMarkdownInput.selectionStart;
    const head = val.slice(0, acState.startPos);
    const tail = val.slice(cursor);
    const inserted = '[[' + linkedTitle + ']]';

    studioMarkdownInput.value = head + inserted + tail;
    const nextPos = head.length + inserted.length;
    studioMarkdownInput.setSelectionRange(nextPos, nextPos);
    closeAutocomplete();

    current.content = studioMarkdownInput.value;
    current.updatedAt = new Date().toISOString();
    store.reindex();
    store.persistSoon();
    refreshHudCounters();
    renderSynapseChips(current);
    if (editorMode !== 'write') renderMarkdownPreview();
  }

  function closeAutocomplete() {
    acState.open = false;
    acState.items = [];
    wikiAutocompleteMenu.classList.remove('open');
  }

  // AI Co-Designer Logic
  function updateAiHeader() {
    const node = store.nodeMap.get(selectedNodeId);
    aiTargetNodeName.textContent = node ? node.title : 'Cxrpos Core';
    const autoOn = Boolean(store.vault.settings.ai.autoSpawn);
    aiAutoSpawnStatus.textContent = autoOn ? 'Auto-Spawn ON' : 'Manual Apply';
    aiAutoSpawnStatus.style.color = autoOn ? '#ffffff' : '#a1a1aa';
  }

  function appendChatMessage(role, text, actions = []) {
    const bubble = document.createElement('div');
    bubble.className = 'chat-msg ' + role;
    bubble.innerHTML = escapeHtml(text).replace(/\n/g, '<br>');

    if (actions.length > 0) {
      const bar = document.createElement('div');
      bar.className = 'mutation-banner';
      if (store.vault.settings.ai.autoSpawn) {
        bar.textContent = 'Applied ' + actions.length + ' graph mutation(s)';
      } else {
        const lbl = document.createElement('span');
        lbl.textContent = actions.length + ' mutation(s) ready';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-mono btn-xs';
        btn.textContent = 'Apply to Graph';
        btn.addEventListener('click', () => {
          applyAiActions(actions);
          btn.disabled = true;
          btn.textContent = 'Applied';
        });
        bar.appendChild(lbl);
        bar.appendChild(btn);
      }
      bubble.appendChild(bar);
    }

    aiChatStream.appendChild(bubble);
    aiChatStream.scrollTop = aiChatStream.scrollHeight;
  }

  function applyAiActions(actions) {
    if (!Array.isArray(actions) || actions.length === 0) return;
    store.pushHistory();

    const focus =
      store.nodeMap.get(selectedNodeId) ||
      store.titleMap.get('cxrpos core') ||
      store.vault.nodes[0];

    let spawnedCount = 0;
    actions.forEach((act) => {
      if (!act || !act.type) return;
      if (act.type === 'create_note') {
        const parent =
          store.titleMap.get(String(act.parentTitle || '').trim().toLowerCase()) || focus;
        const created = store.createNode({
          title: act.title || 'AI Subsystem',
          parentId: parent ? parent.id : null,
          archetype: act.archetype || (parent ? parent.archetype : 'CODE'),
          status: act.status || 'Idea',
          tags: Array.isArray(act.tags) ? act.tags : ['ai-generated'],
          content: act.content || '',
          recordHistory: false
        });
        renderer.burstNodePulses(created.id);
        spawnedCount++;
      } else if (act.type === 'append_note') {
        const target =
          store.titleMap.get(String(act.targetTitle || '').trim().toLowerCase()) || focus;
        if (target && act.appendContent) {
          target.content = (target.content || '') + '\n' + act.appendContent;
          target.updatedAt = new Date().toISOString();
          renderer.burstNodePulses(target.id);
        }
      } else if (act.type === 'link_notes') {
        const src = store.titleMap.get(String(act.sourceTitle || '').trim().toLowerCase());
        const dst = store.titleMap.get(String(act.targetTitle || '').trim().toLowerCase());
        if (src && dst && src.id !== dst.id && !src.content.includes('[[' + dst.title + ']]')) {
          src.content += '\n- Linked dependency: [[' + dst.title + ']]';
          src.updatedAt = new Date().toISOString();
          renderer.burstNodePulses(src.id);
        }
      }
    });

    store.reindex();
    store.persistSoon();
    refreshHudCounters();
    if (focus) {
      renderer.burstNodePulses(focus.id);
      if (selectedNodeId === focus.id) {
        studioMarkdownInput.value = focus.content;
        renderSynapseChips(focus);
        if (editorMode !== 'write') renderMarkdownPreview();
      }
    }
    if (spawnedCount > 0) {
      showToast('AI Co-Designer spawned ' + spawnedCount + ' node(s)');
    }
  }

  async function handleAiSubmit(presetPrompt = null) {
    const prompt = String(presetPrompt || aiUserPrompt.value || '').trim();
    if (!prompt || aiBusy) return;

    aiUserPrompt.value = '';
    appendChatMessage('user', prompt);
    aiHistory.push({ role: 'user', content: prompt });

    aiBusy = true;
    telemetryDot.className = 'pulse-dot ai';
    telemetryStatus.textContent = 'AI SYNTHESIZING...';

    const thinkingEl = document.createElement('div');
    thinkingEl.className = 'chat-msg assistant';
    thinkingEl.textContent = 'Synthesizing architecture...';
    aiChatStream.appendChild(thinkingEl);
    aiChatStream.scrollTop = aiChatStream.scrollHeight;

    const focus =
      store.nodeMap.get(selectedNodeId) ||
      store.titleMap.get('cxrpos core') ||
      store.vault.nodes[0];

    const neighbors = [];
    if (focus) {
      const ids = new Set(focus._backlinkIds || []);
      if (focus.parentId) ids.add(focus.parentId);
      (focus._outgoingTitles || []).forEach((t) => {
        const dst = store.titleMap.get(t.toLowerCase());
        if (dst) ids.add(dst.id);
      });
      ids.forEach((id) => {
        const n = store.nodeMap.get(id);
        if (n) {
          neighbors.push({
            title: n.title,
            archetype: n.archetype,
            status: n.status,
            content: n.content
          });
        }
      });
    }

    try {
      const result = await queryAiCoDesigner({
        prompt,
        activeNode: focus
          ? {
              title: focus.title,
              archetype: focus.archetype,
              status: focus.status,
              tags: focus.tags,
              content: focus.content
            }
          : null,
        neighborNodes: neighbors,
        history: aiHistory,
        aiConfig: store.vault.settings.ai
      });

      thinkingEl.remove();
      aiHistory.push({ role: 'assistant', content: result.reply });
      appendChatMessage('assistant', result.reply, result.actions);

      if (result.actions.length > 0 && store.vault.settings.ai.autoSpawn) {
        applyAiActions(result.actions);
      }
    } catch (err) {
      thinkingEl.remove();
      appendChatMessage('assistant', 'Error: ' + (err?.message || 'AI request failed.'));
    } finally {
      aiBusy = false;
      telemetryDot.className = 'pulse-dot';
      telemetryStatus.textContent = 'LOCAL-FIRST • ZERO-TELEMETRY';
    }
  }

  // Quick Search & Command Palette
  function renderQuickSearch(rawQuery) {
    const q = String(rawQuery || '').trim().toLowerCase();
    const matches = store.vault.nodes
      .filter((n) => {
        if (!q) return true;
        return (
          n.title.toLowerCase().includes(q) ||
          n.archetype.toLowerCase().includes(q) ||
          (n.tags || []).some((t) => t.toLowerCase().includes(q))
        );
      })
      .slice(0, 8);

    quickSearchDropdown.innerHTML = '';
    matches.forEach((n) => {
      const pal = getPalette(n.archetype);
      const row = document.createElement('div');
      row.className = 'search-item';

      const left = document.createElement('span');
      left.style.cssText = 'display:flex; align-items:center; gap:8px; min-width:0;';
      const dot = document.createElement('span');
      dot.className = 'dot';
      dot.style.background = pal.hex;
      const lbl = document.createElement('span');
      lbl.style.cssText = 'overflow:hidden; text-overflow:ellipsis; white-space:nowrap;';
      lbl.textContent = n.title;
      left.appendChild(dot);
      left.appendChild(lbl);

      const arch = document.createElement('span');
      arch.className = 'mono-dim';
      arch.textContent = n.archetype;

      row.appendChild(left);
      row.appendChild(arch);
      row.addEventListener('mousedown', (e) => {
        e.preventDefault();
        quickSearchInput.value = '';
        quickSearchDropdown.classList.remove('open');
        selectNode(n.id, true);
      });
      quickSearchDropdown.appendChild(row);
    });

    if (q && !store.titleMap.has(q)) {
      const createRow = document.createElement('div');
      createRow.className = 'search-item';
      createRow.style.borderTop = '1px solid var(--border-hairline)';

      const lbl = document.createElement('span');
      lbl.textContent = '+ Spawn "' + rawQuery.trim() + '"';
      const hint = document.createElement('span');
      hint.className = 'kbd-hint';
      hint.textContent = 'Enter';

      createRow.appendChild(lbl);
      createRow.appendChild(hint);
      createRow.addEventListener('mousedown', (e) => {
        e.preventDefault();
        const created = store.createNode({ title: rawQuery.trim(), parentId: selectedNodeId });
        quickSearchInput.value = '';
        quickSearchDropdown.classList.remove('open');
        selectNode(created.id, true);
      });
      quickSearchDropdown.appendChild(createRow);
    }

    quickSearchDropdown.classList.add('open');
  }

  // Context Pack Compiler
  function refreshContextPack() {
    const md = store.compileMasterContextPack(contextScope, selectedNodeId);
    contextPackTextarea.value = md;
    contextTokenBadge.textContent = '~' + Math.ceil(md.length / 4).toLocaleString() + ' tokens';
  }

  // Settings Sync
  function syncSettingsToForm() {
    const ai = store.vault.settings.ai;
    const op = store.vault.settings.optics;

    document.getElementById('setAiProvider').value = ai.provider || 'gemini';
    document.getElementById('setAiModel').value = ai.model || '';
    document.getElementById('setAiKey').value = ai.apiKey || '';
    document.getElementById('setAiEndpoint').value = ai.baseUrl || '';
    document.getElementById('setAiTemp').value = ai.temperature ?? 0.65;
    document.getElementById('lblAiTemp').textContent = document.getElementById('setAiTemp').value;
    document.getElementById('setAiAutoSpawn').checked = Boolean(ai.autoSpawn);

    document.getElementById('setOpticAura').value = op.auraScale ?? 1.30;
    document.getElementById('lblOpticAura').textContent = document.getElementById('setOpticAura').value;
    document.getElementById('setOpticTendril').value = op.tendrilOpacity ?? 0.82;
    document.getElementById('lblOpticTendril').textContent = document.getElementById('setOpticTendril').value;
    document.getElementById('setOpticPacket').value = op.packetSpeed ?? 1.10;
    document.getElementById('lblOpticPacket').textContent = document.getElementById('setOpticPacket').value;
    document.getElementById('setOpticRepulsion').value = op.repulsionForce ?? 900;
    document.getElementById('lblOpticRepulsion').textContent = document.getElementById('setOpticRepulsion').value;
  }

  function readSettingsFromForm() {
    store.vault.settings.ai = {
      provider: document.getElementById('setAiProvider').value,
      model: document.getElementById('setAiModel').value.trim(),
      apiKey: document.getElementById('setAiKey').value.trim(),
      baseUrl: document.getElementById('setAiEndpoint').value.trim(),
      temperature: parseFloat(document.getElementById('setAiTemp').value) || 0.65,
      autoSpawn: document.getElementById('setAiAutoSpawn').checked
    };
    store.vault.settings.optics = {
      ...store.vault.settings.optics,
      auraScale: parseFloat(document.getElementById('setOpticAura').value) || 1.30,
      tendrilOpacity: parseFloat(document.getElementById('setOpticTendril').value) || 0.82,
      packetSpeed: parseFloat(document.getElementById('setOpticPacket').value) || 1.10,
      repulsionForce: parseFloat(document.getElementById('setOpticRepulsion').value) || 900
    };
    updateAiHeader();
  }

  // Wire UI Event Listeners
  document.querySelectorAll('#layoutModeGroup .seg-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.layout;
      document.querySelectorAll('#layoutModeGroup .seg-tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      physics.setLayoutMode(mode);
      store.persistSoon();
      setTimeout(() => renderer.fitOverview(), 120);
      showToast('Layout: ' + btn.textContent.trim());
    });
  });

  document.getElementById('btnFitGraph').addEventListener('click', () => renderer.fitOverview());
  btnUndo.addEventListener('click', () => {
    if (store.undo()) showToast('Undid last graph change');
  });
  btnRedo.addEventListener('click', () => {
    if (store.redo()) showToast('Redid graph change');
  });

  quickSearchInput.addEventListener('focus', () => renderQuickSearch(quickSearchInput.value));
  quickSearchInput.addEventListener('input', () => renderQuickSearch(quickSearchInput.value));
  quickSearchInput.addEventListener('blur', () => setTimeout(() => quickSearchDropdown.classList.remove('open'), 150));
  quickSearchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const q = quickSearchInput.value.trim();
      if (!q) return;
      const existing = store.titleMap.get(q.toLowerCase());
      if (existing) {
        selectNode(existing.id, true);
      } else {
        const created = store.createNode({ title: q, parentId: selectedNodeId });
        selectNode(created.id, true);
      }
      quickSearchInput.value = '';
      quickSearchDropdown.classList.remove('open');
      quickSearchInput.blur();
    } else if (e.key === 'Escape') {
      quickSearchDropdown.classList.remove('open');
      quickSearchInput.blur();
    }
  });

  document.getElementById('btnSpawnNode').addEventListener('click', () => {
    const created = store.createNode({
      title: 'System ' + (store.vault.nodes.length + 1),
      parentId: selectedNodeId
    });
    selectNode(created.id, true);
    studioTitleInput.focus();
    studioTitleInput.select();
  });

  // Studio Drawer Events
  document.getElementById('btnCloseStudioDrawer').addEventListener('click', () => {
    studioDrawer.classList.remove('open');
    selectedNodeId = null;
    renderer.selectedNodeId = null;
    updateAiHeader();
  });

  // Manual-Only Pin Button inside Note Studio
  btnTogglePinNode.addEventListener('click', () => {
    if (!selectedNodeId) return;
    const pinned = store.toggleNodePin(selectedNodeId);
    updatePinButtonUi(pinned);
    showToast(pinned ? 'Node coordinates pinned' : 'Node unpinned (live physics active)');
  });

  btnDeleteNode.addEventListener('click', () => {
    if (!selectedNodeId) return;
    if (!deleteArmed) {
      deleteArmed = true;
      btnDeleteNode.textContent = 'Confirm?';
      setTimeout(() => {
        deleteArmed = false;
        btnDeleteNode.textContent = 'Delete';
      }, 2800);
      return;
    }
    const removed = store.deleteNode(selectedNodeId);
    if (removed) {
      showToast('Deleted "' + removed.title + '"');
    }
  });

  studioTitleInput.addEventListener('change', () => {
    if (!selectedNodeId) return;
    const res = store.renameNode(selectedNodeId, studioTitleInput.value);
    if (!res.ok && res.error) {
      showToast(res.error);
      const current = store.nodeMap.get(selectedNodeId);
      if (current) studioTitleInput.value = current.title;
    }
  });

  const syncTagsAndEngine = () => {
    const node = store.nodeMap.get(selectedNodeId);
    if (!node) return;
    const clean = studioTagsInput.value
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s && !s.toLowerCase().startsWith('engine:'));
    if (studioEngineSelect.value) {
      clean.unshift('engine:' + studioEngineSelect.value);
    }
    node.tags = clean;
    node.updatedAt = new Date().toISOString();
    store.persistSoon();
  };

  studioEngineSelect.addEventListener('change', syncTagsAndEngine);
  studioTagsInput.addEventListener('input', syncTagsAndEngine);

  studioMarkdownInput.addEventListener('input', () => {
    const node = store.nodeMap.get(selectedNodeId);
    if (!node) return;
    node.content = studioMarkdownInput.value;
    node.updatedAt = new Date().toISOString();
    checkWikiAutocomplete();
    const sprouted = store.autoSpawnMissingWikiLinks(node);
    if (sprouted.length > 0) {
      showToast('Sprouted "' + sprouted[sprouted.length - 1].title + '"');
    }
    store.reindex();
    store.persistSoon();
    refreshHudCounters();
    renderSynapseChips(node);
    renderer.burstNodePulses(node.id);
    if (editorMode === 'split') renderMarkdownPreview();
  });

  studioMarkdownInput.addEventListener('keydown', (e) => {
    if (!acState.open) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      acState.index = (acState.index + 1) % acState.items.length;
      renderAutocomplete();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      acState.index = (acState.index - 1 + acState.items.length) % acState.items.length;
      renderAutocomplete();
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      commitAutocomplete(acState.items[acState.index]);
    } else if (e.key === 'Escape') {
      closeAutocomplete();
    }
  });

  document.querySelectorAll('#studioEditorModeBar .seg-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      editorMode = btn.dataset.mode;
      document.querySelectorAll('#studioEditorModeBar .seg-tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      studioEditorContainer.classList.toggle('split', editorMode === 'split');
      if (editorMode === 'write') {
        studioMarkdownInput.style.display = 'block';
        studioMarkdownPreview.style.display = 'none';
      } else if (editorMode === 'preview') {
        studioMarkdownInput.style.display = 'none';
        studioMarkdownPreview.style.display = 'block';
        renderMarkdownPreview();
      } else {
        studioMarkdownInput.style.display = 'block';
        studioMarkdownPreview.style.display = 'block';
        renderMarkdownPreview();
      }
    });
  });

  // AI Drawer Events
  document.getElementById('btnToggleAiDrawer').addEventListener('click', () => {
    aiDrawer.classList.toggle('open');
    document.getElementById('btnToggleAiDrawer').classList.toggle('active', aiDrawer.classList.contains('open'));
    updateAiHeader();
  });

  document.getElementById('btnCloseAiDrawer').addEventListener('click', () => {
    aiDrawer.classList.remove('open');
    document.getElementById('btnToggleAiDrawer').classList.remove('active');
  });

  document.getElementById('btnClearAiChat').addEventListener('click', () => {
    aiHistory.length = 0;
    aiChatStream.innerHTML = '<div class="chat-msg assistant">Session cleared. Select any node to continue architecting.</div>';
  });

  document.querySelectorAll('#aiPresetGrid .preset-chip').forEach((chip) => {
    chip.addEventListener('click', () => handleAiSubmit(chip.dataset.prompt));
  });

  document.getElementById('btnSendAiPrompt').addEventListener('click', () => handleAiSubmit());
  aiUserPrompt.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAiSubmit();
    }
  });

  // Context Pack Modal
  document.getElementById('btnOpenContextPack').addEventListener('click', () => {
    refreshContextPack();
    contextPackModal.classList.add('open');
  });

  document.getElementById('btnCloseContextPack').addEventListener('click', () => {
    contextPackModal.classList.remove('open');
  });

  contextPackModal.addEventListener('click', (e) => {
    if (e.target === contextPackModal) contextPackModal.classList.remove('open');
  });

  document.querySelectorAll('#contextScopeBar .seg-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      contextScope = btn.dataset.scope;
      document.querySelectorAll('#contextScopeBar .seg-tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      refreshContextPack();
    });
  });

  document.getElementById('btnCopyContextPack').addEventListener('click', () => {
    navigator.clipboard.writeText(contextPackTextarea.value).then(() => {
      showToast('Copied MASTER_CONTEXT.md to clipboard');
    });
  });

  document.getElementById('btnDownloadContextPack').addEventListener('click', () => {
    const blob = new Blob([contextPackTextarea.value], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'MASTER_CONTEXT.md';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded MASTER_CONTEXT.md');
  });

  // Settings Modal
  document.getElementById('btnOpenSettings').addEventListener('click', () => {
    syncSettingsToForm();
    settingsModal.classList.add('open');
  });

  document.getElementById('btnCloseSettings').addEventListener('click', () => {
    settingsModal.classList.remove('open');
  });

  settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) settingsModal.classList.remove('open');
  });

  document.querySelectorAll('#settingsTabBar .seg-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#settingsTabBar .seg-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      document.querySelectorAll('.settings-section').forEach((s) => s.classList.remove('active'));
      document.getElementById('stab-' + tab.dataset.stab).classList.add('active');
    });
  });

  document.getElementById('setAiProvider').addEventListener('change', (e) => {
    const preset = AI_PROVIDER_PRESETS[e.target.value];
    if (preset) {
      document.getElementById('setAiModel').value = preset.model;
      document.getElementById('setAiEndpoint').value = preset.baseUrl;
    }
  });

  [
    ['setAiTemp', 'lblAiTemp'],
    ['setOpticAura', 'lblOpticAura'],
    ['setOpticTendril', 'lblOpticTendril'],
    ['setOpticPacket', 'lblOpticPacket'],
    ['setOpticRepulsion', 'lblOpticRepulsion']
  ].forEach(([inputId, labelId]) => {
    document.getElementById(inputId).addEventListener('input', (e) => {
      document.getElementById(labelId).textContent = e.target.value;
      readSettingsFromForm();
    });
  });

  document.getElementById('btnSaveSettings').addEventListener('click', () => {
    readSettingsFromForm();
    store.persistNow();
    settingsModal.classList.remove('open');
    showToast('Settings saved');
  });

  // Vault Backup & Reset
  document.getElementById('btnExportJson').addEventListener('click', () => {
    const blob = new Blob([store.exportVaultJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cxrpos-vault-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported CXRPOS JSON');
  });

  document.getElementById('btnImportJson').addEventListener('click', () => {
    document.getElementById('inputImportJson').click();
  });

  document.getElementById('inputImportJson').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        store.importVaultJson(reader.result);
        syncSettingsToForm();
        renderer.fitOverview();
        settingsModal.classList.remove('open');
        showToast('Imported ' + store.vault.nodes.length + ' nodes');
      } catch (err) {
        showToast(err?.message || 'Import failed');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  document.getElementById('btnResetBlueprint').addEventListener('click', () => {
    store.resetBlueprint(false);
    selectNode(store.vault.nodes[0].id, false);
    renderer.fitOverview();
    settingsModal.classList.remove('open');
    showToast('Restored Game-Dev Blueprint');
  });

  document.getElementById('btnWipeToRoot').addEventListener('click', () => {
    store.resetBlueprint(true);
    selectNode(store.vault.nodes[0].id, false);
    renderer.fitOverview();
    settingsModal.classList.remove('open');
    showToast('Wiped to 1-node Soma root');
  });

  const openLegalNotice = () => {
    settingsModal.classList.remove('open');
    legal.openTermsModal();
  };
  document.getElementById('btnReviewTerms').addEventListener('click', openLegalNotice);
  document.getElementById('btnFooterTerms').addEventListener('click', openLegalNotice);

  // Global Keyboard Shortcuts
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      quickSearchInput.focus();
      quickSearchInput.select();
    } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !isTyping) {
      e.preventDefault();
      if (e.shiftKey) {
        if (store.redo()) showToast('Redid graph change');
      } else {
        if (store.undo()) showToast('Undid last graph change');
      }
    } else if (!isTyping && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      renderer.fitOverview();
    } else if (e.key === 'Escape') {
      legal.closeWhatsNew();
      contextPackModal.classList.remove('open');
      settingsModal.classList.remove('open');
      if (acState.open) closeAutocomplete();
    }
  });

  // Initial Focus
  const savedLayout = store.vault.settings?.optics?.layoutMode || 'constellation';
  document.querySelectorAll('#layoutModeGroup .seg-tab').forEach((b) => {
    b.classList.toggle('active', b.dataset.layout === savedLayout);
  });
  physics.setLayoutMode(savedLayout);

  const rootNode = store.titleMap.get('cxrpos core') || store.vault.nodes[0];
  if (rootNode) {
    selectNode(rootNode.id, false);
  }
  renderer.fitOverview();
})();
