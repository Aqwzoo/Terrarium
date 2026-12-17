import { detectMagicBytes } from './crypto.js';

function stripFrontmatter(raw) {
  const m = String(raw || '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { body: raw, tags: [], title: null };
  const fm = m[1];
  const tagsMatch = fm.match(/tags:\s*\[([^\]]*)\]/i);
  const titleMatch = fm.match(/title:\s*["']?([^"'\n]+)["']?/i);
  const tags = tagsMatch ? tagsMatch[1].split(',').map((s) => s.trim()).filter(Boolean) : [];
  return { body: raw.slice(m[0].length), tags, title: titleMatch ? titleMatch[1].trim() : null };
}

function parseChatGptJson(arr) {
  const items = [];
  for (const conv of arr.slice(0, 25)) {
    const title = conv.title || 'ChatGPT Conversation';
    const mapping = conv.mapping || {};
    const lines = [];
    for (const node of Object.values(mapping)) {
      const msg = node && node.message;
      if (!msg || !msg.content || !Array.isArray(msg.content.parts)) continue;
      const role = msg.author?.role === 'assistant' ? 'assistant' : 'human';
      const txt = msg.content.parts.filter((p) => typeof p === 'string').join('\n').trim();
      if (txt) lines.push(`[${role}]: ${txt}`);
    }
    if (lines.length) {
      items.push({ title, content: lines.join('\n\n'), pillar: 'capture', type: 'chat', folder: '01-Capture', speakerRole: 'human', source: 'chatgpt_export', tags: ['chatgpt'] });
    }
  }
  return items;
}

function parseWhatsAppTxt(text, name) {
  const lines = text.split(/\r?\n/).filter(Boolean);
  const senders = new Set();
  const body = [];
  for (const ln of lines.slice(0, 400)) {
    const m = ln.match(/^\[?[\d\/.,:\sAPMapm-]+\]?\s*(?:-\s*)?([^:]{1,36}):\s+(.+)$/);
    if (m) { senders.add(m[1].trim()); body.push(`**${m[1].trim()}:** ${m[2]}`); }
    else body.push(ln);
  }
  return [{
    title: name.replace(/\.txt$/i, '') || 'WhatsApp Thread',
    content: body.join('\n'),
    pillar: 'capture', type: 'chat', folder: '01-Capture',
    speakerRole: senders.size > 1 ? 'other' : 'human',
    source: 'whatsapp_txt', tags: ['whatsapp']
  }];
}

function parseKindleClippings(text) {
  const blocks = text.split('==========').map((b) => b.trim()).filter(Boolean);
  return blocks.slice(0, 20).map((b) => {
    const lines = b.split(/\r?\n/).filter(Boolean);
    const title = lines[0]?.slice(0, 72) || 'Kindle Highlight';
    const quote = lines.slice(2).join('\n').trim() || b;
    return { title: 'Kindle: ' + title, content: '> ' + quote, pillar: 'capture', type: 'note', folder: '01-Capture', speakerRole: 'other', source: 'kindle', tags: ['kindle', 'highlight'] };
  });
}

function parseDiscordOrSlack(json, name) {
  const msgs = Array.isArray(json.messages) ? json.messages : (Array.isArray(json) ? json : []);
  const lines = msgs.slice(0, 250).map((m) => `**${m.author?.name || m.user || 'member'}:** ${m.content || m.text || ''}`).filter((l) => l.length > 10);
  if (!lines.length) return [];
  return [{ title: name.replace(/\.json$/i, ''), content: lines.join('\n'), pillar: 'capture', type: 'chat', folder: '01-Capture', speakerRole: 'other', source: 'msg_json', tags: ['chat-archive'] }];
}

