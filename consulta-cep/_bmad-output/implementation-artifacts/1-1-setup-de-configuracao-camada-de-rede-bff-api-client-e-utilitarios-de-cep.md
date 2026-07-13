---
baseline_commit: 338e1d1a5c64b1a7e6a00268a70eedb8f002e9df
---

# Story 1.1: Setup de Configuração, Camada de Rede (BFF API Client) e Utilitários de CEP

Status: done

## Story

As a desenvolvedor do frontend,
I want configurar os ambientes de desenvolvimento/produção, a injeção do HttpClient, utilitários puros de tratamento de CEP e o cliente da API do BFF,
so that possamos validar o CEP e consultar o BFF de forma segura, tipada e isolada das camadas de apresentação.

## Acceptance Criteria

1. **Given** os arquivos de ambiente `environment.ts` e `environment.prod.ts` em `src/environments/`
   **When** a aplicação é executada ou testada
   **Then** a variável `environment.bffBaseUrl` deve resolver para a URL base correspondente (ex: `http://localhost:8080`)

2. **Given** o arquivo `src/app/app.config.ts`
   **When** a aplicação é inicializada
   **Then** deve prover o cliente HTTP global através de `provideHttpClient()`

3. **Given** a entrada crua informada pelo usuário (ex: `"12.345-678"`, `"abc12345678"`, `"12345"`)
   **When** a função `normalizeCep` em `src/app/shared/utils/cep.utils.ts` é executada
   **Then** deve retornar apenas os dígitos numéricos (ex: `"12345678"`, `"12345678"`, `"12345"`)

4. **Given** a entrada crua informada pelo usuário
   **When** a função `isCepValid` em `src/app/shared/utils/cep.utils.ts` é executada
   **Then** deve retornar verdadeiro apenas se o valor normalizado possuir exatamente oito dígitos numéricos

5. **Given** uma requisição de consulta de CEP enviada por `CepApiService`
   **When** a chamada HTTP GET `/api/v1/address` é disparada com o parâmetro `cep` normalizado
   **Then** a URL deve ser concatenada usando `environment.bffBaseUrl`
   **And** se o BFF responder com sucesso (HTTP 200, `succeeded` igual a `true` e `data` contendo a propriedade `cep`), deve emitir os dados tipados de `AddressData`
   **And** se o BFF retornar erro (status diferente de 200, `succeeded` igual a `false` ou `data` malformado), deve emitir um fluxo de erro estruturado contendo a mensagem apropriada

6. **Given** a suíte de testes unitários para `CepApiService` e `cep.utils.ts`
   **When** os testes são executados com Vitest
   **Then** a rede real deve ser simulada usando `HttpTestingController` cobrindo sucesso, CEP inválido, inexistente e indisponibilidade do BFF

## Tasks / Subtasks

- [x] Configuração de Ambientes e HttpClient (AC: 1, 2)
  - [x] Criar pasta `src/environments/` e arquivos `environment.ts` e `environment.prod.ts`
  - [x] Adicionar `provideHttpClient()` aos providers em `src/app/app.config.ts` sem alterar providers existentes
- [x] Implementação de Utilitários de CEP (AC: 3, 4)
  - [x] Criar `src/app/shared/utils/cep.utils.ts`
  - [x] Desenvolver `normalizeCep` (substituindo caracteres não numéricos)
  - [x] Desenvolver `isCepValid` (confirmando exatamente 8 dígitos numéricos)
  - [x] Criar testes para `cep.utils.ts` em `src/app/shared/utils/cep.utils.spec.ts`
- [x] Camada de Tipagem e Adaptador de API (AC: 5)
  - [x] Criar `src/app/core/bff/bff.types.ts` contendo `GetAddressResponse`, `AddressData`, `NotificationMessagesResponse`
  - [x] Criar `src/app/core/bff/cep-api.service.ts` injetando `HttpClient`
  - [x] Implementar normalização de CEP e chamada HTTP GET no serviço, tratando retornos de sucesso e falha
- [x] Testes Unitários de Rede (AC: 6)
  - [x] Criar `src/app/core/bff/cep-api.service.spec.ts` usando Vitest e `HttpTestingController`
  - [x] Cobrir casos de sucesso, CEP não encontrado (404), Bad Request (400) e indisponibilidade/erros de servidor (500)

### Review Findings

