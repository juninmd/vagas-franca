import { expect, test } from "bun:test";
import { join } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { build } from "vite";

/** Camadas de topo na ordem em que o navegador as registra: a primeira aparição vale. */
const ordemDasCamadas = (css: string) => [
  ...new Set(
    [...css.matchAll(/@layer\s+([^{;]+)[{;]/g)]
      .flatMap((m) => (m[1] ?? "").split(","))
      .map((nome) => nome.trim().split(".")[0]),
  ),
];

test("no CSS publicado, o Sonido vence o reset do Tailwind e perde para os utilitários", async () => {
  const resultado = await build({
    root: join(import.meta.dir, ".."),
    configFile: false,
    logLevel: "silent",
    plugins: [tailwindcss()],
    build: {
      write: false,
      rolldownOptions: { input: join(import.meta.dir, "main.tsx") },
    },
  });
  const saidas = Array.isArray(resultado) ? resultado : [resultado];
  const css = saidas
    .flatMap((s) => ("output" in s ? s.output : []))
    .map((a) =>
      a.type === "asset" && a.fileName.endsWith(".css") ? String(a.source) : "",
    )
    .join("");

  const relevantes = ordemDasCamadas(css).filter((c) =>
    ["base", "sonido", "utilities"].includes(c ?? ""),
  );
  expect(relevantes).toEqual(["base", "sonido", "utilities"]);
}, 60_000);
