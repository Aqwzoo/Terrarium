import { PILLAR_COLORS, TEMPLATES, MODEL_PROVIDERS, escapeHtml } from './store.js';
import { shannonEntropy, inspectSafety, detectMagicBytes, encryptSpacePayload, decryptSpacePayload, HAS_SUBTLE } from './crypto.js';
import { buildMcpConfigJson, buildChromeExtManifest, buildChromeExtContentJs } from './importers.js';

function axisVal(entry, axis) {
  if (axis === 'privacy') return entry.privateLocked ? 'Private' : 'Public';
  return String(entry[axis] || 'none');
}

function buildTableHtml(entries, rAx, cAx, form) {
  const rows = [...new Set(entries.map((e) => axisVal(e, rAx)))].sort();
  const cols = [...new Set(entries.map((e) => axisVal(e, cAx)))].sort();
  let max = 1;
  const cellsMap = new Map();
  for (const r of rows) {
    for (const c of cols) {
      const list = entries.filter((e) => axisVal(e, rAx) === r && axisVal(e, cAx) === c);
      cellsMap.set(r + '|' + c, list);
      if (list.length > max) max = list.length;
    }
  }
  const head = `<tr><th>${escapeHtml(rAx.toUpperCase())} / ${escapeHtml(cAx.toUpperCase())}</th>${cols.map((c) => `<th>${escapeHtml(c)}</th>`).join('')}</tr>`;
  const body = rows.map((r) => `<tr><th>${escapeHtml(r)}</th>${cols.map((c) => {
    const list = cellsMap.get(r + '|' + c) || [];
    if (form === 'heatmap') return `<td style="background:rgba(6,182,212,${((list.length / max) * 0.45).toFixed(2)});font-weight:600">${list.length}</td>`;
    if (form === 'list') return `<td>${list.length ? list.map((x) => escapeHtml(x.title)).join('<br>') : '&mdash;'}</td>`;
    if (form === 'bars') return `<td>${list.length}<div style="margin-top:4px;background:#1c1f29;border-radius:99px"><div class="bf" style="width:${Math.round((list.length / max) * 100)}%"></div></div></td>`;
    if (form === 'dots') return `<td>${list.length ? list.map((x) => `<span style="color:${x.pillarColor || '#06b6d4'}">&#9679;</span>`).join(' ') : '&middot;'}</td>`;
    if (form === 'coverage') return `<td>${list.length ? `<span class="pill p-em">YES (${list.length})</span>` : '<span style="color:var(--fg2)">Empty</span>'}</td>`;
    return `<td>${list.length} / ${list.reduce((s, x) => s + x.version, 0)}v</td>`;
  }).join('')}</tr>`).join('');
  return `<div class="tw"><table><thead>${head}</thead><tbody>${body}</tbody></table></div>`;
}

