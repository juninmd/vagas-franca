import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  spyOn,
  test,
} from "bun:test";
import { chat, lerRetryAfter } from "../src/ai.ts";
import { env } from "../src/config/env.ts";

type Resposta = { status: number; corpo?: unknown; headers?: HeadersInit };

/** Provider falso em 127.0.0.1: responde a fila, na ordem, e anota a hora. */
let fila: Resposta[] = [];
let chamadas: { hora: number; caminho: string }[] = [];
let servidor: ReturnType<typeof Bun.serve>;

const fetchBloqueado = globalThis.fetch;
const original = { ...env };
const ok = (texto: string): Resposta => ({
  status: 200,
  // Os três formatos de resposta juntos: cada provider lê o seu.
  corpo: {
    choices: [{ message: { content: texto } }],
    content: [{ text: texto }],
    candidates: [{ content: { parts: [{ text: texto }] } }],
  },
});

beforeAll(() => {
  servidor = Bun.serve({
    port: 0,
    hostname: "127.0.0.1",
    fetch(req) {
      chamadas.push({
        hora: performance.now(),
        caminho: new URL(req.url).pathname,
      });
      const r = fila.shift() ?? { status: 418, corpo: "fila vazia" };
      const corpo =
        typeof r.corpo === "string" ? r.corpo : JSON.stringify(r.corpo ?? {});
      return new Response(corpo, { status: r.status, headers: r.headers });
    },
  });
  // Qualquer endereço de IA cai no servidor local; nada sai da máquina.
  globalThis.fetch = ((url: string, init?: RequestInit) => {
    const { pathname } = new URL(url);
    return Bun.fetch(`http://127.0.0.1:${servidor.port}${pathname}`, init);
  }) as unknown as typeof fetch;
});

afterAll(() => {
  globalThis.fetch = fetchBloqueado;
  servidor.stop(true);
});

let aviso: ReturnType<typeof spyOn>;
beforeEach(() => {
  fila = [];
  chamadas = [];
  aviso = spyOn(console, "warn").mockImplementation(() => {});
  env.aiMaxRetries = 2;
  env.aiMaxWaitMs = 20;
});
afterEach(() => {
  aviso.mockRestore();
  Object.assign(env, original);
});

describe("chat — nova tentativa", () => {
  test.each([429, 500, 503, 529])(
    "%i passageiro: tenta de novo e devolve a resposta",
    async (status) => {
      fila = [{ status }, ok("[]")];
      expect(await chat("s", "u")).toBe("[]");
      expect(chamadas).toHaveLength(2);
    },
  );

  test.each(["litellm", "ollama", "openai", "anthropic", "google"] as const)(
    "vale para o provider %s",
    async (provider) => {
      env.aiProvider = provider;
      fila = [{ status: 503 }, ok("feito")];
      expect(await chat("s", "u")).toBe("feito");
      expect(chamadas).toHaveLength(2);
    },
  );

  test("para depois de AI_MAX_RETRIES e mostra o último erro", async () => {
    fila = [1, 2, 3, 4].map((n) => ({ status: 503, corpo: `queda ${n}` }));
    await expect(chat("s", "u")).rejects.toThrow("AI 503: queda 3");
    expect(chamadas).toHaveLength(3);
  });

  test("AI_MAX_RETRIES=0 desliga", async () => {
    env.aiMaxRetries = 0;
    fila = [{ status: 429 }, ok("[]")];
    await expect(chat("s", "u")).rejects.toThrow("AI 429");
    expect(chamadas).toHaveLength(1);
  });

  test.each([400, 401, 404])("%i não é repetido", async (status) => {
    fila = [{ status }, ok("[]")];
    await expect(chat("s", "u")).rejects.toThrow(`AI ${status}`);
    expect(chamadas).toHaveLength(1);
  });

  test("a espera cresce entre as tentativas", async () => {
    env.aiMaxWaitMs = 10_000;
    const esperas: number[] = [];
    const dorme = spyOn(Bun, "sleep").mockImplementation(async (ms) => {
      esperas.push(Number(ms));
    });
    try {
      fila = [{ status: 500 }, { status: 500 }, ok("[]")];
      await chat("s", "u");
    } finally {
      dorme.mockRestore();
    }
    expect(esperas).toHaveLength(2);
    expect(esperas[0]).toBeWithin(1000, 1251);
    expect(esperas[1]).toBeWithin(2000, 2501);
  });

  test("espera o que o Retry-After pede", async () => {
    env.aiMaxWaitMs = 5000;
    fila = [{ status: 429, headers: { "retry-after": "0.3" } }, ok("[]")];
    await chat("s", "u");
    const [a, b] = chamadas;
    // 300 ms pedidos; o recuo próprio seria de pelo menos 1000 ms.
    expect((b?.hora ?? 0) - (a?.hora ?? 0)).toBeWithin(290, 900);
  });

  test("Retry-After acima do teto desiste na hora, sem segurar o digest", async () => {
    env.aiMaxWaitMs = 30_000;
    fila = [{ status: 429, headers: { "retry-after": "3600" } }, ok("[]")];
    await expect(chat("s", "u")).rejects.toThrow("AI 429");
    expect(chamadas).toHaveLength(1);
  });

  test("o corpo do erro é cortado", async () => {
    fila = [{ status: 400, corpo: "x".repeat(5000) }];
    const erro = await chat("s", "u").catch((e: Error) => e.message);
    expect(erro).toBe(`AI 400: ${"x".repeat(300)}`);
  });
});

describe("lerRetryAfter", () => {
  const agora = Date.parse("Fri, 25 Dec 2026 12:00:00 GMT");
  test.each([
    ["7", 7000],
    [" 0 ", 0],
    ["Fri, 25 Dec 2026 12:00:09 GMT", 9000],
    ["Fri, 25 Dec 2026 11:00:00 GMT", 0],
    ["logo", null],
    ["", null],
    [null, null],
  ] as const)("%p vira %p", (valor, ms) => {
    expect(lerRetryAfter(valor, agora)).toBe(ms);
  });
});
