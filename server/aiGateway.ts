/**
 * Modular AI Model Gateway (PHASE 4.1)
 * Supports pluggable local & cloud backends without rewriting any app logic:
 *   1. ollama         — Local dev/testing server (default model: qwen3.5:4b / OLLAMA_MODEL)
 *   2. openai_compat  — vLLM or any OpenAI-compatible GPU server (VLLM_BASE_URL / OPENAI_COMPAT_BASE_URL)
 *   3. gemini         — Existing Google Gemini cloud client (server/aiService.ts)
 *
 * CRITICAL GUARANTEE:
 * When AI_PROVIDER is local ('ollama' | 'openai_compat') and AI_ALLOW_CLOUD_FALLBACK !== 'true',
 * the gateway NEVER silently falls back to a paid external cloud API.
 */
import { generateContentSafe, hasApiKey } from './aiService';

export type AiProviderKind = 'ollama' | 'openai_compat' | 'gemini';
export type AiTaskKind =
  | 'tutor'
  | 'rag'
  | 'course_builder'
  | 'writing_eval'
  | 'speaking_feedback'
  | 'question_gen';

export interface AiGatewayConfig {
  provider: AiProviderKind;
  allowCloudFallback: boolean;
  ollamaBaseUrl: string;
  ollamaDefaultModel: string;
  openaiCompatBaseUrl: string;
  openaiCompatApiKey: string;
  openaiCompatModel: string;
  taskModels: Partial<Record<AiTaskKind, string>>;
  timeoutMs: number;
}

export interface AiGatewayRequest {
  task: AiTaskKind;
  systemPrompt?: string;
  userPrompt: string;
  temperature?: number;
  maxTokens?: number;
  /** Optional explicit provider override (respects allowCloudFallback when local). */
  providerOverride?: AiProviderKind;
  /** Optional per-request config override (used in unit tests). */
  configOverride?: Partial<AiGatewayConfig>;
  /** Injectable fetch for deterministic tests. */
  fetchImpl?: typeof fetch;
}

export interface AiGatewayResponse {
  text: string;
  provider: AiProviderKind;
  model: string;
  latencyMs: number;
  usedCloudFallback: boolean;
}

export class AiGatewayError extends Error {
  code: 'local_provider_unavailable' | 'cloud_disabled' | 'no_provider_configured' | 'provider_error';
  provider: AiProviderKind;
  constructor(
    code: AiGatewayError['code'],
    provider: AiProviderKind,
    message: string,
  ) {
    super(message);
    this.code = code;
    this.provider = provider;
  }
}

const gatewayStats = {
  totalCalls: 0,
  byProvider: { ollama: 0, openai_compat: 0, gemini: 0 } as Record<AiProviderKind, number>,
  errors: 0,
  lastUsedAt: null as string | null,
};

