import { env } from "./config/env.ts";

/** Single-shot chat completion across providers. Returns plain text. */
export async function chat(system: string, user: string): Promise<string> {
  switch (env.aiProvider) {
    case "anthropic":
      return anthropic(system, user);
    case "google":
      return google(system, user);
    case "litellm":
      return openaiCompatible(
        env.litellmBaseUrl,
        env.litellmKey,
        env.litellmModel,
        system,
        user,
      );
    case "openai":
      return openaiCompatible(
        "https://api.openai.com/v1",
        env.openaiKey,
        env.openaiModel,
        system,
        user,
      );
    default:
      return openaiCompatible(
        env.ollamaBaseUrl,
        "ollama",
        env.ollamaModel,
        system,
        user,
      );
  }
}

/** Quanto do corpo do erro vai pro log: ele pode repetir trecho do prompt. */
const MAX_ERRO = 300;

/** `Retry-After` em ms: segundos ou data HTTP. `null` se ausente ou inválido. */
export function lerRetryAfter(
  valor: string | null,
  agora = Date.now(),
): number | null {
  const v = valor?.trim();
  if (!v) return null;
  if (/^\d+(\.\d+)?$/.test(v)) return Math.ceil(Number(v) * 1000);
  const data = Date.parse(v);
  return Number.isNaN(data) ? null : Math.max(0, data - agora);
}

/** Recuo exponencial. O sorteio evita que os lotes paralelos voltem juntos. */
const recuo = (tentativa: number) =>
  Math.min(1000 * 2 ** tentativa * (1 + Math.random() / 4), env.aiMaxWaitMs);

/**
 * POST com nova tentativa só em 429 e 5xx, que são passageiros. Chave errada ou
 * pedido inválido (4xx) falha na hora, e timeout não repete: a chamada já
 * esperou `AI_TIMEOUT_MS`.
 */
async function postJson<T>(
  nome: string,
  url: string,
  headers: Record<string, string>,
  corpo: unknown,
): Promise<T> {
  for (let tentativa = 0; ; tentativa++) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(env.aiTimeoutMs),
    });
    if (res.ok) return (await res.json()) as T;

    const erro = new Error(
      `${nome} ${res.status}: ${(await res.text()).slice(0, MAX_ERRO)}`,
    );
    const passageiro = res.status === 429 || res.status >= 500;
    if (!passageiro || tentativa >= env.aiMaxRetries) throw erro;

    const pedido = lerRetryAfter(res.headers.get("retry-after"));
    // Voltar antes do prazo só renderia outro 429. O lote fica pra próxima
    // rodada, sem segurar o digest.
    if (pedido !== null && pedido > env.aiMaxWaitMs) {
      console.warn(
        `[ia] ${nome} ${res.status}: pediu ${Math.ceil(pedido / 1000)}s de espera, acima do teto; desistindo`,
      );
      throw erro;
    }
    const espera = pedido ?? recuo(tentativa);
    console.warn(
      `[ia] ${nome} ${res.status}: tentando de novo em ${(espera / 1000).toFixed(1)}s (${tentativa + 1}/${env.aiMaxRetries})`,
    );
    await Bun.sleep(espera);
  }
}

async function openaiCompatible(
  baseUrl: string,
  key: string,
  model: string,
  system: string,
  user: string,
): Promise<string> {
  const json = await postJson<{
    choices: { message: { content: string } }[];
  }>(
    "AI",
    `${baseUrl}/chat/completions`,
    { authorization: `Bearer ${key}` },
    {
      model,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      temperature: 0.4,
    },
  );
  return json.choices[0]?.message?.content?.trim() ?? "";
}

async function anthropic(system: string, user: string): Promise<string> {
  const json = await postJson<{ content: { text: string }[] }>(
    "Anthropic",
    "https://api.anthropic.com/v1/messages",
    { "x-api-key": env.anthropicKey, "anthropic-version": "2023-06-01" },
    {
      model: env.anthropicModel,
      max_tokens: 2048,
      system,
      messages: [{ role: "user", content: user }],
    },
  );
  return json.content[0]?.text?.trim() ?? "";
}

async function google(system: string, user: string): Promise<string> {
  const json = await postJson<{
    candidates: { content: { parts: { text: string }[] } }[];
  }>(
    "Gemini",
    `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel}:generateContent`,
    // Chave no header (não na URL): mensagens de erro e logs citam a URL.
    { "x-goog-api-key": env.geminiKey },
    {
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
    },
  );
  return json.candidates[0]?.content?.parts?.[0]?.text?.trim() ?? "";
}
