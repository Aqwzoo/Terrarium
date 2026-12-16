export const AI_PROVIDER_PRESETS = {
  anthropic: {
    label: 'Anthropic Claude',
    model: 'claude-sonnet-4-20250514',
    baseUrl: 'https://api.anthropic.com/v1/messages'
  },
  gemini: {
    label: 'Google Gemini',
    model: 'gemini-2.5-flash',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/models'
  },
  openai: {
    label: 'OpenAI',
    model: 'gpt-4o',
    baseUrl: 'https://api.openai.com/v1/chat/completions'
  },
  openrouter: {
    label: 'OpenRouter',
    model: 'anthropic/claude-sonnet-4',
    baseUrl: 'https://openrouter.ai/api/v1/chat/completions'
  }
};

const GENERATOR_DIRECTIVES = {
  game_assignment: {
    label: 'Full Game Assignment',
    systemHint:
      'Produce a complete, runnable single-file game assignment (supporting HTML5 Canvas/JS, Python, or C++), including clear student objectives, core mechanics breakdown, and 2-3 new linked subsystem nodes.'
  },
  quiz_vocab: {
    label: 'In-Game Quiz & Vocab System',
    systemHint:
      'Generate a runnable interactive in-game quiz & vocabulary checkpoint system featuring dialogue trivia gates, term-matching mechanics, score multipliers, and linked curriculum nodes.'
  },
  procedural_3d_hardware: {
    label: 'Procedural 3D / Hardware Model',
    systemHint:
      'Generate procedural Three.js / WebGL / C++ geometry and simulation code for realistic computer hardware components (CPUs, motherboards, GPUs, RAM modules, logic gates, and simulated ALU execution) plus linked hardware nodes.'
  },
  ctf_crypto_lab: {
    label: 'Educational CTF & Crypto Lab',
    systemHint:
      'Design a safe, self-contained educational Capture-The-Flag (CTF) and cryptography lab covering Caesar/RSA/XOR ciphers, hex/base64 forensics, packet/log inspection, and OSINT verification exercises with linked challenge nodes.'
  },
  apps_script_lab: {
    label: 'Google Apps Script Lab',
    systemHint:
      'Generate a ready-to-deploy Google Apps Script classroom web app (Code.gs + Index.html) with spreadsheet submission logging, auto-grading hooks, and linked deployment nodes.'
  },
  rubric_starter_code: {
    label: 'Grading Rubric & Starter Code',
    systemHint:
      'Generate scaffolded // TODO: student starter code templates paired with a rigorous 100-point analytical grading rubric and linked assessment nodes.'
  }
};

function detectGeneratorKey(promptText, explicitKey) {
  if (explicitKey && GENERATOR_DIRECTIVES[explicitKey]) return explicitKey;
  const p = String(promptText || '').toLowerCase();
  if (p.includes('quiz') || p.includes('vocab') || p.includes('trivia')) {
    return 'quiz_vocab';
  }
  if (
    p.includes('3d') ||
    p.includes('hardware') ||
    p.includes('motherboard') ||
    p.includes('logic gate') ||
    p.includes('cpu')
  ) {
    return 'procedural_3d_hardware';
  }
  if (
    p.includes('ctf') ||
    p.includes('crypto') ||
    p.includes('caesar') ||
    p.includes('xor') ||
    p.includes('forensics')
  ) {
    return 'ctf_crypto_lab';
  }
  if (p.includes('apps script') || p.includes('code.gs')) {
    return 'apps_script_lab';
  }
  if (p.includes('rubric') || p.includes('starter code') || p.includes('todo')) {
    return 'rubric_starter_code';
  }
  if (p.includes('game assignment') || p.includes('single-file game')) {
    return 'game_assignment';
  }
  return 'general';
}

