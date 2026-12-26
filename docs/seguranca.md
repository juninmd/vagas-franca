# Segurança

O texto das vagas é escrito por terceiros e vira mensagem no Telegram; cada camada trata isso.

| Camada        | Proteção                                                                                                                                                                                                 |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Saída da IA   | `src/confere.ts`: o número precisa existir no texto como token e ter forma de salário, jornada ou benefício conhecido                                                                                    |
| Links         | `linkSeguro` em `src/format.ts`: só `http(s)`, com percent-encoding para um `)` não fechar o link                                                                                                        |
| Contato       | `contatoSeguro`: só e-mail e telefone, com teto de tamanho na entrada                                                                                                                                    |
| Markdown      | `mdSafe` escapa título, empresa e área antes de entrarem no post                                                                                                                                         |
| Banco         | o `smoke` recusa rodar sem um `DB_PATH` descartável                                                                                                                                                      |
| Interface web | escuta só em `127.0.0.1`; CSP que só aceita scripts do próprio servidor; `link` só `http(s)` e `contato` só e-mail/telefone; o React escapa todo texto de anúncio; caminho fora de `web/dist` é recusado |
| Rede          | aviso no boot se `NODE_TLS_REJECT_UNAUTHORIZED=0`; para certificado interno use `NODE_EXTRA_CA_CERTS`                                                                                                    |

Modelo completo em [parsers-e-ia.md](parsers-e-ia.md).
