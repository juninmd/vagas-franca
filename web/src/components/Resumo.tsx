import { StatTile } from "@juninmd/sonido";
import type { Resumo } from "../lib/filtros.ts";
import { reais } from "../lib/formata.ts";

export function ResumoGeral({ resumo }: { resumo: Resumo }) {
  const pct = resumo.total
    ? Math.round((resumo.comSalario / resumo.total) * 100)
    : 0;
  // "Novas" igual ao total só diz que o banco é de uma coleta só; não vira nota.
  const novas =
    resumo.novasNaSemana > 0 && resumo.novasNaSemana < resumo.total
      ? `${resumo.novasNaSemana.toLocaleString("pt-BR")} novas na semana`
      : undefined;
  const maiorFaixa = Math.max(0, ...resumo.faixas.map((f) => f.n));

  return (
    <>
      <section
        className="resumo-sonido grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4"
        aria-label="Resumo das vagas"
      >
        <StatTile
          label="Vagas abertas"
          value={resumo.total.toLocaleString("pt-BR")}
          hint={novas}
          tone="neutral"
        />
        <StatTile
          label="Com salário informado"
          value={resumo.comSalario.toLocaleString("pt-BR")}
          hint={`${pct}% das vagas`}
          tone="neutral"
        />
        <StatTile
          label="Salário mediano"
          value={resumo.mediana ? reais(resumo.mediana) : "—"}
          hint={
            resumo.maior
              ? `maior: ${reais(resumo.maior)}`
              : "poucos salários para calcular"
          }
          tone="neutral"
        />
        <StatTile
          label="Fontes"
          value={String(resumo.fontes)}
          hint="portais e murais locais"
          tone="neutral"
        />
      </section>

      {resumo.comSalario > 0 && (
        <section
          aria-labelledby="faixas-salariais-titulo"
          className="mt-4 rounded-xl border border-borda bg-superficie p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h2
              id="faixas-salariais-titulo"
              className="text-base font-semibold"
            >
              Faixas salariais
            </h2>
            <p className="text-sm text-texto-2">
              {resumo.comSalario.toLocaleString("pt-BR")} de{" "}
              {resumo.total.toLocaleString("pt-BR")} vagas informam salário
            </p>
          </div>

          <ul className="mt-4 space-y-3">
            {resumo.faixas.map((faixa) => (
              <li key={faixa.rotulo}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-texto-2">{faixa.rotulo}</span>
                  <span className="shrink-0 tabular-nums">
                    <span className="font-medium">
                      {faixa.n.toLocaleString("pt-BR")}
                    </span>
                    <span className="text-texto-2">
                      {" "}
                      · {faixa.pct.toLocaleString("pt-BR")}%
                    </span>
                  </span>
                </div>
                <div
                  className="mt-1 h-2 overflow-hidden rounded-full bg-superficie-2"
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full bg-marca-fundo"
                    style={{
                      width: `${maiorFaixa ? (faixa.n / maiorFaixa) * 100 : 0}%`,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>

          <p className="mt-3 text-xs text-texto-2">
            Percentuais sobre as vagas com salário informado; cada faixa inclui
            o teto.
          </p>
        </section>
      )}
    </>
  );
}