function buildOfflineSynthesis(generatorKey, activeNode, neighborNodes) {
  const topic = activeNode?.title || 'Cxrpos Core';
  const arch = activeNode?.archetype || 'SYS';
  const neighborNames = (neighborNodes || [])
    .slice(0, 4)
    .map((n) => '[[' + n.title + ']]')
    .join(', ');

  if (generatorKey === 'game_assignment') {
    const modA = topic + ' — Playable Prototype';
    const modB = topic + ' — State & Collision Loop';
    return {
      reply:
        '### Full Game Assignment: ' +
        topic +
        '\n' +
        'Anchored to [[' +
        topic +
        ']]' +
        (neighborNames ? ' (connected to ' + neighborNames + ')' : '') +
        '. Below is a self-contained single-file HTML5 Canvas starter game assignment:\n\n' +
        '```html\n' +
        '<!DOCTYPE html>\n<html><body style="margin:0;background:#000;color:#fff;font-family:monospace">\n' +
        '<canvas id="c" width="640" height="360"></canvas>\n<script>\n' +
        'const ctx = c.getContext("2d");\n' +
        'let player = { x: 80, y: 180, vy: 0, score: 0 };\n' +
        'let pulse = { x: 600, y: 180, r: 12 };\n' +
        'window.onkeydown = (e) => { if (e.code === "Space") player.vy = -7; };\n' +
        'function loop() {\n' +
        '  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, 640, 360);\n' +
        '  player.vy += 0.35; player.y = Math.max(16, Math.min(344, player.y + player.vy));\n' +
        '  pulse.x -= 4; if (pulse.x < -20) { pulse.x = 640; pulse.y = 40 + Math.random() * 280; player.score++; }\n' +
        '  ctx.fillStyle = "#06b6d4"; ctx.fillRect(player.x - 10, player.y - 10, 20, 20);\n' +
        '  ctx.fillStyle = "#f43f5e"; ctx.beginPath(); ctx.arc(pulse.x, pulse.y, pulse.r, 0, Math.PI * 2); ctx.fill();\n' +
        '  ctx.fillStyle = "#fff"; ctx.fillText("TOPIC: ' +
        topic.replace(/"/g, '') +
        ' | SCORE: " + player.score, 14, 22);\n' +
        '  requestAnimationFrame(loop);\n' +
        '}\nloop();\n</script></body></html>\n' +
        '```',
      actions: [
        {
          type: 'create_node',
          title: modA,
          archetype: 'MECH',
          status: 'Prototype',
          engine: 'HTML5 / WebGL',
          content:
            '### Single-File Game Assignment\nParent: [[' +
            topic +
            ']]\n- Fixed-timestep 60 FPS loop\n- Keyboard impulse & scoring telemetry'
        },
        {
          type: 'create_node',
          title: modB,
          archetype: 'SYS',
          status: 'Planned',
          engine: 'HTML5 / WebGL',
          content:
            '### State & Collision Specification\nLinked to [[' +
            modA +
            ']] and [[' +
            topic +
            ']].'
        }
      ]
    };
  }

  if (generatorKey === 'quiz_vocab') {
    const modA = topic + ' — Trivia Gate Engine';
    const modB = topic + ' — Vocab Term Deck';
    return {
      reply:
        '### In-Game Quiz & Vocab Checkpoint System (' +
        topic +
        ')\n' +
        'Embeds interactive dialogue trivia gates and term-matching checkpoints directly into the game loop:\n\n' +
        '```javascript\n' +
        'const VOCAB_GATES = [\n' +
        '  { term: "Deterministic Tick", prompt: "Guarantees identical simulation steps across clients?", choices: ["Fixed Timestep", "Random Jitter"], answer: 0 },\n' +
        '  { term: "Spatial Hash Grid", prompt: "Reduces broadphase collision checks from O(N^2) to?", choices: ["O(N)", "O(N!)"], answer: 0 }\n' +
        '];\n' +
        'export function evaluateGate(gateIdx, selectedIdx, playerState) {\n' +
        '  const gate = VOCAB_GATES[gateIdx];\n' +
        '  const passed = gate && gate.answer === selectedIdx;\n' +
        '  if (passed) { playerState.unlockedGates.push(gate.term); playerState.xp += 100; }\n' +
        '  return { passed, xp: playerState.xp };\n' +
        '}\n' +
        '```',
      actions: [
        {
          type: 'create_node',
          title: modA,
          archetype: 'MECH',
          status: 'Active',
          engine: 'Custom / Web',
          content:
            '### Dialogue Trivia Gate Engine\nAnchored to [[' +
            topic +
            ']]. Pauses hazard timers while presenting term-matching checkpoints.'
        },
        {
          type: 'create_node',
          title: modB,
          archetype: 'LAB',
          status: 'Planned',
          engine: 'Custom / Web',
          content:
            '### Domain Vocabulary Term Deck\nFeeds [[' +
            modA +
            ']] with structured definitions and distractor options.'
        }
      ]
    };
  }

  if (generatorKey === 'procedural_3d_hardware') {
    const modA = topic + ' — 3D PCB & Socket Mesh';
    const modB = topic + ' — Simulated ALU & Logic Gates';
    return {
      reply:
        '### Procedural 3D Hardware & Logic Gate Simulation (' +
        topic +
        ')\n' +
        'Generates a procedural Three.js motherboard + CPU socket + live NAND/XOR gate simulator:\n\n' +
        '```javascript\n' +
        'import * as THREE from "three";\n' +
        'export function buildMotherboardAssembly() {\n' +
        '  const board = new THREE.Group();\n' +
        '  const pcb = new THREE.Mesh(\n' +
        '    new THREE.BoxGeometry(12, 0.25, 9),\n' +
        '    new THREE.MeshStandardMaterial({ color: 0x090d16, metalness: 0.4, roughness: 0.5 })\n' +
        '  );\n' +
        '  const cpuDie = new THREE.Mesh(\n' +
        '    new THREE.BoxGeometry(2.4, 0.35, 2.4),\n' +
        '    new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x083344 })\n' +
        '  );\n' +
        '  cpuDie.position.set(-1.5, 0.3, -0.8);\n' +
        '  board.add(pcb, cpuDie);\n' +
        '  return board;\n' +
        '}\n' +
        'export const halfAdder = (a, b) => ({ sum: a ^ b, carry: a & b });\n' +
        '```',
      actions: [
        {
          type: 'create_node',
          title: modA,
          archetype: 'SYS',
          status: 'Prototype',
          engine: 'Three.js / GLSL',
          content:
            '### Procedural 3D Hardware Geometry\nParent: [[' +
            topic +
            ']]\n- PCB substrate, CPU heatspreader, DIMM slots, and PCIe lanes'
        },
        {
          type: 'create_node',
          title: modB,
          archetype: 'LAB',
          status: 'Active',
          engine: 'Custom / Web',
          content:
            '### Simulated Logic Gates & ALU\nConnected to [[' +
            modA +
            ']]. Evaluates NAND, XOR, Half-Adder, and 4-bit register states.'
        }
      ]
    };
  }

  if (generatorKey === 'ctf_crypto_lab') {
    const modA = topic + ' — Cipher & XOR Forensics';
    const modB = topic + ' — Packet & Log Inspection Lab';
    return {
      reply:
        '### Educational CTF & Cryptography Lab (' +
        topic +
        ')\n' +
        'Safe, self-contained classroom puzzles covering Caesar/XOR ciphers, Base64/Hex decoding, and log verification:\n\n' +
        '```javascript\n' +
        '// Challenge 1: Single-Byte XOR + Hex Forensics\n' +
        'export function xorHexDecode(hexStr, keyByte) {\n' +
        '  let out = "";\n' +
        '  for (let i = 0; i < hexStr.length; i += 2) {\n' +
        '    out += String.fromCharCode(parseInt(hexStr.slice(i, i + 2), 16) ^ keyByte);\n' +
        '  }\n' +
        '  return out;\n' +
        '}\n' +
        '// Sample Flag: xorHexDecode("616a70726d715961766b", 0x22) -> "CXRPOS{...}"\n' +
        '```',
      actions: [
        {
          type: 'create_node',
          title: modA,
          archetype: 'LAB',
          status: 'Verified',
          engine: 'Custom / Web',
          content:
            '### Classical Ciphers & Encoding Forensics\nParent: [[' +
            topic +
            ']]\n- Caesar rotation, XOR key recovery, Base64 & Hex inspection'
        },
        {
          type: 'create_node',
          title: modB,
          archetype: 'QA',
          status: 'Planned',
          engine: 'Custom / Web',
          content:
            '### Packet & Telemetry Log Inspection\nLinked to [[' +
            modA +
            ']]. Students audit timestamps and verify public OSINT artifacts.'
        }
      ]
    };
  }

  if (generatorKey === 'apps_script_lab') {
    const modA = topic + ' — Code.gs Backend';
    const modB = topic + ' — Index.html Classroom Portal';
    return {
      reply:
        '### Google Apps Script Classroom Lab (' +
        topic +
        ')\n' +
        'Ready-to-deploy `Code.gs` web app endpoint with Google Sheets telemetry logging:\n\n' +
        '```javascript\n' +
        '// Code.gs\n' +
        'function doGet() {\n' +
        '  return HtmlService.createHtmlOutputFromFile("Index")\n' +
        '    .setTitle("CXRPOS Lab — ' +
        topic.replace(/"/g, '') +
        '");\n' +
        '}\n' +
        'function recordSubmission(studentEmail, artifactJson) {\n' +
        '  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();\n' +
        '  sheet.appendRow([new Date(), studentEmail, artifactJson]);\n' +
        '  return { ok: true, timestamp: new Date().toISOString() };\n' +
        '}\n' +
        '```',
      actions: [
        {
          type: 'create_node',
          title: modA,
          archetype: 'LAB',
          status: 'Active',
          engine: 'Google Apps Script',
          content:
            '### Code.gs Web App Controller\nParent: [[' +
            topic +
            ']]\n- `doGet()` HTML service + `SpreadsheetApp` submission logger'
        },
        {
          type: 'create_node',
          title: modB,
          archetype: 'UI',
          status: 'Planned',
          engine: 'Google Apps Script',
          content:
            '### Index.html Student Submission View\nPairs with [[' + modA + ']].'
        }
      ]
    };
  }

  if (generatorKey === 'rubric_starter_code') {
    const modA = topic + ' — // TODO: Starter Template';
    const modB = topic + ' — 100-Point Grading Rubric';
    return {
      reply:
        '### Grading Rubric & Starter Code (' +
        topic +
        ')\n' +
        'Scaffolded `// TODO:` implementation template and 100-point rubric:\n\n' +
        '```javascript\n' +
        'export function solveModule(inputState) {\n' +
        '  // TODO 1 (25 pts): Validate input boundaries and initialize state\n' +
        '  // TODO 2 (40 pts): Implement core deterministic update step\n' +
        '  // TODO 3 (35 pts): Return normalized output telemetry object\n' +
        '  throw new Error("Student implementation required");\n' +
        '}\n' +
        '```',
      actions: [
        {
          type: 'create_node',
          title: modA,
          archetype: 'DOC',
          status: 'Active',
          engine: 'Custom / Web',
          content:
            '### Scaffolded Starter Code\nParent: [[' +
            topic +
            ']]\nContains structured `// TODO:` checkpoints with unit assertions.'
        },
        {
          type: 'create_node',
          title: modB,
          archetype: 'QA',
          status: 'Verified',
          engine: 'Custom / Web',
          content:
            '### 100-Point Analytical Rubric\nEvaluates [[' +
            modA +
            ']]: Correctness (40), Edge-Case Safety (25), Complexity (20), Clarity (15).'
        }
      ]
    };
  }

  const childTitle = topic + ' — Sub-Module';
  return {
    reply:
      '### Architectural Expansion: ' +
      topic +
      '\n' +
      'Synthesized a linked child specification for [[' +
      topic +
      ']] (`' +
      arch +
      '`). Enter a BYOK API key in Settings anytime to switch from built-in synthesis to live Claude, Gemini, OpenAI, or OpenRouter generation.',
    actions: [
      {
        type: 'create_node',
        title: childTitle,
        archetype: arch,
        status: 'Planned',
        engine: activeNode?.engine || 'Custom / Web',
        content:
          '### ' +
          childTitle +
          '\nDerived from [[' +
          topic +
          ']]. Define interfaces, invariants, and test vectors.'
      }
    ]
  };
}

function parseJsonActionsFromReply(rawText) {
  const text = String(rawText || '');
  const match = text.match(/```json-actions\s*([\s\S]*?)```/i);
  if (!match) {
    return { cleanReply: text, actions: [] };
  }
  const cleanReply = text.replace(match[0], '').trim();
  try {
    const parsed = JSON.parse(match[1].trim());
    const actions = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.actions)
      ? parsed.actions
      : [];
    return { cleanReply, actions };
  } catch {
    return { cleanReply, actions: [] };
  }
}

export async function testAiConnection(aiConfig = {}) {
  const provider = aiConfig.provider || 'anthropic';
  const apiKey = String(aiConfig.apiKey || '').trim();
  if (!apiKey) {
    return { ok: true, message: 'Offline mode active (no key needed)' };
  }

  const preset = AI_PROVIDER_PRESETS[provider] || AI_PROVIDER_PRESETS.anthropic;
  const model = String(aiConfig.model || preset.model).trim();
  const baseUrl = String(aiConfig.baseUrl || preset.baseUrl).trim();

  if (provider === 'anthropic') {
    const res = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model,
        max_tokens: 16,
        messages: [{ role: 'user', content: 'Reply OK' }]
      })
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return { ok: true, message: 'Claude connected' };
  }

  if (provider === 'gemini') {
    const url =
      baseUrl.replace(/\/$/, '') +
      '/' +
      encodeURIComponent(model) +
      ':generateContent?key=' +
      encodeURIComponent(apiKey);
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: 'Reply OK' }] }]
      })
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return { ok: true, message: 'Gemini connected' };
  }

  const res = await fetch(baseUrl, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      Authorization: 'Bearer ' + apiKey
    },
    body: JSON.stringify({
      model,
      max_tokens: 16,
      messages: [{ role: 'user', content: 'Reply OK' }]
    })
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return { ok: true, message: preset.label + ' connected' };
}