export function readAiGatewayConfig(override?: Partial<AiGatewayConfig>): AiGatewayConfig {
  const rawProvider = String(process.env.AI_PROVIDER || '').toLowerCase();
  let provider: AiProviderKind = 'gemini';
  if (rawProvider === 'ollama') provider = 'ollama';
  else if (rawProvider === 'vllm' || rawProvider === 'openai_compat') provider = 'openai_compat';
  else if (rawProvider === 'gemini') provider = 'gemini';
  else if (!hasApiKey() && process.env.OLLAMA_BASE_URL) provider = 'ollama';

  const base: AiGatewayConfig = {
    provider,
    allowCloudFallback: process.env.AI_ALLOW_CLOUD_FALLBACK === 'true',
    ollamaBaseUrl: (process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434').replace(/\/+$/, ''),
    ollamaDefaultModel: process.env.OLLAMA_MODEL || 'qwen3.5:4b',
    openaiCompatBaseUrl: (process.env.VLLM_BASE_URL || process.env.OPENAI_COMPAT_BASE_URL || '').replace(/\/+$/, ''),
    openaiCompatApiKey: process.env.VLLM_API_KEY || process.env.OPENAI_COMPAT_API_KEY || '',
    openaiCompatModel: process.env.VLLM_MODEL || process.env.OPENAI_COMPAT_MODEL || 'Qwen/Qwen3.5-4B',
    taskModels: {
      tutor: process.env.AI_MODEL_TUTOR || undefined,
      rag: process.env.AI_MODEL_RAG || undefined,
      course_builder: process.env.AI_MODEL_COURSE_BUILDER || undefined,
      writing_eval: process.env.AI_MODEL_WRITING || undefined,
      speaking_feedback: process.env.AI_MODEL_SPEAKING || undefined,
      question_gen: process.env.AI_MODEL_QUESTIONS || undefined,
    },
    timeoutMs: Math.max(3000, Number(process.env.AI_GATEWAY_TIMEOUT_MS) || 25_000),
  };
  return { ...base, ...override };
}

async function callOllama(
  cfg: AiGatewayConfig,
  req: AiGatewayRequest,
  model: string,
  fetchFn: typeof fetch,
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), cfg.timeoutMs);
  try {
    const messages = [
      ...(req.systemPrompt ? [{ role: 'system', content: req.systemPrompt }] : []),
      { role: 'user', content: req.userPrompt },
    ];
    const resp = await fetchFn(`${cfg.ollamaBaseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        stream: false,
        messages,
        options: {
          temperature: req.temperature ?? 0.4,
          ...(req.maxTokens ? { num_predict: req.maxTokens } : {}),
        },
      }),
    });
    if (!resp.ok) {
      throw new Error(`Ollama HTTP ${resp.status}`);
    }
    const data: any = await resp.json();
    const content = String(data?.message?.content ?? data?.response ?? '').trim();
    if (!content) throw new Error('Ollama returned empty content');
    return content;
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenAiCompat(
  cfg: AiGatewayConfig,
  req: AiGatewayRequest,
  model: string,
  fetchFn: typeof fetch,
): Promise<string> {
  if (!cfg.openaiCompatBaseUrl) {
    throw new Error('VLLM_BASE_URL / OPENAI_COMPAT_BASE_URL is not configured');
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), cfg.timeoutMs);
  try {
    const messages = [
      ...(req.systemPrompt ? [{ role: 'system', content: req.systemPrompt }] : []),
      { role: 'user', content: req.userPrompt },
    ];
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (cfg.openaiCompatApiKey) headers.Authorization = `Bearer ${cfg.openaiCompatApiKey}`;
    const resp = await fetchFn(`${cfg.openaiCompatBaseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model,
        messages,
        temperature: req.temperature ?? 0.4,
        ...(req.maxTokens ? { max_tokens: req.maxTokens } : {}),
      }),
    });
    if (!resp.ok) throw new Error(`OpenAI-compat HTTP ${resp.status}`);
    const data: any = await resp.json();
    const content = String(data?.choices?.[0]?.message?.content ?? '').trim();
    if (!content) throw new Error('OpenAI-compat endpoint returned empty content');
    return content;
  } finally {
    clearTimeout(timer);
  }
}

async function callGemini(req: AiGatewayRequest): Promise<{ text: string; model: string }> {
  if (!hasApiKey()) {
    throw new AiGatewayError('no_provider_configured', 'gemini', 'GEMINI_API_KEY is not configured on the server.');
  }
  const fullPrompt = req.systemPrompt ? `${req.systemPrompt}\n\n${req.userPrompt}` : req.userPrompt;
  const resp = await generateContentSafe({
    fast: req.task === 'tutor' || req.task === 'rag',
    contents: fullPrompt,
    config: {
      temperature: req.temperature ?? 0.4,
      ...(req.maxTokens ? { maxOutputTokens: req.maxTokens } : {}),
    },
  });
  const text = String(resp?.text ?? '').trim();
  if (!text) throw new Error('Gemini returned empty text');
  return { text, model: req.task === 'tutor' || req.task === 'rag' ? 'gemini-flash-lite-latest' : 'gemini-flash-latest' };
}

/**
 * Unified AI invocation respecting task-level routing and strict local-only privacy/cost lock.
 */
