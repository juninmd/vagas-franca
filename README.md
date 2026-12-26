<div align="center">

<img src=".github/assets/icon.svg" alt="Maleta de trabalho com um marcador de localização" width="96" height="96" />

# vagas-franca

**Bot de Telegram que publica todo dia as vagas de emprego abertas em Franca-SP.**<br/>
Uma coleta rápida traz cerca de 680 vagas de 10 fontes em 2,5 minutos, com salário, contrato e requisitos lidos do próprio anúncio.

[![Bun](https://img.shields.io/badge/Bun-1.4-fbf0df?style=for-the-badge&logo=bun&logoColor=black&labelColor=0f172a)](https://bun.sh)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178c6?style=for-the-badge&logo=typescript&logoColor=white&labelColor=0f172a)](https://www.typescriptlang.org)
[![SQLite](https://img.shields.io/badge/SQLite-dedupe-0f80cc?style=for-the-badge&logo=sqlite&logoColor=white&labelColor=0f172a)](https://www.sqlite.org)
[![Telegram](https://img.shields.io/badge/Telegram-bot-26a5e4?style=for-the-badge&logo=telegram&logoColor=white&labelColor=0f172a)](https://core.telegram.org/bots)
![Idioma](https://img.shields.io/badge/idioma-pt--BR-4ade80?style=for-the-badge&labelColor=0f172a)

<br/>

<picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/assets/screenshots/web-lista-escuro.png" />
<img src=".github/assets/screenshots/web-lista-claro.png" alt="Página Vagas em Franca-SP: resumo com 119 vagas, gráfico de quanto pagam, filtros na lateral e cartões do maior salário para o menor" width="860" />
</picture>

</div>

> **Todo dia no Telegram: as vagas abertas de Franca, agrupadas por área, com salário, contrato, requisitos e o link para se candidatar.**
> Para ver funcionando em um minuto, sem conta, sem token e sem coletar nada: `bun run demo`.

## 💡 Por que

O escopo é pequeno de propósito: **vagas de Franca e microrregião, publicadas no Telegram e numa página de consulta**. Não é um portal de candidatura: cada vaga leva ao anúncio original.

🖥️ **Uma página só para olhar tudo.** Busca, filtros por área, contrato e faixa de salário, ordenação por maior salário e o detalhe de cada vaga, com tema claro e escuro pelo sistema e boa no celular. [Como funciona](docs/web.md).

🔎 **Muitas fontes, uma lista.** Portais nacionais e murais locais (ACIF, classificados, RH de empresas) entram no mesmo banco, sem repetir a vaga: dedupe por link e por empresa + cargo. [Cada fonte](docs/fontes.md).

💰 **Salário só quando o texto diz.** Valor rotulado como salário, entre R$ 800 e R$ 30.000; benefício, comissão e preço soltos não contam. A IA lê só o que sobrou e nada que ela devolve é publicado sem passar por validação contra o texto. [Como](docs/parsers-e-ia.md).

📬 **Nada se perde em silêncio.** Uma vaga só é marcada como publicada depois que o Telegram confirma o envio; se o envio ou a IA cair, ela volta na fila do próximo post.

🧭 **Diz o que não cobre.** Não existe lista oficial das vagas da cidade; os [limites](docs/fontes.md#cobertura-e-limites) estão escritos, não escondidos.

## 🖼️ Tour

### Interface web

<table>
<tr>
<td width="68%"><img src=".github/assets/screenshots/web-detalhe-claro.png" alt="Gaveta de detalhe de uma vaga: salário, prazo, contrato, requisitos, descrição do anúncio e os botões Ver vaga e se candidatar e Enviar" /><br/><b>Detalhe</b> (<kbd>Enter</kbd> no cartão, <kbd>Esc</kbd> ou voltar fecha) &ndash; salário, prazo, requisitos, descrição e o link do anúncio original.</td>
<td width="32%"><img src=".github/assets/screenshots/web-celular.png" alt="A lista no celular: resumo, gráfico de quanto pagam, busca e a primeira vaga já visível" /><br/><b>Celular</b> &ndash; tocar numa coluna do gráfico filtra por faixa de salário.</td>
</tr>
</table>

<details>
<summary>📱 Filtros no celular</summary>

<img src=".github/assets/screenshots/web-celular-filtros.png" alt="A folha de filtros no celular, com salário mínimo, áreas com contagem e o botão Ver 119 vagas" width="320" />

</details>

### Telegram

<table>
<tr>
<td width="50%"><img src=".github/assets/screenshots/post.png" alt="Saída do comando bun run digest: vagas de Calçados e Indústria e de Vendas e Comércio, com salário, contrato, requisitos e link" /><br/><b>Post por área</b> &ndash; salário, contrato, requisitos (✅) e link de cada vaga.</td>
<td width="50%"><img src=".github/assets/screenshots/raio-x.png" alt="Saída do Raio-X: vagas abertas, salário mediano, setor calçadista e a mediana por área" /><br/><b>Raio-X do mercado</b> &ndash; vagas abertas, salário mediano e quanto paga cada área; calculado sem IA.</td>
</tr>
</table>

<sub>Prints de 24/12/2026 do app rodando com as 119 vagas inventadas de <code>bun run demo</code>: nenhuma empresa ou anúncio daí existe.</sub>

<details>
<summary>🗂️ Uma coleta de verdade (29/10/2026, 682 vagas)</summary>

<img src=".github/assets/screenshots/fontes.png" alt="Tabela com as dez fontes coletadas, a quantidade de vagas e quantas declaram salário" width="640" />

<img src=".github/assets/screenshots/lista-por-salario.png" alt="Tabela das vagas com maior salário entre as 168 que declaram valor, com empresa, contrato, requisitos e fonte" width="860" />

<sub>Saída real de <code>bun run smoke</code> com <code>PAGES_PER_BOARD=1</code>.</sub>

</details>

## 🚀 Início rápido

Requer [Bun](https://bun.sh) (testado com 1.4.5).

```bash
git clone https://github.com/juninmd/vagas-franca.git && cd vagas-franca
bun install --frozen-lockfile    # dependências do bot
bun run web:install              # dependências da página
bun run web:build                # gera web/dist
bun run demo                     # 119 vagas inventadas em http://127.0.0.1:3000
```

Com vagas de verdade, num banco descartável (coleta ao vivo de ~2,5 min):

```bash
cp .env.example .env             # nada é obrigatório para testar
DB_PATH=/tmp/vagas.db PAGES_PER_BOARD=1 INFOJOBS_FILTROS=0 bun run smoke
DB_PATH=/tmp/vagas.db bun run digest    # imprime o post no console, sem TELEGRAM_BOT_TOKEN
DB_PATH=/tmp/vagas.db bun run web       # a mesma página, com essas vagas
```

> [!NOTE]
> O `smoke` grava no banco e por isso **recusa rodar** sem `DB_PATH` ou com `./data/store.db`. Para publicar de verdade, preencha `TELEGRAM_BOT_TOKEN` e `TELEGRAM_CHAT_IDS` no `.env` e rode `bun run dev`.

## ▶️ Uso

`bun run ingest` coleta de todas as fontes e termina; cada linha é uma fonte:

```text
  [empregoemfranca] 74 vagas (74 novas)
  [hardfranca] 120 vagas (120 novas)
  [trabalhabrasil] 15 vagas (14 novas, 1 já vistas em outro portal)
```

`bun run digest` enriquece a fila do dia com a IA (se houver provedor), publica o post por área e depois o Raio-X. Com `bun start` o bot fica de pé e dispara os dois pelos horários de `CRON_INGESTION` e `CRON_DIGEST`.

## 🧩 Como funciona

```mermaid
flowchart LR
  subgraph coleta["ingest.ts"]
    F["sources/*.ts<br/>10 portais"] --> C["comum.ts<br/>salvaVagas"]
    N["Google News<br/>RSS"]
  end
  C -->|"dedupe por link<br/>e empresa + cargo"| D[("db.ts<br/>SQLite")]
  N --> D
  D --> E["enrich.ts<br/>IA"] --> V["confere.ts<br/>validação"] --> D
  D --> G["digest.ts<br/>post por área"]
  D --> A["analysis.ts<br/>Raio-X"]
  G --> T["telegram.ts"]
  A --> T
  D --> S["server.ts<br/>GET /api/vagas"] --> W["web/<br/>React + Tailwind"]
```

- **Estado só avança com envio confirmado.** `posted`, `digested`, `snapshots` e `enriched` mudam depois da confirmação, nunca antes. [Detalhe](docs/parsers-e-ia.md#entrega-nada-é-marcado-sem-ter-saído).
- **Regra antes de IA.** `format.ts` extrai salário rotulado, contrato e requisitos por regra fechada; a IA só preenche o que sobrou.
- **Coleta educada.** Detalhes são abertos em série e com pausa; o BNE para no primeiro 403/429; vaga descartada por idade é lembrada por uma semana.
- **Fonte que cai não derruba as outras.** Cada coleta é independente e o erro é só registrado.

## ⚙️ Configuração

Tudo por variável de ambiente (o Bun lê o `.env` sozinho). Modelo completo em [`.env.example`](.env.example).

| Variável                                                              | Para quê                                                             | Obrigatório / padrão          | Exemplo             |
| --------------------------------------------------------------------- | -------------------------------------------------------------------- | ----------------------------- | ------------------- |
| `TELEGRAM_BOT_TOKEN`                                                  | token do bot; vazio imprime no console                               | vazio                         | `123456:ABC...`     |
| `TELEGRAM_CHAT_IDS`                                                   | chats que recebem o post, separados por vírgula                      | vazio                         | `123456789`         |
| `DB_PATH`                                                             | banco SQLite: dedupe, "já postei", histórico                         | `./data/store.db`             | `/data/store.db`    |
| `AI_PROVIDER`                                                         | `litellm` \| `ollama` \| `openai` \| `anthropic` \| `google`         | `litellm`                     | `ollama`            |
| `LITELLM_BASE_URL`, `LITELLM_API_KEY`, `LITELLM_MODEL`                | provedor padrão                                                      | cluster interno               | —                   |
| `OLLAMA_BASE_URL`, `OLLAMA_MODEL`                                     | IA local                                                             | `localhost:11434`, `llama3.2` | —                   |
| `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY` (+ `*_MODEL`) | provedores em nuvem                                                  | vazio                         | —                   |
| `CRON_INGESTION`                                                      | coleta de 6 em 6 horas                                               | `0 */6 * * *`                 | —                   |
| `CRON_DIGEST`                                                         | post diário, 8h BRT                                                  | `0 11 * * *`                  | —                   |
| `CRON_TZ`                                                             | fuso das expressões de cron                                          | `UTC`                         | `America/Sao_Paulo` |
| `JOBS_PER_DIGEST`                                                     | teto de vagas por post; o resto sai nos dias seguintes               | `60`                          | `6`                 |
| `ENRICH_MAX_JOBS`                                                     | teto de vagas mandadas à IA por rodada                               | `120`                         | —                   |
| `PAGES_PER_BOARD`                                                     | páginas varridas por portal HTML                                     | `5`                           | `1`                 |
| `INFOJOBS_FILTROS`                                                    | filtros públicos do InfoJobs abertos por rodada (a página expõe ~90) | `120`                         | `0`                 |
| `DETAIL_PAGES`                                                        | detalhes abertos por rodada, por portal (o BNE usa `× 3`)            | `12`                          | —                   |
| `PORT`, `HOST`                                                        | porta e endereço da interface web (`bun run web`)                    | `3000`, `127.0.0.1`           | `8080`              |
| `JOB_TTL_DAYS`                                                        | vaga não revista há tanto tempo é considerada encerrada              | `21`                          | —                   |
| `TELEGRAM_INTERVAL_MS`                                                | espaçamento entre mensagens (o Telegram corta em ~20/min por grupo)  | `3500`                        | —                   |
| `AI_TIMEOUT_MS`                                                       | teto por chamada de IA                                               | `60000`                       | —                   |

## 🛠️ Desenvolvimento

```bash
bun test                         # ~310 testes do bot e da página, sem rede (rode web:install antes)
bun run typecheck                # tsc --noEmit
bunx biome ci .                  # lint e formatação como na CI (só confere)
bun run lint                     # Biome corrigindo os arquivos (--write)
bun run ingest                   # só coleta e termina
bun run digest                   # só publica; sem token imprime no console
bun run dev                      # um ciclo: coleta + digest
bun start                        # fica no ar com os horários de CRON_*
bun run web:dev                  # Vite com recarga a quente em :5173 (precisa da API na :3000)
```

Os prints saem do app rodando sobre a demo; os dois scripts precisam do pacote `playwright` instalado:

```bash
DB_PATH=/tmp/demo.db bun run demo --so-banco                          # só cria o banco
DB_PATH=/tmp/demo.db node scripts/web-screenshots.mjs                 # confere a página no navegador e tira os prints
DB_PATH=/tmp/demo.db node scripts/readme-screenshots.mjs --so-digest  # post e Raio-X
```

**Docker** (só o bot; a página não vai na imagem): `docker build -t vagas-franca . && docker run -d -v vagas:/data -e TELEGRAM_BOT_TOKEN=... -e TELEGRAM_CHAT_IDS=... vagas-franca`. O volume em `/data` guarda o banco; sem ele cada deploy posta tudo de novo. A imagem é distroless (sem shell) e roda como uid 1000. Estes comandos não foram executados aqui.

## 🤝 Contribuindo

Mensagens de commit seguem Conventional Commits (`feat:`, `fix:`, `docs:`, `ci:`), como no histórico. O que cada workflow faz está em [docs/ci.md](docs/ci.md). A label `do-not-merge` impede o merge automático de um PR.

## 📚 Documentação

| Documento                                 | O que tem                                                                                      |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------- |
| 🔎 [Fontes](docs/fontes.md)               | cada portal, como é coletado, cobertura, limites e armadilhas já investigadas                  |
| 🧪 [Parsers e IA](docs/parsers-e-ia.md)   | regras de salário, contrato e requisitos; entrega confirmada; o que a IA faz e como é validada |
| 🖥️ [Interface web](docs/web.md)           | como rodar, contrato da API, decisões de interface e como a página é verificada                |
| 📊 [Raio-X e post](docs/raio-x-e-post.md) | a análise do mercado e o formato do post                                                       |
| 🔒 [Segurança](docs/seguranca.md)         | o que protege a saída da IA, os links, o banco e a página                                      |
| 🛡️ [CI](docs/ci.md)                       | o que cada workflow confere e publica                                                          |
| 🤖 [AGENTS.md](AGENTS.md)                 | comandos, mapa do código, armadilhas e regras para agentes                                     |

## 🔒 Segurança

O texto das vagas é escrito por terceiros e vira mensagem no Telegram. Links só passam se forem `http(s)`, contato só como e-mail ou telefone, o texto é escapado e nenhum número da IA é publicado sem existir no anúncio. A página escuta só em `127.0.0.1` e o `smoke` recusa rodar sem um banco descartável. [Camada por camada](docs/seguranca.md).

## ⚠️ Limitações conhecidas

- Não existe lista oficial das vagas de Franca; "o máximo" não é verificável. A cobertura é a dos portais abertos e permitidos.
- **Gupy** devolveu 404 no ambiente de teste (29/10/2026) e não foi validada ao vivo; **Catho** e **Indeed** bloqueiam coleta e ficam de fora.
- Hard Franca e Franca Classificados não têm data por anúncio: pode haver vaga já preenchida.
- A listagem do TrabalhaBrasil vai a ~400 páginas, mas não é ordenada por data; por isso a coleta fica em poucas páginas.
- A interface web não tem login e mostra e-mail e telefone que anunciantes publicaram: não a exponha à internet sem um proxy com autenticação. Ela não faz parte da imagem Docker do bot.
- Emprego Franca entrega só as 20 primeiras vagas; o resto da lista é carregado no navegador.

## 📄 Licença

O repositório não declara licença: não há arquivo `LICENSE`.

<div align="center"><sub>Feito com Bun, SQLite e Telegram, para quem procura emprego em Franca-SP.</sub></div>
