import { TerrariumStore, PILLAR_COLORS, escapeHtml } from './store.js';
import { shannonEntropy } from './crypto.js';
import { parseImportedFile, pickObsidianFolder } from './importers.js';
import { MindsightRenderer } from './map.js';
import { renderSecondaryView } from './views.js';

const $ = (id) => document.getElementById(id);

const store = new TerrariumStore();
let renderer = null;
let activeView = 'map';
let activeFolder = 'ALL';
let currentEntryId = null;
const tableState = { rowAxis: 'pillar', colAxis: 'speakerRole', form: 'heatmap' };

function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hid');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add('hid'), 3400);
}

function downloadFile(name, text, mime = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function openModal(title, html) {
  $('modal-title').textContent = title;
  $('modal-body').innerHTML = html;
  $('modal').classList.remove('hid');
}

function closeModal() { $('modal').classList.add('hid'); }

async function toggleGate() {
  if (store.state.settings.assistantGateUnlocked) {
    store.state.settings.assistantGateUnlocked = false;
    store.logAudit('user', 'GATE_LOCKED', 'Assistant Gate locked.');
    store.save();
    refreshAll();
    toast('Gate locked.');
    return;
  }
  if (store.state.settings.gatePasscodeHash) {
    const guess = prompt('Enter Gate passcode:');
    if (guess === null) return;
    if (!(await store.checkGatePasscode(guess))) {
      store.logAudit('user', 'GATE_DENIED', 'Wrong passcode entered.');
      store.save();
      toast('Wrong passcode.');
      return;
    }
  }
  store.state.settings.assistantGateUnlocked = true;
  store.logAudit('user', 'GATE_UNLOCKED', 'Assistant Gate unlocked.');
  store.save();
  refreshAll();
  toast('Gate unlocked.');
}

function renderTopbar() {
  const opts = ['<option value="all">All Spaces</option>', ...store.state.spaces.map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)}</option>`)].join('');
  $('sel-space').innerHTML = opts;
  $('sel-space').value = store.state.settings.activeSpace || 'personal';
  $('insp-space').innerHTML = store.state.spaces.map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)}</option>`).join('');

  const pct = Math.round((store.state.settings.mindsightBlend ?? 0.4) * 100);
  $('slider-blend').value = String(pct);
  $('lbl-blend').textContent = pct + '%';

  const gBtn = $('btn-gate');
  gBtn.textContent = store.state.settings.assistantGateUnlocked ? 'GATE: UNLOCKED' : 'GATE: LOCKED';
  gBtn.className = 'pill ' + (store.state.settings.assistantGateUnlocked ? 'p-cy' : 'p-ro');

  const nBtn = $('btn-noai');
  nBtn.textContent = store.state.settings.noAiMode ? 'NO-AI: STRICT ON' : 'NO-AI: OFF';
  nBtn.className = 'pill ' + (store.state.settings.noAiMode ? 'p-am' : '');
}

function renderSidebar() {
  const swHost = $('sw-list');
  swHost.innerHTML = '';
  let onCount = 0;
  for (const c of store.state.connectors) {
    if (c.enabled) onCount++;
    const lbl = document.createElement('label');
    lbl.className = 'sw';
    lbl.innerHTML = `<span><small>${escapeHtml(c.group)}</small>${escapeHtml(c.label)}</span><input type="checkbox" ${c.enabled ? 'checked' : ''} />`;
    lbl.querySelector('input').addEventListener('change', (ev) => {
      c.enabled = ev.target.checked;
      store.logAudit('user', 'CONNECTOR', `${c.id} -> ${c.enabled}`);
      store.save();
      renderSidebar();
      toast(`${c.label}: ${c.enabled ? 'ON' : 'OFF'}`);
    });
    swHost.appendChild(lbl);
  }
  $('sw-count').textContent = onCount + ' ON';

  const active = store.getActive();
  $('rev-count').textContent = String(active.filter((e) => !e.reviewed).length);

  const counts = new Map();
  for (const e of active) counts.set(e.folder, (counts.get(e.folder) || 0) + 1);
  const fHost = $('folder-tree');
  fHost.innerHTML = '';

  const allBtn = document.createElement('button');
  allBtn.type = 'button';
  allBtn.className = 'fb' + (activeFolder === 'ALL' ? ' on' : '');
  allBtn.innerHTML = `<span>All Folders</span><span class="mono">${active.length}</span>`;
  allBtn.onclick = () => { activeFolder = 'ALL'; renderer?.setHighlight(null); renderSidebar(); };
  fHost.appendChild(allBtn);

  for (const [folder, count] of [...counts.entries()].sort()) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'fb' + (activeFolder === folder ? ' on' : '');
    btn.innerHTML = `<span>${escapeHtml(folder)}</span><span class="mono">${count}</span>`;
    btn.onclick = () => {
      activeFolder = folder;
      renderer?.setHighlight(new Set(active.filter((e) => e.folder === folder).map((e) => e.id)));
      renderSidebar();
      switchView('map');
    };
    fHost.appendChild(btn);
  }
}

