export type AiProviderName = 'gemini' | 'groq' | 'openrouter';

export interface AiCompletionResult {
  text: string;
  provider: AiProviderName;
}

interface GenerateOptions {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  maxTokens?: number;
  jsonMode?: boolean;
}

async function callGemini(opts: GenerateOptions): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: opts.systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: opts.userPrompt }] }],
        generationConfig: {
          temperature: opts.temperature ?? 0.2,
          maxOutputTokens: opts.maxTokens ?? 1024,
          ...(opts.jsonMode ? { responseMimeType: 'application/json' } : {}),
        },
      }),
      signal: AbortSignal.timeout(12000),
    }
  );

  if (!res.ok) return null;
  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? null;
}

async function callOpenAiCompatible(
  endpoint: string,
  apiKey: string,
  model: string,
  opts: GenerateOptions,
  extraHeaders?: Record<string, string>
): Promise<string | null> {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      ...extraHeaders,
    },
    body: JSON.stringify({
      model,
      temperature: opts.temperature ?? 0.2,
      max_tokens: opts.maxTokens ?? 1024,
      ...(opts.jsonMode ? { response_format: { type: 'json_object' } } : {}),
      messages: [
        { role: 'system', content: opts.systemPrompt },
        { role: 'user', content: opts.userPrompt },
      ],
    }),
    signal: AbortSignal.timeout(12000),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return data.choices?.[0]?.message?.content?.trim() ?? null;
}

async function callGroq(opts: GenerateOptions): Promise<string | null> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;
  const model = process.env.GROQ_MODEL?.trim() || 'llama-3.3-70b-versatile';
  return callOpenAiCompatible('https://api.groq.com/openai/v1/chat/completions', apiKey, model, opts);
}

async function callOpenRouter(opts: GenerateOptions): Promise<string | null> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) return null;
  const model = process.env.OPENROUTER_MODEL?.trim() || 'meta-llama/llama-3.3-70b-instruct:free';
  return callOpenAiCompatible(
    'https://openrouter.ai/api/v1/chat/completions',
    apiKey,
    model,
    opts,
    {
      'HTTP-Referer': 'https://quantcraft.vercel.app',
      'X-Title': 'QuantCraft Current Affairs Engine',
    }
  );
}

export async function generateWithAI(opts: GenerateOptions): Promise<AiCompletionResult | null> {
  const chain: Array<{ name: AiProviderName; fn: (o: GenerateOptions) => Promise<string | null> }> = [
    { name: 'gemini', fn: callGemini },
    { name: 'groq', fn: callGroq },
    { name: 'openrouter', fn: callOpenRouter },
  ];

  for (const provider of chain) {
    try {
      const text = await provider.fn(opts);
      if (text) return { text, provider: provider.name };
    } catch {
      // Automatically fall through to next configured AI provider
    }
  }

  return null;
}

export function extractJsonObject<T>(raw: string): T | null {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}