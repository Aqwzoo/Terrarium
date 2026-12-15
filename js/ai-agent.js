export const AI_PROVIDER_PRESETS = {
  gemini: {
    model: 'gemini-2.5-flash',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta'
  },
  openai: {
    model: 'gpt-4o-mini',
    baseUrl: 'https://api.openai.com/v1/chat/completions'
  },
  anthropic: {
    model: 'claude-3-5-sonnet-latest',
    baseUrl: 'https://api.anthropic.com/v1/messages'
  },
  openrouter: {
    model: 'openai/gpt-4o-mini',
    baseUrl: 'https://openrouter.ai/api/v1/chat/completions'
  }
};

const SYSTEM_PROMPT = [
  'You are the CXRPOS Spatial Game-Dev Co-Designer.',
  'You help game architects decompose systems, derive physics/shader math, audit edge cases, and design diegetic UI flows.',
  'Always provide concise, actionable technical prose followed by a single fenced ```cxrpos-actions``` JSON array block when creating or linking nodes.',
  'Supported action schemas inside ```cxrpos-actions```:',
  '1) { "type": "create_note", "title": "System Name", "parentTitle": "Existing Node Title", "archetype": "CODE|PHYS|GFX|AI|UI|SYS|BUG|TASK", "status": "Idea|In Progress|Playtest|Bug|Done", "tags": ["tag1"], "content": "# Title\\n\\nSpec with [[WikiLinks]]" }',
  '2) { "type": "append_note", "targetTitle": "Existing Node Title", "appendContent": "\\n- Additional spec" }',
  '3) { "type": "link_notes", "sourceTitle": "Node A", "targetTitle": "Node B" }'
].join('\n');

function parseActionsFromResponse(rawText) {
  let cleanReply = String(rawText || '').trim();
  let actions = [];

  const fenceRegex = /```(?:cxrpos-actions|json)\s*([\s\S]*?)```/i;
  const match = fenceRegex.exec(cleanReply);
  if (match) {
    try {
      const parsed = JSON.parse(match[1].trim());
      if (Array.isArray(parsed)) {
        actions = parsed;
      } else if (parsed && Array.isArray(parsed.actions)) {
        actions = parsed.actions;
      }
      cleanReply = cleanReply.replace(match[0], '').trim();
    } catch {}
  }

  return { reply: cleanReply || 'Architectural synthesis complete.', actions };
}

export async function queryAiCoDesigner({ prompt, activeNode, neighborNodes, history, aiConfig }) {
  const provider = aiConfig.provider || 'gemini';
  const apiKey = String(aiConfig.apiKey || '').trim();
  const model = String(aiConfig.model || AI_PROVIDER_PRESETS[provider]?.model || '').trim();
  const temperature = typeof aiConfig.temperature === 'number' ? aiConfig.temperature : 0.65;

  if (!apiKey) {
    throw new Error('No API key configured. Open Settings (⚙) → BYOK AI Provider to add your key.');
  }

  const contextBlock = [
    'ACTIVE FOCUSED NODE:',
    JSON.stringify(activeNode || {}, null, 2),
    '',
    'CONNECTED 1-HOP NEIGHBORS:',
    JSON.stringify(neighborNodes || [], null, 2),
    '',
    'USER REQUEST:',
    prompt
  ].join('\n');

  if (provider === 'gemini') {
    const base = (aiConfig.baseUrl || AI_PROVIDER_PRESETS.gemini.baseUrl).replace(/\/$/, '');
    const endpoint = base + '/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(apiKey);

    const contents = (history || []).slice(-6).map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));
    contents.push({ role: 'user', parts: [{ text: contextBlock }] });

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        generationConfig: { temperature }
      })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || 'Gemini API request failed (' + res.status + ')');
    }
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
    return parseActionsFromResponse(text);
  }

  if (provider === 'anthropic') {
    const endpoint = (aiConfig.baseUrl || AI_PROVIDER_PRESETS.anthropic.baseUrl).trim();
    const messages = (history || []).slice(-6).map((msg) => ({
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content: msg.content
    }));
    messages.push({ role: 'user', content: contextBlock });

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model,
        max_tokens: 2048,
        temperature,
        system: SYSTEM_PROMPT,
        messages
      })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || 'Anthropic API request failed (' + res.status + ')');
    }
    const text = data?.content?.map((c) => c.text).join('') || '';
    return parseActionsFromResponse(text);
  }

  // OpenAI or OpenRouter compatible endpoint
  const endpoint = (aiConfig.baseUrl || AI_PROVIDER_PRESETS[provider]?.baseUrl || '').trim();
  const messages = [{ role: 'system', content: SYSTEM_PROMPT }];
  (history || []).slice(-6).forEach((msg) => {
    messages.push({ role: msg.role === 'assistant' ? 'assistant' : 'user', content: msg.content });
  });
  messages.push({ role: 'user', content: contextBlock });

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + apiKey
    },
    body: JSON.stringify({
      model,
      temperature,
      messages
    })
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || 'Provider request failed (' + res.status + ')');
  }
  const text = data?.choices?.[0]?.message?.content || '';
  return parseActionsFromResponse(text);
}
