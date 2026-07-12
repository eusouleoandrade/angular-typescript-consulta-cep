# Story 1.1: Setup de Configuração, Camada de Rede (BFF API Client) e Utilitários de CEP

Status: ready-for-dev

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

- [ ] Configuração de Ambientes e HttpClient (AC: 1, 2)
  - [ ] Criar pasta `src/environments/` e arquivos `environment.ts` e `environment.prod.ts`
  - [ ] Adicionar `provideHttpClient()` aos providers em `src/app/app.config.ts` sem alterar providers existentes
- [ ] Implementação de Utilitários de CEP (AC: 3, 4)
  - [ ] Criar `src/app/shared/utils/cep.utils.ts`
  - [ ] Desenvolver `normalizeCep` (substituindo caracteres não numéricos)
  - [ ] Desenvolver `isCepValid` (confirmando exatamente 8 dígitos numéricos)
  - [ ] Criar testes para `cep.utils.ts` em `src/app/shared/utils/cep.utils.spec.ts`
- [ ] Camada de Tipagem e Adaptador de API (AC: 5)
  - [ ] Criar `src/app/core/bff/bff.types.ts` contendo `GetAddressResponse`, `AddressData`, `NotificationMessagesResponse`
  - [ ] Criar `src/app/core/bff/cep-api.service.ts` injetando `HttpClient`
  - [ ] Implementar normalização de CEP e chamada HTTP GET no serviço, tratando retornos de sucesso e falha
- [ ] Testes Unitários de Rede (AC: 6)
  - [ ] Criar `src/app/core/bff/cep-api.service.spec.ts` usando Vitest e `HttpTestingController`
  - [ ] Cobrir casos de sucesso, CEP não encontrado (404), Bad Request (400) e indisponibilidade/erros de servidor (500)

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

### Completion Notes List

### File List