export async function parseImportedFile(file) {
  const name = file.name || 'upload';
  const ext = name.includes('.') ? name.split('.').pop().toLowerCase() : '';
  const isBinary = ['png', 'jpg', 'jpeg', 'gif', 'pdf', 'zip', 'wav', 'bin'].includes(ext);

  if (isBinary) {
    const buf = await file.arrayBuffer();
    const { fmt, hex } = detectMagicBytes(buf);
    return {
      kind: 'entries',
      items: [{
        title: `Binary Metadata: ${name}`,
        content: `### Binary File Fingerprinted\n- Name: ${name}\n- Size: ${file.size} bytes\n- Magic Signature: **${fmt}**\n- Leading Bytes: \`${hex}\``,
        pillar: 'record', type: 'note', folder: '02-Record', speakerRole: 'human', source: 'binary_sniff', tags: ['binary', 'metadata']
      }]
    };
  }

  const raw = await file.text();
  if (ext === 'json') {
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.entries) && Array.isArray(parsed.ledgerChain)) {
      return { kind: 'vault', raw };
    }
    if (Array.isArray(parsed) && parsed[0]?.mapping) {
      return { kind: 'entries', items: parseChatGptJson(parsed) };
    }
    if (Array.isArray(parsed?.messages) || (Array.isArray(parsed) && parsed[0]?.content && parsed[0]?.author)) {
      return { kind: 'entries', items: parseDiscordOrSlack(parsed, name) };
    }
    return {
      kind: 'entries',
      items: [{ title: name, content: '```json\n' + raw.slice(0, 6000) + '\n```', pillar: 'capture', type: 'note', folder: '01-Capture', speakerRole: 'human', source: 'json_drop', tags: ['json'] }]
    };
  }

  if (name.toLowerCase().includes('clippings') && raw.includes('==========')) {
    return { kind: 'entries', items: parseKindleClippings(raw) };
  }
  if (ext === 'txt' && /^\[?\d{1,2}\/\d{1,2}\/\d{2,4}/m.test(raw)) {
    return { kind: 'entries', items: parseWhatsAppTxt(raw, name) };
  }

  const { body, tags, title } = stripFrontmatter(raw);
  return {
    kind: 'entries',
    items: [{
      title: title || name.replace(/\.(md|txt)$/i, ''),
      content: body.trim().slice(0, 12000),
      pillar: ext === 'md' ? 'brain' : 'capture',
      type: 'note',
      folder: ext === 'md' ? '04-SecondBrain' : '01-Capture',
      speakerRole: 'human',
      source: ext === 'md' ? 'obsidian' : 'file_drop',
      tags: tags.length ? tags : [ext || 'file']
    }]
  };
}

export async function pickObsidianFolder() {
  if (!window.showDirectoryPicker) {
    throw new Error('Folder picker requires Chrome or Edge over HTTPS.');
  }
  const dir = await window.showDirectoryPicker();
  const items = [];
  let seen = 0;
  for await (const [name, handle] of dir.entries()) {
    if (handle.kind !== 'file' || !name.toLowerCase().endsWith('.md')) continue;
    const f = await handle.getFile();
    const raw = await f.text();
    const { body, tags, title } = stripFrontmatter(raw);
    items.push({
      title: title || name.replace(/\.md$/i, ''),
      content: body.trim().slice(0, 12000),
      pillar: 'brain', type: 'note', folder: '04-SecondBrain',
      speakerRole: 'human', source: 'obsidian', tags: tags.length ? tags : ['obsidian']
    });
    if (++seen >= 40) break;
  }
  return items;
}

export function buildMcpConfigJson() {
  return JSON.stringify({
    mcpServers: {
      terrarium: {
        command: 'terrarium-mcp',
        args: ['--vault', '~/.terrarium/vault.json', '--require-gate'],
        clients: ['Claude Code', 'Claude Desktop', 'Codex CLI', 'Gemini CLI', 'Cursor', 'Windsurf']
      }
    }
  }, null, 2);
}

export function buildChromeExtManifest() {
  return JSON.stringify({
    manifest_version: 3,
    name: 'Terrarium Web Chat Bridge',
    version: '1.0.0',
    permissions: ['activeTab', 'clipboardWrite'],
    content_scripts: [{
      matches: ['https://chatgpt.com/*', 'https://claude.ai/*', 'https://gemini.google.com/*'],
      js: ['content.js']
    }]
  }, null, 2);
}

export function buildChromeExtContentJs() {
  return `// Terrarium Web Chat Clipper (paste into your local Chrome extension folder)\n(() => {\n  const text = document.body.innerText.slice(0, 12000);\n  const md = '# Captured Web Chat\\nSource: ' + location.href + '\\n\\n' + text;\n  console.log('Terrarium ready to clip', md.length, 'chars');\n})();\n`;
}
