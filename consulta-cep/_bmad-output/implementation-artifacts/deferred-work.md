## Deferred from: code review of 1-1-setup-de-configuracao-camada-de-rede-bff-api-client-e-utilitarios-de-cep (2026-07-12)

- A regra `/.agent/` foi removida do `.gitignore` antes da implementação da história; revisar separadamente se arquivos locais desse diretório devem continuar ignorados.
- Definir a URL real em `src/environments/environment.prod.ts` quando o BFF ganhar um ambiente de produção; atualmente ele está disponível somente em localhost.
