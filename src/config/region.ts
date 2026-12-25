/** Franca primeiro; as vizinhas entram porque muita gente da cidade trabalha nelas. */
export const REGION_CITIES = [
  "Franca",
  "Restinga",
  "Itirapuã",
  "Ribeirão Corrente",
  "Cristais Paulista",
  "Patrocínio Paulista",
  "Jeriquara",
  "Rifaina",
  "São José da Bela Vista",
  "Claraval",
  "Ibiraci",
  "Batatais",
  "Orlândia",
  "Nuporanga",
  "Ituverava",
  "Pedregulho",
];

/** Sem acento, minúsculo — a comparação de cidade nunca depende de acentuação. */
export const norm = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

const ALLOWED = new Set(REGION_CITIES.map(norm));

/** 0 = Franca, 1 = vizinha permitida, 2 = fora da região. */
export function cityRank(city: string | null): number {
  if (!city) return 1;
  const c = norm(city);
  if (c.startsWith("franca")) return 0;
  return ALLOWED.has(c.replace(/\s*[-,]\s*sp$/, "")) ? 1 : 2;
}

export const inRegion = (city: string | null) => cityRank(city) < 2;

/**
 * Tira os acentos, menos a cedilha: sem ela "França" (o país) viraria
 * "Franca" e toda notícia de emprego em Paris contaria como local.
 */
const semAcento = (s: string) =>
  s
    .normalize("NFD")
    .replace(/(?!\u0327)\p{M}/gu, "")
    .normalize("NFC");

const palavra = (alternativas: string[], flags: string) =>
  new RegExp(
    `(?<![\\p{L}\\p{N}])(?:${alternativas.join("|")})(?![\\p{L}\\p{N}])`,
    flags,
  );

/**
 * Trechos que trazem o nome sem falar da cidade. Só o trecho é ignorado: "Zona
 * Franca de Manaus demite; Franca contrata" continua sendo notícia da região.
 */
const NAO_E_A_CIDADE = palavra(
  [
    // Zona Franca de Manaus, de Santana, Verde; feirão com "ENTRADA FRANCA".
    "(?:zona|entrada)s? francas?",
    // Adjetivo antes do substantivo: "em franca expansão".
    "em franca (?:expansao|recuperacao|ascensao|retomada|queda)",
    // Municípios de Portugal.
    "vila franca (?:de xira|do campo)",
    // Restinga Sêca (RS) e o bairro de Porto Alegre: a cidade paulista não
    // leva artigo ("em Restinga"), o bairro leva ("na Restinga").
    "restinga seca",
    "(?:na|da|pela) restinga",
    // Bairro e conjunto habitacional do Rio; a cidade é "em Pedregulho".
    "(?:no|do|pelo) pedregulho",
  ],
  "giu",
);

/** Também são palavras comuns: "conversa franca", "vegetação de restinga". */
const PALAVRAS_COMUNS = ["Franca", "Restinga", "Pedregulho", "Batatais"];

const CIDADE_NO_TEXTO = [
  // Palavra comum só vale com inicial maiúscula ou seguida de "SP".
  palavra(
    PALAVRAS_COMUNS.flatMap((c) => [c, c.toUpperCase()]),
    "u",
  ),
  palavra([`(?:${PALAVRAS_COMUNS.join("|")})\\s?[-,/(]?\\s?sp`], "iu"),
  palavra(
    [
      ...REGION_CITIES.filter((c) => !PALAVRAS_COMUNS.includes(c)).map(
        semAcento,
      ),
      // O gentílico conta: a imprensa local escreve "indústria francana".
      "francan[oa]s?",
    ],
    "iu",
  ),
];

/** O texto cita Franca ou uma cidade da microrregião? */
export function citaRegiao(texto: string): boolean {
  const t = semAcento(texto).replace(/\s+/g, " ").replace(NAO_E_A_CIDADE, " ");
  return CIDADE_NO_TEXTO.some((re) => re.test(t));
}