export async function invokeAiGateway(req: AiGatewayRequest): Promise<AiGatewayResponse> {
  const cfg = readAiGatewayConfig(req.configOverride);
  const targetProvider = req.providerOverride ?? cfg.provider;
  const fetchFn = req.fetchImpl ?? fetch;
  const t0 = Date.now();
  gatewayStats.totalCalls++;
  gatewayStats.lastUsedAt = new Date().toISOString();

  // Explicit check: block cloud calls if AI_PROVIDER is local and caller tries to force gemini without opt-in
  if (targetProvider === 'gemini' && cfg.provider !== 'gemini' && !cfg.allowCloudFallback) {
    gatewayStats.errors++;
    throw new AiGatewayError(
      'cloud_disabled',
      'gemini',
      'External cloud AI is disabled (AI_ALLOW_CLOUD_FALLBACK=false). Enable it explicitly to use Gemini.',
    );
  }

  try {
    if (targetProvider === 'ollama') {
      const model = cfg.taskModels[req.task] || cfg.ollamaDefaultModel;
      const text = await callOllama(cfg, req, model, fetchFn);
      gatewayStats.byProvider.ollama++;
      return { text, provider: 'ollama', model, latencyMs: Date.now() - t0, usedCloudFallback: false };
    }
    if (targetProvider === 'openai_compat') {
      const model = cfg.taskModels[req.task] || cfg.openaiCompatModel;
      const text = await callOpenAiCompat(cfg, req, model, fetchFn);
      gatewayStats.byProvider.openai_compat++;
      return { text, provider: 'openai_compat', model, latencyMs: Date.now() - t0, usedCloudFallback: false };
    }
    const g = await callGemini(req);
    gatewayStats.byProvider.gemini++;
    return { text: g.text, provider: 'gemini', model: g.model, latencyMs: Date.now() - t0, usedCloudFallback: false };
  } catch (err: any) {
    const isLocal = targetProvider === 'ollama' || targetProvider === 'openai_compat';
    if (isLocal && cfg.allowCloudFallback && hasApiKey()) {
      const g = await callGemini(req);
      gatewayStats.byProvider.gemini++;
      return { text: g.text, provider: 'gemini', model: g.model, latencyMs: Date.now() - t0, usedCloudFallback: true };
    }
    gatewayStats.errors++;
    if (err instanceof AiGatewayError) throw err;
    throw new AiGatewayError(
      isLocal ? 'local_provider_unavailable' : 'provider_error',
      targetProvider,
      isLocal
        ? `Local AI provider "${targetProvider}" is unavailable (${err?.message || 'connection failed'}). Silent fallback to paid cloud API is blocked.`
        : `AI provider "${targetProvider}" failed: ${err?.message || 'unknown error'}`,
    );
  }
}

/** Non-blocking probe checking whether local Ollama is reachable and which models are installed. */
export async function probeAiGatewayStatus(configOverride?: Partial<AiGatewayConfig>, fetchFn: typeof fetch = fetch) {
  const cfg = readAiGatewayConfig(configOverride);
  let ollamaReachable = false;
  let ollamaModels: string[] = [];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1400);
  try {
    const r = await fetchFn(`${cfg.ollamaBaseUrl}/api/tags`, { signal: controller.signal });
    if (r.ok) {
      const data: any = await r.json();
      ollamaReachable = true;
      ollamaModels = Array.isArray(data?.models) ? data.models.map((m: any) => String(m.name || '')).filter(Boolean) : [];
    }
  } catch {
    ollamaReachable = false;
  } finally {
    clearTimeout(timer);
  }

  return {
    activeProvider: cfg.provider,
    allowCloudFallback: cfg.allowCloudFallback,
    providers: {
      ollama: {
        baseUrl: cfg.ollamaBaseUrl,
        defaultModel: cfg.ollamaDefaultModel,
        reachable: ollamaReachable,
        installedModels: ollamaModels,
      },
      openai_compat: {
        configured: Boolean(cfg.openaiCompatBaseUrl),
        baseUrl: cfg.openaiCompatBaseUrl || null,
        model: cfg.openaiCompatModel,
      },
      gemini: {
        configured: hasApiKey(),
        cloudOnlyWhenAllowed: cfg.provider === 'gemini' || cfg.allowCloudFallback,
      },
    },
    stats: { ...gatewayStats },
  };
}
