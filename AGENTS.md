# AGENTS.md

vagas-franca: a Telegram bot that posts each day's open jobs in Franca-SP. It collects from 11 job boards and local walls, deduplicates them in SQLite, and fills gaps with an AI provider. A small read-only web page lists the same jobs. Code, comments, docs and UI text are in Brazilian Portuguese; commits are in English.

## Commands

```bash
bun install                 # bot dependencies
bun run dev                 # one cycle: collect, then digest
bun run start               # src/index.ts --loop, scheduled by CRON_* variables
bun run ingest              # collect sources once
bun run digest              # build and send the digest once
bun run smoke               # live collection plus sanity checks; needs a throwaway DB_PATH
bun run typecheck           # tsc --noEmit
bun test                    # needs web:install once; preloads tests/setup.ts, which isolates the production DB
bun run lint                # biome check --write . (rewrites files)
bunx biome ci .             # same rules, read-only: what CI runs, README tables included
bun run web:install && bun run web:build
bun run demo                # no network: invented jobs in /tmp and the web page on :3000
bun run web:dev             # Vite on :5173, proxies /api to :3000 (API_PORT)
```

Check one area with `bun test tests/format.test.ts`. Use `bun run demo` to look at the page or take screenshots: the job boards are often unreachable from a sandbox. `PORT` changes the port.

## Structure

- `src/index.ts`: entry point, with flags `--loop`, `--ingest`, `--digest`.
- `src/ingest.ts` runs every `src/sources/*.ts` (one parser per board). They all save through `salvaVagas` in `src/sources/comum.ts`, which sets area, city, contract and PcD and drops duplicates.
- `src/format.ts`: rules for salary, contract, requirements, links and contacts. `src/confere.ts`: checks AI output against the job text.
- `src/enrich.ts` and `src/ai.ts`: AI pass over what the rules left empty. Providers: LiteLLM, Ollama, OpenAI, Anthropic, Google (`AI_PROVIDER`).
- `src/digest.ts`, `src/analysis.ts`, `src/telegram.ts`: daily post, market summary and delivery.
- `src/db.ts`: SQLite schema and queries. It opens the database on import.
- `src/server.ts`, `src/web-server.ts`, `src/vagas-api.ts`: API and static files for the web page.
- `web/`: React, Tailwind and `@juninmd/sonido`, with its own `package.json` and lockfile. Filters and counts are pure functions in `web/src/lib/filtros.ts`.
- `scripts/`: demo data and README screenshots. `docs/`: sources, parsers, web page, security, CI.

## Rules

- Set `DB_PATH` before importing anything that reaches `src/db.ts`, and never point a script at `./data/store.db`. Keep `tests/setup.ts`.
- Mark a job as posted only after Telegram confirms. Without `TELEGRAM_BOT_TOKEN` messages print to the console; test that way.
- A salary comes from the ad text or it is not shown. New extraction goes in `format.ts` with a test; AI output always passes `confere.ts`.
- Job text is untrusted: use `linkSeguro`, `contatoSeguro` and `mdSafe`.
- A new board is its own module in `src/sources/`, registered in `src/ingest.ts` and `src/smoke.ts`, and described in `docs/fontes.md`.
- Env variable names live in `.env.example`; values never enter the repo.

## Gotchas

- `docker.yml` builds and pushes the bot image on every push to `main`, docs included.
- The dedupe state lives in SQLite. Losing the database makes the bot post everything again.
- `CRON_TZ` defaults to UTC; dates shown to people use America/Sao_Paulo (`isoDay`).
- `web/src/types.ts` mirrors `src/vagas-api.ts` by hand. Change both.

<!-- base-actions-main-policy -->
## GitHub Actions — padrão obrigatório (@main)

- Referencie as actions internas sempre pelo branch, nunca por SHA:
  - `uses: juninmd/base-actions/<action>@main`
  - `uses: juninmd/base-actions/.github/workflows/<arquivo>.yml@main`
- Não fixe `@<sha>` em `juninmd/base-actions`: a atualização é centralizada no
  `main` e passa a valer no próximo run.
- PRs cujos checks não iniciam por billing/spending limit são mesclados pelo bot central
  `juninmd/base-actions/.github/workflows/auto-merge-billing-blocked.yml`.
  Para impedir o merge automático de um PR, aplique a label `do-not-merge`.
