import { describe, expect, test } from "bun:test";
import type { Vaga } from "../types.ts";
import {
  contaFiltrosAtivos,
  contaPor,
  distribuiSalario,
  FILTROS_VAZIOS,
  filtra,
  filtrosDeUrl,
  filtrosParaUrl,
  mediana,
  norm,
  ordena,
  resumo,
} from "./filtros.ts";

const vaga = (o: Partial<Vaga> = {}): Vaga => ({
  id: "1",
  titulo: "Caixa",
  empresa: "Mercado X",
  area: "Vendas & Comércio",
  salario: null,
  salarioValor: null,
  jornada: null,
  contrato: null,
  modalidade: "Presencial",
  cidade: "Franca",
  fonte: "Portal A",
  link: "https://exemplo.com/1",
  descricao: null,
  requisitos: null,
  prazo: null,
  publicadaEm: null,
  vistaEm: "2026-10-20",
  contato: null,
  pcd: false,
  ...o,
});

const base = [
  vaga({
    id: "a",
    titulo: "Costureira",
    area: "Calçados & Indústria",
    salarioValor: 2100,
    salario: "R$ 2.100",
    contrato: "CLT",
    fonte: "Portal A",
    vistaEm: "2026-10-25",
  }),
  vaga({
    id: "b",
    titulo: "Auxiliar de Produção",
    area: "Calçados & Indústria",
    salarioValor: 2800,
    salario: "R$ 2.800",
    contrato: "PJ",
    fonte: "Portal B",
    requisitos: "Experiência",
  }),
  vaga({
    id: "c",
    titulo: "Vendedor",
    empresa: "Loja Y",
    salarioValor: null,
    contrato: "CLT",
    fonte: "Portal A",
    pcd: true,
    vistaEm: "2026-10-28",
  }),
  vaga({
    id: "d",
    titulo: "Atendente",
    salarioValor: 1800,
    salario: "R$ 1.800",
    modalidade: "Home office",
    fonte: "Portal C",
  }),
];

const ids = (vs: Vaga[]) => vs.map((v) => v.id);

describe("norm", () => {
  test("sem acento e minúsculo", () => {
    expect(norm("  Produção  ")).toBe("producao");
    expect(norm("AÇÃO")).toBe("acao");
  });
});

describe("filtra", () => {
  test("sem filtro devolve tudo", () => {
    expect(filtra(base, FILTROS_VAZIOS)).toHaveLength(4);
  });

  test("busca ignora acento e exige todos os termos", () => {
    expect(ids(filtra(base, { ...FILTROS_VAZIOS, busca: "producao" }))).toEqual(
      ["b"],
    );
    expect(
      ids(filtra(base, { ...FILTROS_VAZIOS, busca: "auxiliar producao" })),
    ).toEqual(["b"]);
    expect(
      filtra(base, { ...FILTROS_VAZIOS, busca: "auxiliar caixa" }),
    ).toEqual([]);
  });

  test("busca acha a empresa", () => {
    expect(ids(filtra(base, { ...FILTROS_VAZIOS, busca: "loja y" }))).toEqual([
      "c",
    ]);
  });

  test("repetir a busca no mesmo objeto não guarda o resultado anterior", () => {
    const v = vaga({ titulo: "Costureira", descricao: "Costura industrial" });
    expect(ids(filtra([v], { ...FILTROS_VAZIOS, busca: "costura" }))).toEqual([
      "1",
    ]);
    expect(ids(filtra([v], { ...FILTROS_VAZIOS, busca: "caixa" }))).toEqual([]);
  });

  test("OR dentro do grupo, AND entre grupos", () => {
    const f = {
      ...FILTROS_VAZIOS,
      fontes: ["Portal A", "Portal B"],
      contratos: ["CLT"],
    };
    expect(ids(filtra(base, f))).toEqual(["a", "c"]);
  });

  test("grupo selecionado exclui vaga sem o campo", () => {
    expect(
      ids(filtra(base, { ...FILTROS_VAZIOS, contratos: ["CLT"] })),
    ).toEqual(["a", "c"]);
  });

  test("salário mínimo só deixa quem declara valor suficiente", () => {
    expect(ids(filtra(base, { ...FILTROS_VAZIOS, salarioMin: 2000 }))).toEqual([
      "a",
      "b",
    ]);
    expect(ids(filtra(base, { ...FILTROS_VAZIOS, salarioMin: 2800 }))).toEqual([
      "b",
    ]);
  });

  test("só com salário / requisitos / PcD", () => {
    expect(
      filtra(base, { ...FILTROS_VAZIOS, soComSalario: true }),
    ).toHaveLength(3);
    expect(
      ids(filtra(base, { ...FILTROS_VAZIOS, soComRequisitos: true })),
    ).toEqual(["b"]);
    expect(ids(filtra(base, { ...FILTROS_VAZIOS, soPcd: true }))).toEqual([
      "c",
    ]);
  });
});

describe("ordena", () => {
  test("maior salário primeiro, sem salário no fim", () => {
    expect(ids(ordena(base, "salario"))).toEqual(["b", "a", "d", "c"]);
  });

  test("empate de salário desempata pelo mais recente", () => {
    const vs = [
      vaga({ id: "x", salarioValor: 2000, vistaEm: "2026-10-01" }),
      vaga({ id: "y", salarioValor: 2000, vistaEm: "2026-10-09" }),
    ];
    expect(ids(ordena(vs, "salario"))).toEqual(["y", "x"]);
  });

  test("mais recentes usa a publicação quando existe", () => {
    const vs = [
      vaga({ id: "x", publicadaEm: "2026-10-01", vistaEm: "2026-10-28" }),
      vaga({ id: "y", publicadaEm: "2026-10-20", vistaEm: "2026-10-21" }),
    ];
    expect(ids(ordena(vs, "recentes"))).toEqual(["y", "x"]);
  });

  test("A–Z respeita acento e não muda o array original", () => {
    const vs = [
      vaga({ id: "x", titulo: "Zelador" }),
      vaga({ id: "y", titulo: "Ágata" }),
    ];
    expect(ids(ordena(vs, "az"))).toEqual(["y", "x"]);
    expect(ids(vs)).toEqual(["x", "y"]);
  });
});

