import { describe, expect, test } from "bun:test";
import { enderecoDaTela, textoParaEnviar, vagaDeUrl } from "./endereco.ts";
import { FILTROS_VAZIOS, filtrosDeUrl } from "./filtros.ts";

describe("endereço da tela", () => {
  test("a vaga aberta entra no endereço sem perder a busca", () => {
    const filtros = { ...FILTROS_VAZIOS, busca: "caixa", salarioMin: 2000 };
    const url = enderecoDaTela("/", filtros, "abc123");
    const busca = url.slice(url.indexOf("?"));
    expect(vagaDeUrl(busca)).toBe("abc123");
    expect(filtrosDeUrl(busca)).toEqual(filtros);
  });

  test("sem vaga e sem filtro, o endereço fica limpo", () => {
    expect(enderecoDaTela("/", FILTROS_VAZIOS, null)).toBe("/");
  });

  test("`?vaga=` vazio não abre nada", () => {
    expect(vagaDeUrl("?vaga=")).toBeNull();
    expect(vagaDeUrl("?q=caixa")).toBeNull();
  });
});

describe("texto para enviar", () => {
  const vaga = {
    titulo: "Caixa",
    empresa: "Mercado Exemplo",
    salario: "R$ 2.114",
    cidade: "Franca",
    link: "https://exemplo.com.br/vaga/1",
  };

  test("leva cargo, empresa, salário, cidade e o anúncio original", () => {
    expect(textoParaEnviar(vaga, "http://127.0.0.1:3000/?vaga=1")).toBe(
      "Caixa (Mercado Exemplo)\nR$ 2.114 · Franca\nhttps://exemplo.com.br/vaga/1",
    );
  });

  test("sem link do anúncio usa a página, e campo ausente não vira linha vazia", () => {
    expect(
      textoParaEnviar(
        { ...vaga, empresa: null, salario: null, cidade: null, link: null },
        "http://radar.local/?vaga=1",
      ),
    ).toBe("Caixa\nhttp://radar.local/?vaga=1");
  });
});
