export const AI_PROVIDER_PRESETS = {
  anthropic: {
    label: 'Claude (Anthropic)',
    model: 'claude-sonnet-4-20250514',
    baseUrl: 'https://api.anthropic.com/v1/messages'
  },
  gemini: {
    label: 'Google Gemini',
    model: 'gemini-2.5-flash',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'
  },
  openai: {
    label: 'OpenAI',
    model: 'gpt-4o-mini',
    baseUrl: 'https://api.openai.com/v1/chat/completions'
  },
  openrouter: {
    label: 'OpenRouter',
    model: 'anthropic/claude-sonnet-4',
    baseUrl: 'https://openrouter.ai/api/v1/chat/completions'
  }
};

const SYSTEM_INSTRUCTION = [
  'You are the CXRPOS Spatial Game-Dev & Computer Science Educator Co-Designer.',
  'CXRPOS is a local-first 2D dendritic knowledge graph where nodes connect via [[WikiLinks]].',
  'Archetypes: SYS (Architecture), CODE (Logic/C++/JS), GFX (Shaders/Rendering), PHYS (Physics/Math), UI (Diegetic HUD), LVL (Levels/Procedural), AI (Behavior/Agents), ART (Audio/Visuals), BUG (Edge-Cases/Security), TASK (Rubrics/Milestones).',
  'When asked to architect systems, generate full coding assignments, produce 100% single-file HTML5/JS or C++ starter code with // TODO: markers, build Google Apps Script labs (Code.gs + Index.html), or create 100-point grading rubrics & tests:',
  '1) Give a concise, direct technical explanation in Markdown.',
  '2) Include a ```cxrpos-actions fenced JSON block containing an array of graph mutations so CXRPOS spawns interconnected nodes automatically:',
  '```cxrpos-actions',
  '[',
  '  {',
  '    "type": "create_note",',
  '    "title": "Exact New Node Title",',
  '    "parentTitle": "Focused Node Title",',
  '    "archetype": "CODE",',
  '    "status": "In Progress",',
  '    "tags": ["assignment", "starter-code"],',
  '    "content": "## Specification\\n- Connects to [[Focused Node Title]]\\n\\n```cpp\\n// TODO: Implement step\\n```"',
  '  }',
  ']',
  '```',
  'Supported action types: "create_note", "append_note" (targetTitle, appendContent), "link_notes" (sourceTitle, targetTitle).',
  'Always embed [[WikiLinks]] inside node content so the 2D dendritic canvas draws glowing filaments between related nodes.'
].join('\n');

function extractActions(rawText) {
  const actions = [];
  const blockRegex = /```cxrpos-actions\s*([\s\S]*?)```/gi;
  let match;
  while ((match = blockRegex.exec(rawText)) !== null) {
    try {
      const parsed = JSON.parse(match[1].trim());
      if (Array.isArray(parsed)) {
        actions.push(...parsed);
      } else if (parsed && Array.isArray(parsed.actions)) {
        actions.push(...parsed.actions);
      }
    } catch {
      // Ignore malformed JSON action fences
    }
  }
  const cleanReply = rawText.replace(blockRegex, '').trim();
  return { reply: cleanReply || 'Graph updates synthesized.', actions };
}

export async function testAiConnection(aiConfig) {
  const provider = aiConfig?.provider || 'anthropic';
  const preset = AI_PROVIDER_PRESETS[provider] || AI_PROVIDER_PRESETS.anthropic;
  const model = (aiConfig?.model || preset.model).trim();
  const baseUrl = (aiConfig?.baseUrl || preset.baseUrl).trim();
  const apiKey = (aiConfig?.apiKey || '').trim();

  if (!apiKey) {
    throw new Error('No API key provided.');
  }

  const startedAt = performance.now();

  if (provider === 'anthropic') {
    const res = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model,
        max_tokens: 16,
        messages: [{ role: 'user', content: 'Reply with OK.' }]
      })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || 'Anthropic HTTP ' + res.status);
    }
  } else if (provider === 'gemini') {
    const url = baseUrl.includes(':generateContent')
      ? baseUrl
      : '[https://generativelanguage.googleapis.com/v1beta/models/](https://generativelanguage.googleapis.com/v1beta/models/)' + encodeURIComponent(model) + ':generateContent';

    const res = await fetch(url + '?key=' + encodeURIComponent(apiKey), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: 'Reply with OK.' }] }],
        generationConfig: { maxOutputTokens: 16 }
      })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || 'Gemini HTTP ' + res.status);
    }
  } else {
    const headers = {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + apiKey
    };
    if (provider === 'openrouter') {
      headers['HTTP-Referer'] = window.location.origin;
      headers['X-Title'] = 'CXRPOS Spatial Studio';
    }
    const res = await fetch(baseUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model,
        max_tokens: 16,
        messages: [{ role: 'user', content: 'Reply with OK.' }]
      })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || 'Provider HTTP ' + res.status);
    }
  }

  const elapsedMs = Math.round(performance.now() - startedAt);
  return { ok: true, provider: preset.label, model, elapsedMs };
}

