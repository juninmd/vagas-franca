/**
 * Demonstração sem rede: `bun run demo` enche um banco descartável com vagas
 * inventadas e abre a interface web em cima dele. Serve para ver o app, tirar
 * os prints do README e mexer na tela sem depender dos portais.
 *
 *   bun run demo                             # banco em /tmp, página em http://127.0.0.1:3000
 *   DB_PATH=/tmp/x.db bun run demo --so-banco  # só cria o banco
 *
 * Nenhuma empresa daqui existe e os links apontam para example.com. As vagas
 * entram por `salvaVagas`, o mesmo caminho da coleta: área, contrato, PcD e
 * salário saem das regras de verdade, não do arquivo.
 */
import { existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const DB_DEMO = join(tmpdir(), "vagas-franca-demo.db");
const caminho = process.env.DB_PATH;
// Banco que já existe é de alguém: só o arquivo da própria demo é recriado.
if (caminho && caminho !== DB_DEMO && existsSync(caminho)) {
  console.error(
    `demo: ${caminho} já existe. Aponte DB_PATH para um arquivo novo ou rode sem ele.`,
  );
  process.exit(2);
}
if (!caminho || caminho === DB_DEMO)
  for (const sufixo of ["", "-wal", "-shm"])
    rmSync(DB_DEMO + sufixo, { force: true });
process.env.DB_PATH = caminho || DB_DEMO;

// `db.ts` abre o banco no import, então ele só pode vir depois do DB_PATH.
const { salvaVagas } = await import("../src/sources/comum.ts");
const { isoDay } = await import("../src/digest.ts");

const DIA_MS = 86_400_000;
const dia = (n: number) => isoDay(new Date(Date.now() + n * DIA_MS));

const FONTES = [
  "Emprego em Franca",
  "Hard Franca",
  "BNE",
  "InfoJobs",
  "Mural ACIF",
  "Trabalha Brasil",
];

/** [título, salário, requisitos, modalidade, prazo em dias] */
type Modelo = [string, number | null, string, string?, number?];

interface Setor {
  /** Quatro por setor: é o máximo de vezes que um modelo se repete. */
  empresas: [string, string, string, string];
  modelos: Modelo[];
}

const SETORES: Setor[] = [
  {
    empresas: [
      "Calçados Serra Azul",
      "Solados Alta Mogiana",
      "Curtume Três Colinas",
      "Calçados Passo Certo",
    ],
    modelos: [
      ["Costureira de calçados", 2250, "Experiência em máquina de coluna"],
      [
        "Pespontador",
        2680,
        "Prática com couro e costura aparente",
        "Presencial",
        6,
      ],
      ["Cortador de couro", 2420, "Experiência com balancim"],
      ["Auxiliar de produção", 1840, "Ensino fundamental completo"],
      [
        "Modelista de calçados",
        4600,
        "Domínio de modelagem em CAD",
        "Presencial",
        14,
      ],
      ["Montador de calçados", 2310, "Experiência na função"],
      [
        "Analista de qualidade",
        3350,
        "Superior cursando em Química ou Engenharia",
      ],
      ["Mecânico de manutenção industrial", 3900, "Curso técnico e NR-12"],
    ],
  },
  {
    empresas: [
      "Mercado Bom Vizinho",
      "Loja Ponto Central",
      "Atacado Mogiana",
      "Papelaria Caderno Novo",
    ],
    modelos: [
      ["Vendedor de loja", 1950, "Ensino médio completo e boa comunicação"],
      ["Operador de caixa", 1780, "Ensino médio completo", "Presencial", 1],
      ["Repositor de mercadorias", 1720, "Disponibilidade para fins de semana"],
      ["Gerente de loja", 4200, "Experiência com metas e liderança"],
      ["Representante comercial", null, "CNH B e veículo próprio", "Híbrido"],
      ["Vaga exclusiva PcD: auxiliar de estoque", 1820, "Laudo atualizado"],
      ["Auxiliar de logística", 1890, "Conferência de carga"],
      ["Motorista entregador", 2400, "CNH D com EAR"],
    ],
  },
  {
    empresas: [
      "Escritório Contábil Exata",
      "Sistemas Três Rios",
      "Colégio Horizonte Novo",
      "Grupo Paineiras",
    ],
    modelos: [
      ["Auxiliar administrativo", 1980, "Pacote Office e organização"],
      ["Assistente financeiro", 2550, "Contas a pagar e a receber"],
      [
        "Analista fiscal",
        3700,
        "Superior completo em Contabilidade",
        "Híbrido",
        9,
      ],
      ["Desenvolvedor de software", 6800, "TypeScript e SQL", "Remoto", 20],
      ["Suporte de informática", 2300, "Redes e atendimento ao usuário"],
      ["Professor de inglês", null, "Inglês fluente e didática", "Híbrido"],
      ["Estágio em Administração", 1100, "Cursando Administração"],
      ["Jovem aprendiz", 950, "De 14 a 22 anos, estudando", "Presencial", 11],
    ],
  },
  {
    empresas: [
      "Clínica Vida Plena",
      "Farmácia Boa Saúde",
      "Hospital Santa Aurora",
      "Laboratório Nascente",
    ],
    modelos: [
      ["Recepcionista de clínica", 1850, "Ensino médio completo"],
      ["Técnico de enfermagem", 2860, "COREN ativo", "Presencial", 4],
      ["Farmacêutico", 5100, "CRF ativo e disponibilidade de horário"],
      ["Auxiliar de limpeza", 1690, "Experiência com ambiente hospitalar"],
    ],
  },
  {
    empresas: [
      "Padaria Trigo de Ouro",
      "Restaurante Fogão da Serra",
      "Lanchonete Esquina Boa",
      "Hotel Alto da Colina",
    ],
    modelos: [
      ["Cozinheiro", 2350, "Experiência em cozinha industrial"],
      ["Padeiro", 2480, "Experiência com fermentação natural"],
      ["Atendente de lanchonete", null, "Disponibilidade para a noite"],
    ],
  },
  {
    empresas: [
      "Construtora Pedra Alta",
      "Auto Center Paineiras",
      "Reformas Prumo Certo",
      "Oficina Roda Livre",
    ],
    modelos: [
      [
        "Mecânico de manutenção de frota",
        3100,
        "Experiência com injeção eletrônica",
      ],
      ["Pedreiro", 2900, "Experiência em acabamento"],
      ["Eletricista", 3050, "NR-10 em dia"],
    ],
  },
];

const MODELOS = SETORES.flatMap((s) =>
  s.modelos.map((modelo) => ({ modelo, empresas: s.empresas })),
);

const CONTRATO = (titulo: string) =>
  /est[áa]gio/i.test(titulo)
    ? "Estágio"
    : /representante/i.test(titulo)
      ? "PJ"
      : "CLT";

/** Dias atrás em que cada leva apareceu; a última é a de hoje. */
const LEVAS = [16, 11, 8, 5, 3, 1, 0];

const levas = LEVAS.map((atras, leva) => ({
  dia: dia(-atras),
  vagas: MODELOS.flatMap(({ modelo, empresas }, i) => {
    // Metade dos modelos por leva, alternando, para os números variarem.
    if ((i + leva) % 2) return [];
    const [titulo, base, requisitos, modalidade = "Presencial", prazo] = modelo;
    const empresa = empresas[(i + (leva >> 1)) % 4] as string;
    const fonte = FONTES[(i + leva * 2) % FONTES.length] as string;
    // Um terço dos anúncios não diz quanto paga, como nos portais.
    const salario =
      base === null || (i + leva * 3) % 3 === 2
        ? null
        : `R$ ${(base + leva * 35).toLocaleString("pt-BR")},00`;
    const contrato = CONTRATO(titulo);
    return {
      title: titulo,
      company: empresa,
      salary: salario,
      schedule: i % 3 ? null : "Segunda a sexta, 7h às 17h",
      contract: contrato,
      workplace: modalidade,
      city: i % 9 === 4 ? "Cristais Paulista" : "Franca",
      link: `https://example.com/vagas/${leva}-${i}`,
      source: fonte,
      description:
        `Vaga de ${titulo.replace(/^.*PcD: /, "").toLowerCase()} na ${empresa}. ` +
        `Atividades da rotina da função, com treinamento na chegada. ` +
        `Requisitos: ${requisitos}. Benefícios: vale-transporte e refeição no local.`,
      published: dia(-atras),
      deadline: prazo === undefined ? null : dia(prazo),
    };
  }),
}));

let total = 0;
for (const { dia: visto, vagas } of levas)
  total += salvaVagas(vagas, visto).novas;
// Segunda passada com a data de hoje: a vaga antiga continua sendo vista.
for (const { vagas } of levas) salvaVagas(vagas, dia(0));

console.log(`[demo] ${total} vagas inventadas em ${process.env.DB_PATH}`);
if (!process.argv.includes("--so-banco")) await import("../src/server.ts");
