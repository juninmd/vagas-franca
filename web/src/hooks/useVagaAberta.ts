import { useCallback, useEffect, useState } from "react";
import { enderecoDaTela, vagaDeUrl } from "../lib/endereco.ts";
import type { Filtros } from "../lib/filtros.ts";

/** Marca a entrada do histórico criada ao abrir uma vaga por aqui. */
const ABERTA_AQUI = "vaga-aberta-aqui";

/**
 * Vaga aberta e o endereço da tela. Abrir cria uma entrada no histórico, então
 * o "voltar" do celular fecha a gaveta em vez de sair da página. O link também
 * guarda a busca: dá para mandar "caixa, acima de R$ 2.000" no zap.
 */
export function useVagaAberta(filtros: Filtros) {
  const [abertaId, setAbertaId] = useState(() =>
    vagaDeUrl(window.location.search),
  );

  useEffect(() => {
    window.history.replaceState(
      window.history.state,
      "",
      enderecoDaTela(window.location.pathname, filtros, abertaId),
    );
  }, [filtros, abertaId]);

  useEffect(() => {
    const aoNavegar = () => setAbertaId(vagaDeUrl(window.location.search));
    window.addEventListener("popstate", aoNavegar);
    return () => window.removeEventListener("popstate", aoNavegar);
  }, []);

  const abre = useCallback(
    (id: string) => {
      window.history.pushState(
        ABERTA_AQUI,
        "",
        enderecoDaTela(window.location.pathname, filtros, id),
      );
      setAbertaId(id);
    },
    [filtros],
  );

  // Quem chegou direto pelo link não tem lista atrás: ali só tira a vaga do endereço.
  const fecha = useCallback(() => {
    if (window.history.state === ABERTA_AQUI) window.history.back();
    else setAbertaId(null);
  }, []);

  return { abertaId, abre, fecha };
}