describe("contaPor / mediana / resumo", () => {
  test("conta e ordena por frequência", () => {
    expect(contaPor(base, "fonte")).toEqual([
      { valor: "Portal A", n: 2 },
      { valor: "Portal B", n: 1 },
      { valor: "Portal C", n: 1 },
    ]);
  });

  test("ignora vaga sem o campo", () => {
    expect(contaPor(base, "contrato").reduce((s, c) => s + c.n, 0)).toBe(3);
  });

  test("mediana de par, ímpar e vazio", () => {
    expect(mediana([3, 1, 2])).toBe(2);
    expect(mediana([1, 2, 3, 4])).toBe(2.5);
    expect(mediana([])).toBeNull();
  });

  test("resumo: mediana só com 3 valores ou mais; novas na semana", () => {
    const r = resumo(base, "2026-10-29");
    expect(r.total).toBe(4);
    expect(r.comSalario).toBe(3);
    expect(r.mediana).toBe(2100);
    expect(r.maior).toBe(2800);
    expect(r.comRequisitos).toBe(1);
    expect(r.fontes).toBe(3);
    // a (25/10) e c (28/10) são da última semana; b e d são de 20/10 (9 dias).
    expect(r.novasNaSemana).toBe(2);
    expect(resumo(base.slice(0, 2), "2026-10-29").mediana).toBeNull();
  });
});

describe("distribuiSalario", () => {
  test("conta as vagas da lista e ignora quem não declara salário", () => {
    const r = distribuiSalario(base.map((v) => v.salarioValor));
    expect(r.map((f) => f.n)).toEqual([0, 1, 1, 1, 0, 0]);
    expect(r.map((f) => f.pct)).toEqual([0, 33, 33, 33, 0, 0]);
  });

  test("cada coluna filtra exatamente as vagas que contou", () => {
    const vagas = [800, 1500, 1501, 2000, 2000.5, 4000, 4001, null].map(
      (salarioValor, i) => vaga({ id: String(i), salarioValor }),
    );
    for (const f of distribuiSalario(vagas.map((v) => v.salarioValor)))
      expect(
        filtra(vagas, { ...FILTROS_VAZIOS, faixas: [f.chave] }),
      ).toHaveLength(f.n);
    // Duas faixas somam (OR) e quem não declara salário fica de fora.
    expect(
      ids(filtra(vagas, { ...FILTROS_VAZIOS, faixas: ["0-1500", "4001"] })),
    ).toEqual(["0", "1", "6"]);
  });

  test("respeita os limites de cada faixa, teto incluído", () => {
    const r = distribuiSalario([
      800, 1500, 1501, 2000, 2001, 2500, 2501, 3000, 3001, 4000, 4001,
    ]);
    expect(r.map((f) => f.rotulo)).toEqual([
      "Até R$ 1.500",
      "R$ 1.501 a R$ 2.000",
      "R$ 2.001 a R$ 2.500",
      "R$ 2.501 a R$ 3.000",
      "R$ 3.001 a R$ 4.000",
      "Acima de R$ 4.000",
    ]);
    expect(r.map((f) => f.n)).toEqual([2, 2, 2, 2, 2, 1]);
  });

  test("percentual arredondado sobre as vagas com salário válido", () => {
    const r = distribuiSalario([
      1200, 1800, 2200, 2700, 3500, 5000, 6000, 7000,
    ]);
    expect(r.map((f) => f.n)).toEqual([1, 1, 1, 1, 1, 3]);
    expect(r.map((f) => f.pct)).toEqual([13, 13, 13, 13, 13, 38]);
  });

  test("vazio ou valores inválidos não geram percentual", () => {
    for (const r of [distribuiSalario([]), distribuiSalario([NaN, 0, -50])])
      expect(r.every((f) => f.n === 0 && f.pct === 0)).toBe(true);
  });
});

describe("URL", () => {
  test("ida e volta preserva os filtros", () => {
    const f = {
      ...FILTROS_VAZIOS,
      busca: "caixa fixo",
      areas: ["Vendas & Comércio", "Saúde"],
      contratos: ["CLT"],
      faixas: ["2001-2500", "4001"],
      salarioMin: 2000,
      soComSalario: true,
      soPcd: true,
      ordem: "recentes" as const,
    };
    expect(filtrosDeUrl(filtrosParaUrl(f))).toEqual(f);
  });

  test("filtros vazios geram URL vazia", () => {
    expect(filtrosParaUrl(FILTROS_VAZIOS)).toBe("");
  });

  test("valores inválidos na URL caem no padrão", () => {
    const f = filtrosDeUrl("?min=abc&ordem=hack&min=-5&faixa=1-2");
    expect(f.faixas).toEqual([]);
    expect(f.salarioMin).toBe(0);
    expect(f.ordem).toBe("salario");
  });

  test("conta filtros ativos (a busca e a ordem não contam)", () => {
    expect(
      contaFiltrosAtivos({ ...FILTROS_VAZIOS, busca: "x", ordem: "az" }),
    ).toBe(0);
    expect(
      contaFiltrosAtivos({
        ...FILTROS_VAZIOS,
        areas: ["a", "b"],
        salarioMin: 500,
        soPcd: true,
      }),
    ).toBe(4);
  });
});
