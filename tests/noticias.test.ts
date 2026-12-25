import { afterAll, beforeAll, describe, expect, spyOn, test } from "bun:test";
import { citaRegiao } from "../src/config/region.ts";
import { topic } from "../src/config/topic.ts";
import { pendingItems } from "../src/db.ts";
import { ingestNoticias } from "../src/ingest.ts";

describe("citaRegiao", () => {
  test.each([
    "PAT de Franca abre 120 vagas nesta segunda",
    "VAGAS DE EMPREGO EM FRANCA",
    "Franca-SP tem mutirão de emprego",
    "vagas de emprego em franca/sp",
    "Usina de Orlandia contrata 80 safristas",
    "ORLÂNDIA abre processo seletivo",
    "Patrocinio Paulista e Itirapua têm vagas",
    "São José da  Bela Vista contrata professores",
    "Feirão de emprego em Restinga",
    "Indústria calçadista francana volta a contratar",
    "Zona Franca de Manaus demite; indústria de Franca contrata",
  ])("é da região: %s", (titulo) => {
    expect(citaRegiao(titulo)).toBe(true);
  });

  test.each([
    "Zona Franca de Manaus cria 5 mil empregos",
    "ZONA FRANCA DE MANAUS TEM 300 VAGAS",
    "Feirão de empregos em Curitiba tem ENTRADA FRANCA",
    "Setor de serviços em franca expansão abre vagas",
    "SETOR EM FRANCA EXPANSÃO ABRE VAGAS",
    "Sindicato pede conversa franca sobre emprego",
    "Francamente: sobram vagas, dizem empresas",
    "França tem 500 mil vagas de emprego abertas",
    "Franc\u0327a, com a cedilha decomposta, também é o país: vagas em Paris",
    "Vila Franca de Xira contrata auxiliares",
    "Restinga Sêca abre concurso com 40 vagas",
    "Mutirão de emprego na Restinga, em Porto Alegre",
    "Projeto de restinga gera empregos no litoral",
    "Obra no Pedregulho, no Rio, gera 60 empregos",
    "Empresa contrata para plantar batatais no Paraná",
    "Mutirão de emprego em Curitiba",
  ])("é de fora: %s", (titulo) => {
    expect(citaRegiao(titulo)).toBe(false);
  });
});

describe("ingestNoticias", () => {
  const titulos = [
    "Zona Franca de Manaus cria 5 mil empregos",
    "Usina de Orlandia contrata 80 safristas",
    "Orlandia recebe festival de música",
  ];
  const feeds = topic.feeds;
  let servidor: ReturnType<typeof Bun.serve>;

  beforeAll(() => {
    servidor = Bun.serve({
      port: 0,
      hostname: "127.0.0.1",
      fetch: () =>
        new Response(
          `<rss version="2.0"><channel><title>t</title>${titulos
            .map(
              (t, i) =>
                `<item><title>${t}</title><link>https://exemplo.test/${i}</link></item>`,
            )
            .join("")}</channel></rss>`,
          { headers: { "content-type": "application/rss+xml" } },
        ),
    });
    topic.feeds = [
      { name: "Feed de teste", url: `http://127.0.0.1:${servidor.port}/` },
    ];
  });

  afterAll(() => {
    topic.feeds = feeds;
    servidor.stop(true);
  });

  test("grava só a notícia de emprego que cita a região", async () => {
    const log = spyOn(console, "log").mockImplementation(() => {});
    try {
      expect(await ingestNoticias()).toBe(1);
    } finally {
      log.mockRestore();
    }
    expect(
      pendingItems(50)
        .filter((n) => n.source === "Feed de teste")
        .map((n) => n.title),
    ).toEqual(["Usina de Orlandia contrata 80 safristas"]);
  });
});