function renderInspector(entry) {
  if (!entry) return;
  currentEntryId = entry.id;
  renderer?.setSelected(entry.id);

  const pb = $('insp-pillar-badge');
  pb.textContent = entry.pillar.toUpperCase();
  pb.style.color = PILLAR_COLORS[entry.pillar] || '#06b6d4';
  $('insp-ver-badge').textContent = 'v' + entry.version;
  $('insp-entropy').textContent = shannonEntropy(entry.content).toFixed(1) + 'b';

  const privBtn = $('btn-priv');
  privBtn.textContent = entry.privateLocked ? 'Private' : 'Public';
  privBtn.className = 'pill ' + (entry.privateLocked ? 'p-ro' : '');

  const masked = entry.privateLocked && !store.state.settings.assistantGateUnlocked;
  $('priv-lock-box').classList.toggle('hid', !masked);
  $('insp-fields').classList.toggle('hid', masked);
  if (masked) return;

  $('insp-title').value = entry.title;
  $('insp-speaker').value = entry.speakerRole;
  $('insp-type').value = entry.type || 'note';
  $('insp-pillar').value = entry.pillar;
  $('insp-folder').value = entry.folder;
  $('insp-space').value = entry.spaceId;
  $('insp-author').value = entry.author || 'You';
  $('insp-tags').value = (entry.tags || []).join(', ');
  $('insp-body').value = entry.content;
  $('btn-reviewed').textContent = entry.reviewed ? 'Unreview' : 'Reviewed';

  $('kv-algo').textContent = entry.hashAlgo || 'SHA-256';
  $('kv-hash').textContent = entry.entryHash.slice(0, 18) + '...';
  $('kv-prev').textContent = entry.prevHash.slice(0, 18) + '...';
  $('kv-ots').textContent = entry.otsReceipt ? 'Prepared' : 'None';
  $('kv-quar').textContent = entry.quarantineAutoSort ? 'Held (Health)' : 'Clear';

  const linksHost = $('insp-links');
  linksHost.innerHTML = '';
  const { outgoing, incoming } = store.getSynapses(entry.id);
  const seen = new Set();
  const both = [...outgoing, ...incoming].filter((x) => (seen.has(x.id) ? false : seen.add(x.id)));
  if (!both.length) linksHost.innerHTML = '<span class="fl">No links yet</span>';
  for (const n of both) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip';
    chip.textContent = n.title;
    chip.onclick = () => { renderInspector(n); switchView('map'); };
    linksHost.appendChild(chip);
  }

  const verHost = $('insp-versions');
  verHost.innerHTML = '';
  for (const v of [...entry.versions].reverse()) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'vi';
    b.innerHTML = `<span>v${v.version} &middot; ${escapeHtml(v.timestamp.slice(0, 10))}</span><code>${escapeHtml(v.entryHash.slice(0, 10))}</code>`;
    b.onclick = () => {
      openModal(`${entry.title} — v${v.version}`, `<p class="lead">Sealed ${escapeHtml(v.timestamp)} (${escapeHtml(v.hashAlgo)})</p><pre class="code">${escapeHtml(v.content)}</pre><button type="button" id="m-restore" class="btn btn-p">Restore as New Version</button>`);
      $('m-restore').onclick = async () => {
        const up = await store.commitVersion(entry.id, { content: v.content });
        closeModal();
        renderInspector(up);
        toast(`Restored v${v.version} as v${up.version}`);
      };
    };
    verHost.appendChild(b);
  }
}