- [x] [Review][Defer] URL do BFF de produção aponta para localhost — adiado porque o BFF ainda não possui ambiente de produção e está disponível apenas em localhost. A URL deve ser definida quando a infraestrutura de produção existir. [src/environments/environment.prod.ts:2]
- [x] [Review][Patch] Resposta HTTP 200 com `succeeded: false` descarta a mensagem apropriada do BFF [src/app/core/bff/cep-api.service.ts:35]
- [x] [Review][Patch] Mensagens vazias do BFF impedem a precedência até uma mensagem útil ou fallback [src/app/core/bff/cep-api.service.ts:70]
- [x] [Review][Patch] Elementos de `errors` não são validados antes do narrowing para `NotificationMessagesResponse` [src/app/core/bff/cep-api.service.ts:78]
- [x] [Review][Patch] `data.cep` contendo apenas espaços é aceito como string não vazia [src/app/core/bff/cep-api.service.ts:62]
- [x] [Review][Defer] Remoção da regra `/.agent/` do `.gitignore` não pertence à implementação desta história [.gitignore:46] — deferred, pre-existing

## Dev Notes

- **Paradigma:** Camada de infraestrutura pura. Componentes não devem injetar HttpClient nem importar tipos brutos de resposta HTTP.
- **Configuração de Ambiente:** `environments/environment.ts` e `environment.prod.ts` devem ser criados e mapeados no `tsconfig.json` ou lidos via import relativo (ex: `../../environments/environment`).
- **Arquivos preexistentes a atualizar:**
  - `src/app/app.config.ts` (adicionar `provideHttpClient()`).

### Project Structure Notes

- Todos os novos arquivos devem seguir a semente estrutural ratificada pela arquitetura:
  - `src/app/core/bff/cep-api.service.ts`
  - `src/app/core/bff/bff.types.ts`
  - `src/app/shared/utils/cep.utils.ts`

### References

- [Architecture Spine - Camada de Infraestrutura](file:///Users/leandroandrade/repos/angular-typescript-consulta-cep/consulta-cep/_bmad-output/planning-artifacts/architecture/architecture-consulta-cep-2026-07-12/ARCHITECTURE-SPINE.md#design-paradigma)
- [Addendum Técnico - Contrato do BFF](file:///Users/leandroandrade/repos/angular-typescript-consulta-cep/consulta-cep/_bmad-output/planning-artifacts/prds/prd-consulta-cep-2026-07-12/addendum.md#contrato-observado-do-bff)

## Dev Agent Record

### Agent Model Used

Gemini 3.5 Flash

### Debug Log References

- `npm test -- --watch=false` — 3 arquivos de teste e 14 testes aprovados após os patches da revisão.
- `npx prettier --check ...` — todos os arquivos alterados aprovados.
- `npm run build` — build de produção executado sem erros reportados pelo Angular CLI.

### Implementation Plan

- Criar os testes de normalização e do adaptador HTTP antes dos módulos de produção.
- Centralizar a validação de CEP e a validação do contrato HTTP no adaptador, emitindo `CepApiError` estruturado para falhas.
- Configurar o provider global de HTTP e a substituição do ambiente de produção.

### Completion Notes List

- Implementados os ambientes de desenvolvimento e produção, com `bffBaseUrl`, e o file replacement de produção no Angular CLI.
- Adicionado `provideHttpClient()` à configuração global sem remover os providers existentes.
- Criados `normalizeCep` e `isCepValid` como utilitários puros e testados.
- Implementados os tipos do BFF e `CepApiService`, que normaliza/valida o CEP, valida a resposta de sucesso e emite `CepApiError` estruturado em falhas de validação, contrato, 404, 400 e 500.
- Validações concluídas: `npm test -- --watch=false` (14 aprovados), Prettier e `npm run build`.
- Patches da revisão aplicados: mensagem de falha em HTTP 200 preservada, mensagens vazias tratadas com fallback, itens de `errors` validados e CEP em branco rejeitado; 14 testes aprovados.

### File List

- `angular.json`
- `src/app/app.config.ts`
- `src/environments/environment.ts`
- `src/environments/environment.prod.ts`
- `src/app/shared/utils/cep.utils.ts`
- `src/app/shared/utils/cep.utils.spec.ts`
- `src/app/core/bff/bff.types.ts`
- `src/app/core/bff/cep-api.service.ts`
- `src/app/core/bff/cep-api.service.spec.ts`
- `_bmad-output/implementation-artifacts/1-1-setup-de-configuracao-camada-de-rede-bff-api-client-e-utilitarios-de-cep.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`
- `_bmad-output/implementation-artifacts/deferred-work.md`

## Change Log

- 2026-07-12: Implementada a camada de ambiente, cliente HTTP do BFF e utilitários de CEP; história movida para revisão.
- 2026-07-12: Aplicados quatro patches da revisão; decisões de implantação adiadas e história concluída.