function drawWaves(canvas, entries) {
  if (!canvas) return;
  const w = Math.max(300, Math.floor(canvas.getBoundingClientRect().width || 620));
  const h = 175;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#040406';
  ctx.fillRect(0, 0, w, h);

  const buckets = 12;
  const span = 12 * 86400_000;
  const now = Date.now();
  const pillars = Object.keys(PILLAR_COLORS);
  let max = 1;
  const series = pillars.map((p) => {
    const arr = Array(buckets).fill(0);
    for (const e of entries) {
      if (e.pillar !== p) continue;
      const idx = Math.floor(((Date.parse(e.timestamp) - (now - span)) / span) * buckets);
      if (idx >= 0 && idx < buckets) arr[idx]++;
    }
    max = Math.max(max, ...arr);
    return { p, arr };
  });

  ctx.strokeStyle = '#1c1f29';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(0, (h / 4) * i);
    ctx.lineTo(w, (h / 4) * i);
    ctx.stroke();
  }

  for (const s of series) {
    ctx.strokeStyle = PILLAR_COLORS[s.p];
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < buckets; i++) {
      const x = (i / (buckets - 1)) * (w - 24) + 12;
      const y = h - 18 - (s.arr[i] / max) * (h - 36);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

export function renderSecondaryView(view, host, ctx) {
  const { store, tableState, onSelectEntry, onSwitchView, onRefreshAll, onToast, onDownload } = ctx;
  const active = store.getActive();

  if (view === 'ledger') {
    const blocks = [...store.state.ledgerChain].reverse().slice(0, 80);
    host.innerHTML = `
      <h2>The Record &amp; Proof Verifier</h2>
      <p class="lead">Append-only hash chain (${HAS_SUBTLE ? 'Web Crypto SHA-256' : 'SYNC-256'}). Head: <code>${escapeHtml(store.getHeadHash().slice(0, 32))}...</code></p>
      <div class="card">
        <h4>Verify Any Exported .proof.json Offline</h4>
        <textarea id="proof-paste" class="ta" placeholder="Paste contents of a .proof.json file here..."></textarea>
        <div class="row"><button type="button" id="btn-run-proof" class="btn btn-p">Verify Proof</button><span id="proof-res" class="mono">Waiting</span></div>
      </div>
      <div class="tw"><table><thead><tr><th>SEQ</th><th>TYPE</th><th>ENTRY</th><th>VER</th><th>SPEAKER</th><th>ALGO</th><th>BLOCK HASH</th><th>PREV HASH</th></tr></thead>
      <tbody>${blocks.map((b) => `<tr><td>${b.seq}</td><td>${escapeHtml(b.type)}</td><td><code>${escapeHtml(b.entryId)}</code></td><td>v${b.version}</td><td>${escapeHtml(b.speakerRole)}</td><td>${escapeHtml(b.hashAlgo)}</td><td><code>${escapeHtml(b.blockHash.slice(0, 14))}...</code></td><td><code>${escapeHtml(b.prevHash.slice(0, 12))}...</code></td></tr>`).join('')}</tbody></table></div>`;
    host.querySelector('#btn-run-proof').onclick = async () => {
      try {
        const res = await store.verifyProofBundle(host.querySelector('#proof-paste').value);
        const ok = res.contentMatch && res.chainMatch;
        host.querySelector('#proof-res').textContent = ok ? `VERIFIED (${res.algo}, ${res.blocksChecked} blocks)` : 'TAMPER / MISMATCH DETECTED';
        host.querySelector('#proof-res').style.color = ok ? 'var(--em)' : 'var(--ro)';
      } catch (err) {
        onToast('Invalid proof JSON: ' + err.message);
      }
    };
    return;
  }

  if (view === 'hubs') {
    const groups = ['hub', 'belief', 'decision', 'idea', 'note', 'chat'];
    host.innerHTML = `
      <h2>Notes, Hubs &amp; Beliefs</h2>
      <div class="row">${Object.keys(TEMPLATES).map((k) => `<button type="button" class="btn tpl-btn" data-t="${k}">+ New ${k}</button>`).join('')}</div>
      <div class="grid">${groups.map((type) => {
        const list = active.filter((e) => e.type === type);
        if (!list.length) return '';
        return list.map((e) => `<div class="card"><h4>${escapeHtml(e.title)}</h4><p>${escapeHtml(e.content.slice(0, 140))}${e.content.length > 140 ? '...' : ''}</p><div class="row"><span class="mono">${escapeHtml(type)}</span><span class="mono">${escapeHtml(e.folder)}</span><button type="button" class="btn open-e" data-id="${e.id}">Open</button></div></div>`).join('');
      }).join('')}</div>`;
    host.querySelectorAll('.open-e').forEach((b) => b.onclick = () => { onSelectEntry(store.getById(b.dataset.id)); onSwitchView('map'); });
    host.querySelectorAll('.tpl-btn').forEach((b) => b.onclick = async () => {
      const t = b.dataset.t;
      const entry = await store.capture({ title: `New ${t} ${new Date().toLocaleTimeString()}`, content: TEMPLATES[t], type: t, pillar: t === 'belief' ? 'brain' : 'capture' });
      onRefreshAll();
      onSelectEntry(entry);
      onSwitchView('map');
    });
    return;
  }

  if (view === 'living') {
    const pages = store.buildLivingFiles();
    host.innerHTML = `
      <h2>Living Project Files</h2>
      <p class="lead">Auto-synthesized folder briefs citing exact hash-sealed entries (quarantined health notes stay excluded).</p>
      <div class="grid">${pages.map((p) => `<div class="card"><h4>${escapeHtml(p.folder)} (${p.items.length})</h4><ul>${p.items.map((it) => `<li>${escapeHtml(it.summary.slice(0, 120))} <button type="button" class="chip open-e" data-id="${it.id}">${escapeHtml(it.title)} &middot; ${it.hash}</button></li>`).join('')}</ul></div>`).join('')}</div>`;
    host.querySelectorAll('.open-e').forEach((b) => b.onclick = () => { onSelectEntry(store.getById(b.dataset.id)); onSwitchView('map'); });
    return;
  }

  if (view === 'review') {
    const pending = active.filter((e) => !e.reviewed);
    host.innerHTML = `
      <h2>Review &amp; Auto-Tagging Queue</h2>
      <div class="row"><button type="button" id="btn-autotag" class="btn btn-p">Run Auto-Tagger</button><button type="button" id="btn-approve-all" class="btn">Approve All (${pending.length})</button></div>
      <div class="grid">${pending.length ? pending.map((e) => `<div class="card"><h4>${escapeHtml(e.title)}</h4><p>${escapeHtml(e.content.slice(0, 130))}</p><div class="row"><span class="mono">${escapeHtml(e.speakerRole)}</span><button type="button" class="btn open-e" data-id="${e.id}">Inspect</button><button type="button" class="btn btn-p rev-ok" data-id="${e.id}">Mark Reviewed</button></div></div>`).join('') : '<div class="card"><h4>All caught up</h4><p>Every active note is reviewed.</p></div>'}</div>`;
    host.querySelector('#btn-autotag').onclick = () => { const n = store.autoTagAll(); onRefreshAll(); onToast(`Added ${n} tags.`); };
    host.querySelector('#btn-approve-all').onclick = () => { pending.forEach((e) => { e.reviewed = true; }); store.save(); onRefreshAll(); onToast('Approved all pending notes.'); };
    host.querySelectorAll('.open-e').forEach((b) => b.onclick = () => { onSelectEntry(store.getById(b.dataset.id)); onSwitchView('map'); });
    host.querySelectorAll('.rev-ok').forEach((b) => b.onclick = () => { store.markReviewed(b.dataset.id); onRefreshAll(); });
    return;
  }

  if (view === 'ask') {
    const axes = ['pillar', 'speakerRole', 'type', 'folder', 'spaceId', 'privacy'];
    const forms = ['heatmap', 'list', 'bars', 'dots', 'coverage', 'compact'];
    host.innerHTML = `
      <h2>Ask, 6-Form Axis Tables &amp; Activity Waves</h2>
      <div class="card">
        <div class="row"><input id="ask-q" class="in" style="flex:1" placeholder="Ask across your local vault..." /><button type="button" id="ask-go" class="btn btn-p">Search</button></div>
        <div id="ask-out" class="muted-sm">Enter a question or keyword to retrieve cited local notes (no external API needed).</div>
      </div>
      <div class="card">
        <h4>Activity Waves (Last 12 Days)</h4>
        <canvas id="wave-canvas" class="wc"></canvas>
      </div>
      <div class="card">
        <h4>2-Axis Cross Table</h4>
        <div class="row">
          <label class="ctrl"><span class="lbl">ROW</span><select id="t-row" class="sel inline-sel">${axes.map((a) => `<option ${tableState.rowAxis === a ? 'selected' : ''}>${a}</option>`).join('')}</select></label>
          <label class="ctrl"><span class="lbl">COL</span><select id="t-col" class="sel inline-sel">${axes.map((a) => `<option ${tableState.colAxis === a ? 'selected' : ''}>${a}</option>`).join('')}</select></label>
          <label class="ctrl"><span class="lbl">FORM</span><select id="t-form" class="sel inline-sel">${forms.map((f) => `<option ${tableState.form === f ? 'selected' : ''}>${f}</option>`).join('')}</select></label>
        </div>
        <div id="table-slot">${buildTableHtml(active, tableState.rowAxis, tableState.colAxis, tableState.form)}</div>
      </div>`;
    drawWaves(host.querySelector('#wave-canvas'), active);
    const updateTbl = () => {
      tableState.rowAxis = host.querySelector('#t-row').value;
      tableState.colAxis = host.querySelector('#t-col').value;
      tableState.form = host.querySelector('#t-form').value;
      host.querySelector('#table-slot').innerHTML = buildTableHtml(active, tableState.rowAxis, tableState.colAxis, tableState.form);
    };
    host.querySelector('#t-row').onchange = updateTbl;
    host.querySelector('#t-col').onchange = updateTbl;
    host.querySelector('#t-form').onchange = updateTbl;
    host.querySelector('#ask-go').onclick = () => {
      const hits = store.search(host.querySelector('#ask-q').value, { includePrivate: store.state.settings.assistantGateUnlocked });
      const out = host.querySelector('#ask-out');
      out.innerHTML = hits.length
        ? hits.slice(0, 6).map((h) => `<div style="margin-top:6px"><button type="button" class="chip open-e" data-id="${h.entry.id}">${escapeHtml(h.entry.title)}</button> ${escapeHtml(h.entry.content.slice(0, 120))}...</div>`).join('')
        : 'No matching entries found.';
      out.querySelectorAll('.open-e').forEach((b) => b.onclick = () => { onSelectEntry(store.getById(b.dataset.id)); onSwitchView('map'); });
    };
    return;
  }

  if (view === 'resume') {
    const res = store.auditResume(store.state.settings.resumeDraft);
    host.innerHTML = `
      <h2>R&eacute;sum&eacute; Evidence Audit</h2>
      <p class="lead">Flags bullets backed by your sealed vault versus unsupported claims.</p>
      <textarea id="res-draft" class="ta" style="min-height:130px">${escapeHtml(store.state.settings.resumeDraft)}</textarea>
      <div class="row"><button type="button" id="res-run" class="btn btn-p">Re-Audit Claims</button></div>
      <div class="grid">${res.map((r) => `<div class="card"><span class="pill ${r.backed ? 'p-em' : 'p-ro'}" style="align-self:flex-start">${r.backed ? 'BACKED' : 'NO EVIDENCE IN VAULT'}</span><p>${escapeHtml(r.claim)}</p><div class="chips">${r.cites.map((c) => `<button type="button" class="chip open-e" data-id="${c.id}">${escapeHtml(c.title)} (${c.hash})</button>`).join('')}</div></div>`).join('')}</div>`;
    host.querySelector('#res-run').onclick = () => { store.state.settings.resumeDraft = host.querySelector('#res-draft').value; store.save(); renderSecondaryView('resume', host, ctx); };
    host.querySelectorAll('.open-e').forEach((b) => b.onclick = () => { onSelectEntry(store.getById(b.dataset.id)); onSwitchView('map'); });
    return;
  }

  if (view === 'spaces') {
    host.innerHTML = `
      <h2>Spaces &amp; Real AES-256-GCM E2EE</h2>
      <p class="lead">Export any Space as an encrypted PBKDF2 + AES-256-GCM envelope to share with teammates safely (${HAS_SUBTLE ? 'Web Crypto Ready' : 'Requires HTTPS'}).</p>
      <div class="card">
        <h4>Create New Space</h4>
        <div class="row"><input id="sp-name" class="in" style="width:220px" placeholder="Space name..." /><label class="row"><input id="sp-e2ee" type="checkbox" checked /> Mark E2EE</label><button type="button" id="sp-add" class="btn btn-p">Create</button></div>
      </div>
      <div class="grid">
        <div class="card">
          <h4>Encrypt &amp; Export Space</h4>
          <select id="sp-exp-id" class="sel">${store.state.spaces.map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('')}</select>
          <input id="sp-exp-pass" type="password" class="in" placeholder="Passphrase (min 4 chars)" />
          <button type="button" id="sp-exp-btn" class="btn btn-p">Download .e2ee.json</button>
        </div>
        <div class="card">
          <h4>Decrypt &amp; Import Space Bundle</h4>
          <textarea id="sp-imp-json" class="ta" style="min-height:80px" placeholder="Paste .e2ee.json bundle..."></textarea>
          <input id="sp-imp-pass" type="password" class="in" placeholder="Passphrase" />
          <button type="button" id="sp-imp-btn" class="btn">Decrypt &amp; Import</button>
        </div>
      </div>`;
    host.querySelector('#sp-add').onclick = () => {
      try { store.createSpace(host.querySelector('#sp-name').value, host.querySelector('#sp-e2ee').checked); onRefreshAll(); onToast('Space created.'); }
      catch (err) { onToast(err.message); }
    };
    host.querySelector('#sp-exp-btn').onclick = async () => {
      try {
        const spId = host.querySelector('#sp-exp-id').value;
        const pass = host.querySelector('#sp-exp-pass').value;
        const blob = await encryptSpacePayload(store.exportSpaceEntries(spId), pass);
        onDownload(`terrarium-${spId}.e2ee.json`, blob, 'application/json');
        onToast('Exported AES-256-GCM encrypted Space.');
      } catch (err) { onToast(err.message); }
    };
    host.querySelector('#sp-imp-btn').onclick = async () => {
      try {
        const list = await decryptSpacePayload(host.querySelector('#sp-imp-json').value, host.querySelector('#sp-imp-pass').value);
        const count = await store.importSpaceEntries(store.state.settings.activeSpace === 'all' ? 'team-e2ee' : store.state.settings.activeSpace, list);
        onRefreshAll();
        onToast(`Decrypted & imported ${count} entries.`);
      } catch (err) { onToast('Decrypt failed: ' + err.message); }
    };
    return;
  }

  if (view === 'connectors') {
    host.innerHTML = `
      <h2>Connectors, Model Choice &amp; Universal MCP</h2>
      <div class="grid">
        <div class="card">
          <h4>Model Provider Preference</h4>
          <select id="sel-model" class="sel">${MODEL_PROVIDERS.map((m) => `<option ${store.state.settings.modelProvider === m ? 'selected' : ''}>${m}</option>`).join('')}</select>
          <p>Zero outbound calls occur inside this static web app. Export configs below for optional local desktop helpers.</p>
          <div class="row">
            <button type="button" id="dl-mcp" class="btn">Download mcp.json</button>
            <button type="button" id="dl-man" class="btn">Ext manifest.json</button>
            <button type="button" id="dl-js" class="btn">Ext content.js</button>
          </div>
        </div>
        <div class="card">
          <h4>Test Gated MCP JSON-RPC Call</h4>
          <div class="row">
            <button type="button" id="mcp-list" class="btn">tools/list</button>
            <button type="button" id="mcp-srch" class="btn btn-p">search "hash"</button>
          </div>
          <pre id="mcp-out" class="code">Click a tool above to verify Gate &amp; No-AI enforcement.</pre>
        </div>
      </div>
      <div class="card"><h4>MCP Config Preview</h4><pre class="code">${escapeHtml(buildMcpConfigJson())}</pre></div>`;
    host.querySelector('#sel-model').onchange = (ev) => { store.state.settings.modelProvider = ev.target.value; store.save(); onToast('Saved provider: ' + ev.target.value); };
    host.querySelector('#dl-mcp').onclick = () => onDownload('terrarium-mcp.json', buildMcpConfigJson(), 'application/json');
    host.querySelector('#dl-man').onclick = () => onDownload('manifest.json', buildChromeExtManifest(), 'application/json');
    host.querySelector('#dl-js').onclick = () => onDownload('content.js', buildChromeExtContentJs(), 'text/javascript');
    host.querySelector('#mcp-list').onclick = async () => { host.querySelector('#mcp-out').textContent = JSON.stringify(await store.handleMcpRpc({ method: 'tools/list' }), null, 2); };
    host.querySelector('#mcp-srch').onclick = async () => { host.querySelector('#mcp-out').textContent = JSON.stringify(await store.handleMcpRpc({ method: 'tools/call', params: { name: 'terrarium_search', arguments: { query: 'hash' } } }), null, 2); };
    return;
  }

  if (view === 'privacy') {
    host.innerHTML = `
      <h2>Privacy Firewall, Passcode Gate &amp; Audit Tools</h2>
      <div class="grid">
        <div class="card">
          <h4>DLP &amp; Entropy Tester</h4>
          <textarea id="dlp-in" class="ta" style="min-height:70px" placeholder="Test text for API keys, seed phrases, health info, or entropy..."></textarea>
          <div class="row"><button type="button" id="dlp-run" class="btn btn-p">Inspect Text</button><span id="dlp-out" class="mono">Ready</span></div>
        </div>
        <div class="card">
          <h4>Binary Magic-Byte Sniffer</h4>
          <input id="sniff-file" type="file" class="in" />
          <div id="sniff-out" class="muted-sm">Choose any local file to inspect leading hex bytes &amp; signature.</div>
        </div>
        <div class="card">
          <h4>Assistant Gate Passcode</h4>
          <input id="gate-pass" type="password" class="in" placeholder="Leave blank to clear passcode" />
          <div class="row"><button type="button" id="gate-save" class="btn btn-p">Set Passcode</button><button type="button" id="btn-reset" class="btn btn-d">Reset Vault</button></div>
        </div>
        <div class="card">
          <h4>Excluded Terms (Comma-Separated)</h4>
          <input id="exc-terms" class="in" value="${escapeHtml(store.state.settings.excludedTerms.join(', '))}" />
          <button type="button" id="exc-save" class="btn">Save Excluded Terms</button>
        </div>
      </div>
      <div class="tw"><table><thead><tr><th>TIME</th><th>ACTOR</th><th>ACTION</th><th>DETAIL</th></tr></thead>
      <tbody>${store.state.auditLog.slice(0, 40).map((a) => `<tr><td>${escapeHtml(a.timestamp.slice(11, 19))}</td><td>${escapeHtml(a.actor)}</td><td><code>${escapeHtml(a.action)}</code></td><td>${escapeHtml(a.detail)}</td></tr>`).join('')}</tbody></table></div>`;
    host.querySelector('#dlp-run').onclick = () => {
      const txt = host.querySelector('#dlp-in').value;
      const r = inspectSafety(txt, store.state.settings.excludedTerms);
      const ent = shannonEntropy(txt).toFixed(2);
      host.querySelector('#dlp-out').textContent = r.blocked ? `BLOCKED: ${r.reason} | ${ent} b/B` : r.healthQuarantine ? `QUARANTINE (health) | ${ent} b/B` : `CLEAR | ${ent} b/B`;
    };
    host.querySelector('#sniff-file').onchange = async (ev) => {
      const f = ev.target.files?.[0];
      if (!f) return;
      const info = detectMagicBytes(await f.arrayBuffer());
      host.querySelector('#sniff-out').innerHTML = `<strong>${escapeHtml(info.fmt)}</strong><br><code>${escapeHtml(info.hex)}</code>`;
    };
    host.querySelector('#gate-save').onclick = async () => {
      await store.setGatePasscode(host.querySelector('#gate-pass').value);
      onToast(host.querySelector('#gate-pass').value ? 'Passcode hash saved locally.' : 'Passcode cleared.');
    };
    host.querySelector('#exc-save').onclick = () => {
      store.state.settings.excludedTerms = host.querySelector('#exc-terms').value.split(',').map((s) => s.trim()).filter(Boolean);
      store.save();
      onToast('Excluded terms updated.');
    };
    host.querySelector('#btn-reset').onclick = async () => {
      if (!confirm('Reset vault back to default seed entries?')) return;
      await store.seedFresh();
      onRefreshAll();
      onSwitchView('map');
      onToast('Vault reset.');
    };
  }
}