function makeViewCtx() {
  return {
    store, renderer, tableState, activeEntryId: currentEntryId,
    onSelectEntry: (e) => e && renderInspector(e),
    onSwitchView: switchView,
    onRefreshAll: refreshAll,
    onToast: toast,
    onOpenModal: openModal,
    onCloseModal: closeModal,
    onDownload: downloadFile
  };
}

function switchView(v) {
  activeView = v;
  document.querySelectorAll('#nav-views .ni').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
  const isMap = v === 'map';
  $('view-map').classList.toggle('hid', !isMap);
  $('view-secondary').classList.toggle('hid', isMap);
  if (isMap) setTimeout(() => renderer?.resize(), 0);
  else renderSecondaryView(v, $('view-secondary'), makeViewCtx());
}

function refreshAll() {
  renderTopbar();
  renderSidebar();
  const sel = store.getById(currentEntryId) || store.getActive()[0];
  if (sel) renderInspector(sel);
  $('search-count').textContent = String(store.getActive().length);
  if (activeView !== 'map') renderSecondaryView(activeView, $('view-secondary'), makeViewCtx());
}

async function runFilesImport(files) {
  let count = 0;
  for (const f of files) {
    try {
      const res = await parseImportedFile(f);
      if (res.kind === 'vault') {
        count += store.importJson(res.raw);
      } else {
        for (const item of res.items || []) {
          await store.capture(item);
          count++;
        }
      }
    } catch (err) {
      toast(err.message);
    }
  }
  refreshAll();
  if (count) toast(`Imported & sealed ${count} item(s).`);
}

