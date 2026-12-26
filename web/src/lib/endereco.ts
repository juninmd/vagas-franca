import type { Vaga } from "../types.ts";
import { type Filtros, filtrosParaUrl } from "./filtros.ts";

/** Id da vaga aberta que está no endereço (`?vaga=…`), ou null. */
export const vagaDeUrl = (search: string): string | null =>
  new URLSearchParams(search).get("vaga") || null;

/** Endereço da tela: os filtros e, com a gaveta aberta, a vaga. */
export function enderecoDaTela(
  caminho: string,
  filtros: Filtros,
  vagaId: string | null,
): string {
  const p = new URLSearchParams(filtrosParaUrl(filtros));
  if (vagaId) p.set("vaga", vagaId);
  const qs = p.toString();
  return qs ? `${caminho}?${qs}` : caminho;
}

/**
 * Texto para mandar a vaga a alguém. Vai o link do anúncio, que abre em
 * qualquer lugar; o desta página costuma ser `127.0.0.1`.
 */
export function textoParaEnviar(
  vaga: Pick<Vaga, "titulo" | "empresa" | "salario" | "link" | "cidade">,
  pagina: string,
): string {
  return [
    vaga.empresa ? `${vaga.titulo} (${vaga.empresa})` : vaga.titulo,
    [vaga.salario, vaga.cidade].filter(Boolean).join(" · "),
    vaga.link ?? pagina,
  ]
    .filter(Boolean)
    .join("\n");
}