export async function queryAiCoDesigner({
  prompt,
  activeNode,
  neighborNodes,
  history,
  aiConfig
}) {
  const provider = aiConfig?.provider || 'anthropic';
  const preset = AI_PROVIDER_PRESETS[provider] || AI_PROVIDER_PRESETS.anthropic;
  const model = (aiConfig?.model || preset.model).trim();
  const baseUrl = (aiConfig?.baseUrl || preset.baseUrl).trim();
  const apiKey = (aiConfig?.apiKey || '').trim();
  const temperature = typeof aiConfig?.temperature === 'number' ? aiConfig.temperature : 0.65;

  if (!apiKey) {
    throw new Error(
      'No API key configured. Open Settings -> BYOK AI Provider to add your Claude, Gemini, OpenAI, or OpenRouter key, or use "Copy for Claude / Gemini" in the top bar.'
    );
  }

  const contextLines = [];
  if (activeNode) {
    contextLines.push('=== FOCUSED SYSTEM NODE ===');
    contextLines.push('Title: ' + activeNode.title);
    contextLines.push('Archetype: ' + activeNode.archetype + ' | Status: ' + activeNode.status);
    if (Array.isArray(activeNode.tags) && activeNode.tags.length > 0) {
      contextLines.push('Tags: ' + activeNode.tags.join(', '));
    }
    contextLines.push('Content:\n' + (activeNode.content || '(empty)'));
  }

  if (Array.isArray(neighborNodes) && neighborNodes.length > 0) {
    contextLines.push('\n=== CONNECTED NEIGHBOR NODES ===');
    neighborNodes.slice(0, 8).forEach((nb) => {
      contextLines.push(
        '- [[' + nb.title + ']] (' + nb.archetype + ', ' + nb.status + '): ' +
        String(nb.content || '').slice(0, 260).replace(/\n+/g, ' ')
      );
    });
  }

  const fullUserTurn = contextLines.join('\n') + '\n\n=== USER / EDUCATOR REQUEST ===\n' + prompt;
  const recentHistory = Array.isArray(history) ? history.slice(-6) : [];

  let rawModelOutput = '';

  if (provider === 'anthropic') {
    const messages = recentHistory.map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: m.content
    }));
    messages.push({ role: 'user', content: fullUserTurn });

    const res = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model,
        max_tokens: 2400,
        temperature,
        system: SYSTEM_INSTRUCTION,
        messages
      })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || 'Anthropic Claude HTTP ' + res.status);
    }
    rawModelOutput = (data?.content || [])
      .filter((blk) => blk.type === 'text')
      .map((blk) => blk.text)
      .join('\n');
  } else if (provider === 'gemini') {
    const contents = recentHistory.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }));
    contents.push({ role: 'user', parts: [{ text: fullUserTurn }] });

    const url = baseUrl.includes(':generateContent')
      ? baseUrl
      : '[https://generativelanguage.googleapis.com/v1beta/models/](https://generativelanguage.googleapis.com/v1beta/models/)' + encodeURIComponent(model) + ':generateContent';

    const res = await fetch(url + '?key=' + encodeURIComponent(apiKey), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
        contents,
        generationConfig: { temperature, maxOutputTokens: 2400 }
      })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || 'Google Gemini HTTP ' + res.status);
    }
    rawModelOutput =
      data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('\n') || '';
  } else {
    const messages = [{ role: 'system', content: SYSTEM_INSTRUCTION }];
    recentHistory.forEach((m) => {
      messages.push({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content
      });
    });
    messages.push({ role: 'user', content: fullUserTurn });

    const headers = {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + apiKey
    };
    if (provider === 'openrouter') {
      headers['HTTP-Referer'] = window.location.origin;
      headers['X-Title'] = 'CXRPOS Spatial Studio';
    }

    const res = await fetch(baseUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model,
        temperature,
        max_tokens: 2400,
        messages
      })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || 'AI Provider HTTP ' + res.status);
    }
    rawModelOutput = data?.choices?.[0]?.message?.content || '';
  }

  return extractActions(rawModelOutput);
}