function wireEvents() {
  document.querySelectorAll('#nav-views .ni').forEach((b) => { b.onclick = () => switchView(b.dataset.v); });
  $('btn-modal-close').onclick = closeModal;
  $('modal').onclick = (ev) => { if (ev.target === $('modal')) closeModal(); };

  $('slider-blend').oninput = (ev) => {
    const val = Number(ev.target.value);
    store.state.settings.mindsightBlend = val / 100;
    $('lbl-blend').textContent = val + '%';
    store.save();
  };

  $('sel-space').onchange = (ev) => { store.state.settings.activeSpace = ev.target.value; store.save(); renderer?.setHighlight(null); refreshAll(); };
  $('btn-orbit').onclick = () => { const is3d = renderer.toggleMode3D(); $('btn-orbit').textContent = is3d ? '3D' : '2D'; $('btn-orbit').className = 'pill ' + (is3d ? 'p-vi' : ''); };
  $('btn-gate').onclick = toggleGate;
  $('btn-unlock-entry').onclick = toggleGate;

  $('btn-noai').onclick = () => {
    store.state.settings.noAiMode = !store.state.settings.noAiMode;
    store.logAudit('user', 'NO_AI', String(store.state.settings.noAiMode));
    store.save();
    refreshAll();
  };

  $('btn-verify').onclick = async () => {
    const res = await store.verifyChain();
    $('btn-verify').textContent = res.valid ? `CHAIN: OK (${res.blocks})` : 'CHAIN: BROKEN';
    $('btn-verify').className = 'pill ' + (res.valid ? 'p-em' : 'p-ro');
    toast(res.valid ? `Verified ${res.blocks} blocks & ${res.active} entries.` : `Broken at ${res.at}: ${res.reason}`);
  };

  $('btn-daily').onclick = async () => {
    const title = 'Daily Note ' + new Date().toISOString().slice(0, 10);
    let e = store.getByTitle(title);
    if (!e) e = await store.capture({ title, content: `### ${title}\n- Focus:\n- Decisions:\n- Links: [[Terrarium Soma Core]]`, pillar: 'brain', folder: '04-SecondBrain', tags: ['daily'] });
    refreshAll();
    renderInspector(e);
    switchView('map');
  };

  $('btn-new').onclick = async () => {
    try {
      const e = await store.capture({ title: 'Note ' + new Date().toLocaleTimeString(), content: '### New Sealed Note\nWrite here or link with [[Terrarium Soma Core]].', pillar: 'capture', folder: '01-Capture', spaceId: store.state.settings.activeSpace === 'all' ? 'personal' : store.state.settings.activeSpace });
      refreshAll();
      renderInspector(e);
      switchView('map');
      toast('Captured & sealed.');
    } catch (err) { toast(err.message); }
  };

  $('btn-obsidian').onclick = async () => {
    try {
      const items = await pickObsidianFolder();
      for (const it of items) await store.capture(it);
      refreshAll();
      toast(`Synced ${items.length} Markdown notes from folder.`);
    } catch (err) { toast(err.message); }
  };

  $('btn-proof').onclick = () => {
    const json = store.exportProof(currentEntryId);
    if (!json) return;
    downloadFile(`${currentEntryId}.proof.json`, json, 'application/json');
    toast('Downloaded offline .proof.json bundle.');
  };

  $('btn-ctx').onclick = () => {
    const md = store.compileContext();
    openModal('Compiled Context.md (Private Excluded)', `<pre class="code">${escapeHtml(md)}</pre><button type="button" id="m-dl-ctx" class="btn btn-p">Download Context.md</button>`);
    $('m-dl-ctx').onclick = () => downloadFile('Context.md', md, 'text/markdown');
  };

  $('btn-export').onclick = () => downloadFile('terrarium-vault.json', store.exportJson(), 'application/json');
  $('input-import').onchange = async (ev) => { await runFilesImport([...ev.target.files]); ev.target.value = ''; };

  $('btn-auto-folder').onclick = () => { const n = store.autoOrganizeFolders(); refreshAll(); toast(`Organized ${n} notes.`); };
  $('btn-purge').onclick = () => { const n = store.purgeOthers(); refreshAll(); toast(n ? `Archived ${n} external note(s). Undo restores.` : 'No external speaker notes found.'); };

  $('btn-save-ver').onclick = async () => {
    if (!currentEntryId) return;
    try {
      const tags = $('insp-tags').value.split(',').map((s) => s.trim()).filter(Boolean);
      const updated = await store.commitVersion(currentEntryId, {
        title: $('insp-title').value, speakerRole: $('insp-speaker').value, type: $('insp-type').value,
        pillar: $('insp-pillar').value, folder: $('insp-folder').value, spaceId: $('insp-space').value,
        author: $('insp-author').value, tags, content: $('insp-body').value
      });
      refreshAll();
      renderInspector(updated);
      toast(`Sealed v${updated.version}.`);
    } catch (err) { toast(err.message); }
  };

  $('btn-reviewed').onclick = () => { if (currentEntryId) { store.markReviewed(currentEntryId); refreshAll(); } };
  $('btn-priv').onclick = () => { if (currentEntryId) { store.togglePrivate(currentEntryId); refreshAll(); } };
  $('btn-ots').onclick = () => { if (currentEntryId) { store.prepareOts(currentEntryId); refreshAll(); toast('Local OpenTimestamps receipt prepared.'); } };
  $('btn-md-dl').onclick = () => { const e = store.getById(currentEntryId); if (e) downloadFile(`${e.title.replace(/[^a-z0-9]+/gi, '-')}.md`, store.toMarkdown(e), 'text/markdown'); };
  $('btn-archive').onclick = async () => { if (currentEntryId && await store.archive(currentEntryId)) { currentEntryId = null; refreshAll(); toast('Archived (Undo restores).'); } };
  $('btn-undo').onclick = () => { const lbl = store.undo(); toast(lbl ? 'Undid: ' + lbl : 'Nothing to undo.'); refreshAll(); };

  const runSearch = () => {
    const q = $('input-search').value;
    const hits = store.search(q, { spaceFilter: store.state.settings.activeSpace, days: $('sel-time').value });
    $('search-count').textContent = String(hits.length);
    renderer?.setHighlight(q.trim() || $('sel-time').value !== 'all' ? new Set(hits.map((h) => h.entry.id)) : null);
  };
  $('input-search').oninput = runSearch;
  $('sel-time').onchange = runSearch;

  // WikiLink [[ autocomplete
  $('insp-body').addEventListener('input', () => {
    const ta = $('insp-body');
    const before = ta.value.slice(0, ta.selectionStart);
    const m = before.match(/\[\[([^\[\]\n]{0,40})$/);
    const box = $('wikilink-box');
    if (!m) { box.classList.add('hid'); return; }
    const needle = m[1].toLowerCase();
    const matches = store.getActive().filter((e) => e.title.toLowerCase().includes(needle)).slice(0, 6);
    if (!matches.length) { box.classList.add('hid'); return; }
    box.innerHTML = matches.map((e) => `<button type="button" data-title="${escapeHtml(e.title)}">${escapeHtml(e.title)}</button>`).join('');
    box.classList.remove('hid');
    box.querySelectorAll('button').forEach((btn) => {
      btn.onclick = () => {
        const start = ta.selectionStart - m[1].length;
        ta.value = ta.value.slice(0, start) + btn.dataset.title + ']]' + ta.value.slice(ta.selectionStart);
        box.classList.add('hid');
        ta.focus();
      };
    });
  });

  // Talk-to-It command bar
  $('form-talk').onsubmit = async (ev) => {
    ev.preventDefault();
    const cmd = $('input-talk').value.trim();
    $('input-talk').value = '';
    if (!cmd) return;
    const low = cmd.toLowerCase();
    if (low === 'undo') return $('btn-undo').click();
    if (low === 'anatomy') { store.state.settings.mindsightBlend = 0; store.save(); return refreshAll(); }
    if (low === 'clusters') { store.state.settings.mindsightBlend = 1; store.save(); return refreshAll(); }
    if (low === '3d') { renderer.mode3D = true; $('btn-orbit').textContent = '3D'; $('btn-orbit').className = 'pill p-vi'; return; }
    if (low === '2d') { renderer.mode3D = false; $('btn-orbit').textContent = '2D'; $('btn-orbit').className = 'pill'; return; }
    if (low === 'daily') return $('btn-daily').click();
    if (low === 'verify') return $('btn-verify').click();
    if (low === 'tag') { toast(`Added ${store.autoTagAll()} tags.`); return refreshAll(); }
    if (low === 'folder') { toast(`Organized ${store.autoOrganizeFolders()} notes.`); return refreshAll(); }
    if (['review', 'living', 'ledger', 'hubs', 'resume', 'spaces', 'connectors', 'privacy', 'ask', 'map'].includes(low)) return switchView(low);
    if (low.startsWith('save ')) {
      const rest = cmd.slice(5);
      const colon = rest.indexOf(':');
      const title = colon > 0 ? rest.slice(0, colon).trim() : 'Quick Capture';
      const content = colon > 0 ? rest.slice(colon + 1).trim() : rest;
      try { const e = await store.capture({ title, content }); refreshAll(); renderInspector(e); toast('Saved: ' + e.title); }
      catch (err) { toast(err.message); }
      return;
    }
    $('input-search').value = cmd;
    runSearch();
    const top = store.search(cmd)[0];
    if (top) renderInspector(top.entry);
    else toast('No match for: ' + cmd);
  };

  // Drag & Drop ingestion
  const dz = $('drop-zone');
  const ov = $('drop-overlay');
  dz.addEventListener('dragover', (ev) => { ev.preventDefault(); ov.classList.remove('hid'); });
  ov.addEventListener('dragleave', (ev) => { if (ev.target === ov) ov.classList.add('hid'); });
  ov.addEventListener('drop', async (ev) => {
    ev.preventDefault();
    ov.classList.add('hid');
    if (ev.dataTransfer?.files?.length) await runFilesImport([...ev.dataTransfer.files]);
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); $('input-search').focus(); }
    if (ev.key === 'Escape') closeModal();
  });
}

(async function boot() {
  await store.init();
  renderer = new MindsightRenderer($('mindsight-canvas'), store, $('tooltip'), (entry) => renderInspector(entry));
  wireEvents();
  refreshAll();
})();
