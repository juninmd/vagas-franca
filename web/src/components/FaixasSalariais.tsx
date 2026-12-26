import type { FaixaSalarial } from "../lib/filtros.ts";

interface Props {
  faixas: FaixaSalarial[];
  escolhidas: string[];
  onChange: (faixas: string[]) => void;
}

const num = (n: number) => n.toLocaleString("pt-BR");

/** Partes de "R$ 1.501 a R$ 2.000": na coluna só cabe o teto, o resto é lido. */
const partes = (rotulo: string) => {
  const teto = rotulo.replace(/^.*R\$ /, "");
  if (rotulo.startsWith("Acima")) return { antes: "acima de ", ate: "", teto };
  const piso = rotulo.match(/^R\$ ([\d.]+) a/)?.[1];
  return { antes: piso ? `de R$ ${piso} ` : "", ate: "até ", teto };
};

/**
 * Quantas vagas pagam em cada faixa. Cada coluna é um filtro: tocar mostra só
 * as vagas dela, tocar de novo desfaz, e dá para somar colunas. As contagens
 * seguem os outros filtros da tela (como as dos grupos da lateral).
 */
export function FaixasSalariais({ faixas, escolhidas, onChange }: Props) {
  const maior = Math.max(1, ...faixas.map((f) => f.n));
  const total = faixas.reduce((soma, f) => soma + f.n, 0);

  return (
    <section
      aria-labelledby="faixas-salariais-titulo"
      className="mt-2 rounded-xl border border-borda bg-superficie p-3 sm:mt-3 sm:p-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 id="faixas-salariais-titulo" className="text-sm font-semibold">
          Quanto pagam
        </h2>
        <p className="text-xs text-texto-2">
          {total === 1
            ? "1 vaga com salário"
            : `${num(total)} vagas com salário`}{" "}
          · escolha uma faixa para filtrar
        </p>
      </div>

      <ul className="mt-2 grid grid-cols-6 gap-1 sm:gap-2">
        {faixas.map((f) => {
          const marcada = escolhidas.includes(f.chave);
          const apagada = escolhidas.length > 0 && !marcada;
          const { antes, ate, teto } = partes(f.rotulo);
          return (
            <li key={f.chave}>
              <button
                type="button"
                aria-pressed={marcada}
                // Vazia só trava se não estiver marcada, senão não daria para desfazer.
                disabled={f.n === 0 && !marcada}
                onClick={() =>
                  onChange(
                    marcada
                      ? escolhidas.filter((c) => c !== f.chave)
                      : [...escolhidas, f.chave],
                  )
                }
                className="w-full rounded-md px-0.5 py-1 text-center text-xs enabled:cursor-pointer enabled:hover:bg-superficie-2 aria-pressed:bg-superficie-2 disabled:text-texto-2"
              >
                <span className="flex h-16 flex-col justify-end">
                  <span className="font-semibold tabular-nums">{num(f.n)}</span>
                  <span
                    aria-hidden="true"
                    className={`mx-auto mt-0.5 block w-full max-w-24 rounded-t-sm ${apagada ? "bg-texto-2/40" : "bg-marca-fundo"}`}
                    style={{
                      height: f.n
                        ? `${Math.max(3, (f.n / maior) * 44)}px`
                        : "1px",
                    }}
                  />
                </span>
                <span
                  className={`mt-1 block whitespace-nowrap text-[0.6875rem] sm:text-xs ${marcada ? "font-semibold underline underline-offset-2" : "text-texto-2"}`}
                >
                  <span className="sr-only"> vagas, {antes}</span>
                  {/* Em tela estreita só o número cabe na coluna. */}
                  <span className="max-[23.4rem]:sr-only">{ate}</span>
                  {ate === "" && <span aria-hidden="true">+</span>}
                  {teto}
                  <span className="sr-only">
                    {" "}
                    reais, {f.pct}% das que informam
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