export function buildClaudeGeminiPromptFromDom() {
  const titleEl = document.getElementById('studioTitleInput');
  const metaEl = document.getElementById('studioNodeMeta');
  const mdEl = document.getElementById('studioMarkdownInput');
  const tagsEl = document.getElementById('studioTagsInput');
  const engineEl = document.getElementById('studioEngineSelect');
  const outChipsEl = document.getElementById('outgoingLinkChips');
  const inChipsEl = document.getElementById('incomingLinkChips');

  const title = (titleEl?.value || 'Cxrpos Core').trim();
  const meta = (metaEl?.textContent || 'DEPTH 0 · SYS').trim();
  const markdown = (mdEl?.value || '').trim();
  const tags = (tagsEl?.value || '').trim();
  const engine = (engineEl?.value || '').trim();

  const outgoing = outChipsEl
    ? Array.from(outChipsEl.querySelectorAll('.synapse-pill'))
        .map((el) => '[[' + el.textContent.trim() + ']]')
        .filter(Boolean)
    : [];

  const incoming = inChipsEl
    ? Array.from(inChipsEl.querySelectorAll('.synapse-pill'))
        .map((el) => '[[' + el.textContent.trim() + ']]')
        .filter(Boolean)
    : [];

  const lines = [
    '# CXRPOS Architectural Branch Context',
    '',
    '## Active System Node: ' + title,
    '- **Classification:** ' + meta,
    engine ? '- **Target Engine / Stack:** ' + engine : null,
    tags ? '- **Tags:** ' + tags : null,
    outgoing.length > 0 ? '- **Outgoing Dependencies:** ' + outgoing.join(', ') : '- **Outgoing Dependencies:** None',
    incoming.length > 0 ? '- **Incoming Backlinks:** ' + incoming.join(', ') : '- **Incoming Backlinks:** None',
    '',
    '## Node Specification & Code Contracts',
    markdown || '(No markdown specification written yet for this node.)',
    '',
    '---',
    '### Instructions for Claude / Gemini',
    'Use the CXRPOS architectural node specification and [[WikiLinks]] above as ground truth. Help me extend this system, generate clean production code (HTML5/JS/Canvas, C++, or Google Apps Script), or scaffold a student coding lab with a grading rubric.'
  ].filter((line) => line !== null);

  return lines.join('\n');
}

function bindEducatorBridgeControls() {
  const copyBtn = document.getElementById('btnCopyForClaudeGemini');
  if (copyBtn && !copyBtn.dataset.boundClaudeGemini) {
    copyBtn.dataset.boundClaudeGemini = '1';
    copyBtn.addEventListener('click', () => {
      const promptText = buildClaudeGeminiPromptFromDom();
      navigator.clipboard.writeText(promptText).then(() => {
        const toast = document.getElementById('toastBanner');
        if (toast) {
          toast.textContent = 'Copied branch prompt for Claude / Gemini';
          toast.classList.add('show');
          clearTimeout(toast._claudeTimer);
          toast._claudeTimer = setTimeout(() => toast.classList.remove('show'), 2500);
        }
      });
    });
  }

  const testBtn = document.getElementById('btnTestAiConnection');
  if (testBtn && !testBtn.dataset.boundTestConn) {
    testBtn.dataset.boundTestConn = '1';
    testBtn.addEventListener('click', async () => {
      const statusEl = document.getElementById('aiTestStatus');
      const provider = document.getElementById('setAiProvider')?.value || 'anthropic';
      const model = document.getElementById('setAiModel')?.value || '';
      const apiKey = document.getElementById('setAiKey')?.value || '';
      const baseUrl = document.getElementById('setAiEndpoint')?.value || '';

      testBtn.disabled = true;
      testBtn.textContent = 'Testing...';
      if (statusEl) {
        statusEl.textContent = 'Testing direct TLS handshake...';
        statusEl.style.color = '#ffffff';
      }

      try {
        const res = await testAiConnection({ provider, model, apiKey, baseUrl });
        if (statusEl) {
          statusEl.textContent = 'Verified: ' + res.provider + ' (' + res.elapsedMs + 'ms)';
          statusEl.style.color = '#ffffff';
        }
      } catch (err) {
        if (statusEl) {
          statusEl.textContent = 'Failed: ' + (err?.message || 'Connection error');
          statusEl.style.color = '#a1a1aa';
        }
      } finally {
        testBtn.disabled = false;
        testBtn.textContent = 'Test Connection';
      }
    });
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindEducatorBridgeControls);
  } else {
    bindEducatorBridgeControls();
  }
}
