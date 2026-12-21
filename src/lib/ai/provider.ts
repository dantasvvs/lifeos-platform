import "server-only";
import { getVercelOidcToken } from "@vercel/oidc";

/**
 * Provider-independent AI layer.
 * Gemini, Groq, OpenRouter and Vercel AI Gateway all expose an OpenAI-compatible
 * Chat Completions endpoint, so a single adapter shape covers every provider.
 * Keys are server-only env vars and never reach the browser.
 */

export type ProviderId = "gemini" | "groq" | "openrouter" | "gateway";
export type AITask = "chat" | "diagnostic" | "compare" | "extract";

export interface ToolCall {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
}

export type ContentPart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } };

export interface ChatMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string | ContentPart[] | null;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
}

export interface ToolDefinition {
  type: "function";
  function: { name: string; description: string; parameters: Record<string, unknown> };
}

export interface CompletionResult {
  message: ChatMessage;
  provider: ProviderId;
  model: string;
  usage: { prompt_tokens: number; completion_tokens: number };
}

interface ProviderSpec {
  label: string;
  baseUrl: string;
  keyEnv: string;
  defaultModel: string;
  extraHeaders?: Record<string, string>;
}

export const PROVIDERS: Record<ProviderId, ProviderSpec> = {
  gemini: {
    label: "Google Gemini",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    keyEnv: "GEMINI_API_KEY",
    defaultModel: "gemini-3.5-flash-lite",
  },
  groq: {
    label: "Groq",
    baseUrl: "https://api.groq.com/openai/v1",
    keyEnv: "GROQ_API_KEY",
    defaultModel: "openai/gpt-oss-120b",
  },
  openrouter: {
    label: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    keyEnv: "OPENROUTER_API_KEY",
    defaultModel: "google/gemini-2.5-flash",
    extraHeaders: { "X-Title": "Tecnário" },
  },
  gateway: {
    label: "Vercel AI Gateway",
    baseUrl: "https://ai-gateway.vercel.sh/v1",
    keyEnv: "AI_GATEWAY_API_KEY",
    defaultModel: "google/gemini-2.5-flash",
  },
};

export class AIConfigError extends Error {
  constructor(message = "Nenhum provedor de IA está configurado neste ambiente.") {
    super(message);
    this.name = "AIConfigError";
  }
}

export class AIProviderError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = "AIProviderError";
  }
}

/** key === null means "authenticate with the deployment's Vercel OIDC token" (AI Gateway on Vercel). */
interface Target { provider: ProviderId; model: string; key: string | null }

function isProvider(v: string | undefined): v is ProviderId {
  return !!v && v in PROVIDERS;
}

function resolveTarget(providerEnv: string | undefined, modelEnv: string | undefined): Target | null {
  if (!isProvider(providerEnv)) return null;
  const spec = PROVIDERS[providerEnv];
  const key = process.env[spec.keyEnv];
  if (key) return { provider: providerEnv, model: modelEnv || spec.defaultModel, key };
  // On Vercel, AI Gateway accepts the project's OIDC token: no long-lived secret needed.
  if (providerEnv === "gateway" && (process.env.VERCEL === "1" || process.env.VERCEL_OIDC_TOKEN)) {
    return { provider: providerEnv, model: modelEnv || spec.defaultModel, key: null };
  }
  return null;
}

/** Primary target for a task: AI_MODEL_<TASK> overrides AI_MODEL. */
export function getTargets(task: AITask): Target[] {
  const taskModel = process.env[`AI_MODEL_${task.toUpperCase()}`];
  const primary = resolveTarget(process.env.AI_PROVIDER, taskModel || process.env.AI_MODEL);
  const fallback = resolveTarget(process.env.AI_FALLBACK_PROVIDER, process.env.AI_FALLBACK_MODEL);
  return [primary, fallback].filter((t): t is Target => t !== null);
}

export function getAIStatus() {
  const targets = getTargets("chat");
  return {
    configured: targets.length > 0,
    primary: targets[0] ? { provider: PROVIDERS[targets[0].provider].label, model: targets[0].model } : null,
    fallback: targets[1] ? { provider: PROVIDERS[targets[1].provider].label, model: targets[1].model } : null,
    requestedProvider: process.env.AI_PROVIDER ?? null,
  };
}

async function callTarget(
  t: Target,
  body: Record<string, unknown>,
  signal?: AbortSignal,
): Promise<CompletionResult> {
  const spec = PROVIDERS[t.provider];
  const token = t.key ?? (await getVercelOidcToken());
  const res = await fetch(`${spec.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(spec.extraHeaders ?? {}),
    },
    body: JSON.stringify({ ...body, model: t.model }),
    signal,
  });

  if (!res.ok) {
    let detail = "";
    try {
      const j = await res.json();
      detail = j?.error?.message ?? j?.[0]?.error?.message ?? "";
    } catch { /* ignore */ }
    throw new AIProviderError(
      `${spec.label} respondeu ${res.status}${detail ? `: ${String(detail).slice(0, 200)}` : ""}`,
      res.status,
    );
  }

  const data = await res.json();
  const choice = data?.choices?.[0];
  if (!choice?.message) throw new AIProviderError(`${spec.label} retornou uma resposta vazia.`);
  return {
    message: {
      role: "assistant",
      content: choice.message.content ?? null,
      tool_calls: choice.message.tool_calls?.length ? choice.message.tool_calls : undefined,
    },
    provider: t.provider,
    model: t.model,
    usage: {
      prompt_tokens: data?.usage?.prompt_tokens ?? 0,
      completion_tokens: data?.usage?.completion_tokens ?? 0,
    },
  };
}

export async function complete(opts: {
  task: AITask;
  messages: ChatMessage[];
  tools?: ToolDefinition[];
  json?: boolean;
  temperature?: number;
  maxTokens?: number;
}): Promise<CompletionResult> {
  const targets = getTargets(opts.task);
  if (targets.length === 0) throw new AIConfigError();

  const body: Record<string, unknown> = {
    messages: opts.messages,
    temperature: opts.temperature ?? 0.3,
    max_tokens: opts.maxTokens ?? 1400,
  };
  if (opts.tools?.length) {
    body.tools = opts.tools;
    body.tool_choice = "auto";
  }
  if (opts.json) body.response_format = { type: "json_object" };

  let lastError: unknown;
  for (const t of targets) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 45_000);
    try {
      return await callTarget(t, body, controller.signal);
    } catch (err) {
      lastError = err;
      // Only fall through to the fallback on transient / provider-side failures.
      if (err instanceof AIProviderError && err.status && err.status < 500 && err.status !== 429 && err.status !== 404) {
        throw err;
      }
    } finally {
      clearTimeout(timer);
    }
  }
  if (lastError instanceof Error && lastError.name === "AbortError") {
    throw new AIProviderError("O provedor de IA não respondeu a tempo.");
  }
  throw lastError instanceof Error ? lastError : new AIProviderError("Falha ao contatar o provedor de IA.");
}

/** Extract the first JSON object from model text (models sometimes wrap JSON in fences). */
export function parseJsonObject(text: string | null | undefined): unknown {
  if (!text) return null;
  const trimmed = text.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try { return JSON.parse(trimmed.slice(start, end + 1)); } catch { return null; }
    }
    return null;
  }
}