export async function queryAiCoDesigner({
  prompt,
  activeNode,
  neighborNodes = [],
  history = [],
  aiConfig = {},
  generatorType = ''
} = {}) {
  const genKey = detectGeneratorKey(prompt, generatorType);
  const apiKey = String(aiConfig.apiKey || '').trim();

  // If no BYOK key is configured yet, immediately run deterministic offline synthesis
  if (!apiKey) {
    return buildOfflineSynthesis(genKey, activeNode, neighborNodes);
  }

  const provider = aiConfig.provider || 'anthropic';
  const preset = AI_PROVIDER_PRESETS[provider] || AI_PROVIDER_PRESETS.anthropic;
  const model = String(aiConfig.model || preset.model).trim();
  const baseUrl = String(aiConfig.baseUrl || preset.baseUrl).trim();
  const temperature = Number.isFinite(Number(aiConfig.temperature))
    ? Number(aiConfig.temperature)
    : 0.65;

  const directive = GENERATOR_DIRECTIVES[genKey]?.systemHint || '';
  const systemPrompt =
    'You are the CXRPOS Neural Architecture & Curriculum Co-Designer. ' +
    'Active node: "' +
    (activeNode?.title || 'Cxrpos Core') +
    '" (Archetype: ' +
    (activeNode?.archetype || 'SYS') +
    '). ' +
    (directive ? 'Task directive: ' + directive + ' ' : '') +
    'Respond in concise Markdown. At the end of your reply, include a fenced ```json-actions block with JSON: ' +
    '{"actions":[{"type":"create_node","title":"New Node Title","archetype":"SYS","status":"Planned","content":"Markdown body"}]}.';

  const recentMessages = (history || [])
    .slice(-6)
    .map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content || '')
    }));
  recentMessages.push({ role: 'user', content: String(prompt || '') });

  let rawReply = '';

  if (provider === 'anthropic') {
    const res = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model,
        max_tokens: 2048,
        temperature,
        system: systemPrompt,
        messages: recentMessages
      })
    });
    if (!res.ok) {
      throw new Error('Anthropic API error (' + res.status + ')');
    }
    const data = await res.json();
    rawReply = (data.content || [])
      .map((part) => part.text || '')
      .join('\n');
  } else if (provider === 'gemini') {
    const url =
      baseUrl.replace(/\/$/, '') +
      '/' +
      encodeURIComponent(model) +
      ':generateContent?key=' +
      encodeURIComponent(apiKey);
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: recentMessages.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }]
        })),
        generationConfig: { temperature, maxOutputTokens: 2048 }
      })
    });
    if (!res.ok) {
      throw new Error('Gemini API error (' + res.status + ')');
    }
    const data = await res.json();
    rawReply =
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('\n') || '';
  } else {
    const res = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        Authorization: 'Bearer ' + apiKey
      },
      body: JSON.stringify({
        model,
        temperature,
        max_tokens: 2048,
        messages: [{ role: 'system', content: systemPrompt }, ...recentMessages]
      })
    });
    if (!res.ok) {
      throw new Error(preset.label + ' API error (' + res.status + ')');
    }
    const data = await res.json();
    rawReply = data.choices?.[0]?.message?.content || '';
  }

  const parsed = parseJsonActionsFromReply(rawReply);
  return {
    reply: parsed.cleanReply || 'Synthesis complete.',
    actions: parsed.actions
  };
}

export default queryAiCoDesigner;
