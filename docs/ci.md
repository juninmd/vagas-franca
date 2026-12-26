# CI e guardrails

Os workflows em `.github/workflows/` chamam os workflows reutilizáveis do [`juninmd/base-actions`](https://github.com/juninmd/base-actions) sempre por `@main`:

| Workflow            | Gatilho                                                             | Guardrail                                                                                                             |
| ------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `validate.yml`      | `pull_request`, `push` na `main` e manual                           | `reusable-validate.yml@main`: instala dependências, typecheck, lint, testes e audit                                   |
| `security.yml`      | `push` na `main`, semanal (`0 0 * * 0`) e manual                    | `reusable-security-scan.yml@main`: Gitleaks + TruffleHog no histórico git                                             |
| `sast.yml`          | `push` na `main`/`master` e manual                                  | `reusable-sast.yml@main`: TruffleHog, Trivy, Semgrep e zizmor (`fail-semgrep: false` em modo relatório)               |
| `comments-scan.yml` | eventos de issue, PR, review e comentário + manual (sem `schedule`) | `reusable-comments-scan.yml@main`: segredos colados em textos fora do git, sem cron para preservar o custo de Actions |
| `docker.yml`        | `push` na `main` e manual                                           | `reusable-docker-build.yml@main`: publica a imagem no GHCR                                                            |

- Permissões explícitas no topo de cada workflow (`contents: read`), ampliadas por job só quando necessário (ex.: `packages: write` no build da imagem).
- O `comments-scan` roda apenas em eventos e `workflow_dispatch`, sem varredura agendada; o agendamento de segurança que já existia fica em `security.yml`.
- Actions de terceiros são fixadas por SHA completo quando aparecem; os workflows internos do `base-actions` ficam no `@main`.
- O repositório não usa `release-drafter` nem releases/tags automatizadas no momento.
