---
name: 'Consulta CEP — MVP'
type: architecture-spine
purpose: build-substrate
altitude: feature
paradigm: 'Reactive Layered Architecture'
scope: 'SPA Angular standalone — consulta de CEP via BFF'
status: final
created: '2026-07-12'
updated: '2026-07-12'
binds: [FR-1, FR-2, FR-3, FR-4, FR-5, FR-6, FR-7, FR-8, FR-9, NFR-1, NFR-2, NFR-3, NFR-4, NFR-5, NFR-6, NFR-7, NFR-8]
sources:
  - '_bmad-output/planning-artifacts/prds/prd-consulta-cep-2026-07-12/prd.md'
  - '_bmad-output/planning-artifacts/prds/prd-consulta-cep-2026-07-12/addendum.md'
  - '_bmad-output/planning-artifacts/ux-designs/ux-consulta-cep-2026-07-12/DESIGN.md'
  - '_bmad-output/planning-artifacts/ux-designs/ux-consulta-cep-2026-07-12/EXPERIENCE.md'
  - '_bmad-output/project-context.md'
companions: []
---

# Architecture Spine — Consulta CEP MVP

## Design Paradigm

**Reactive Layered Architecture** com três camadas bem definidas:

| Camada | Papel | Localização |
|--------|-------|-------------|
| Infrastructure | Adaptador HTTP, tipos do contrato BFF, normalização de CEP | `src/app/core/bff/` |
| Application | Estado reativo (`QueryState`), orquestração, cancelamento de requisições | `src/app/core/cep/` |
| Presentation | Componentes Angular standalone, templates, estilos, acessibilidade | `src/app/features/consulta/` |

A camada de infraestrutura é o único ponto de contato com o mundo externo. Aplicação nunca conhece o DOM; Infraestrutura nunca conhece a Aplicação.

```mermaid
graph TD
    P["Presentation<br/>ConsultaComponent + sub-components"]
    A["Application<br/>CepService"]
    I["Infrastructure<br/>CepApiService + BFF types"]
    BFF["BFF<br/>GET /api/v1/address"]

    P -->|"inject + read signals"| A
    P -->|"calls submit / reset"| A
    A -->|"calls query(cep)"| I
    I -->|"HTTP GET"| BFF
    BFF -->|"GetAddressResponse / NotificationMessagesResponse"| I
    I -->|"AddressData | AppError"| A
    A -->|"signal QueryState"| P
```

## Invariants & Rules

### AD-1 — Sentido de dependência entre camadas

- **Binds:** todos os módulos e serviços
- **Prevents:** componente chamando HTTP diretamente; lógica de negócio espalhada
- **Rule:** Presentation importa somente de Application e Angular core; Application importa somente de Infrastructure e RxJS/Angular; Infrastructure nunca importa de Application ou Presentation.

### AD-2 — Estado como união discriminada `QueryState`

- **Binds:** FR-4, FR-5, FR-6, NFR-5
- **Prevents:** ambiguidade null/undefined; resposta inválida do BFF tratada como sucesso
- **Rule:** O estado da consulta é sempre um de: `{ kind: 'idle' }` | `{ kind: 'loading' }` | `{ kind: 'success'; data: AddressData }` | `{ kind: 'error'; errorKind: ErrorKind; message: string }`. `ErrorKind` pertence ao conjunto `{ 'validation' | 'not-found' | 'service-failure' }`. Componentes fazem switch/if exaustivo sobre `kind`; nunca testam `data != null` diretamente.

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> loading : submit(cep valido)
    idle --> error_validation : submit(cep invalido)
    error_validation --> loading : submit(cep valido)
    loading --> success : 200 + succeeded true + data valido
    loading --> error_not_found : 404
    loading --> error_service : 400 ou 500 ou rede ou contrato invalido
    loading --> loading : nova query cancela anterior via switchMap
    success --> idle : reset()
    error_not_found --> loading : submit(novo cep)
    error_service --> loading : submit retry
```

### AD-3 — `switchMap` para cancelamento de requisições

- **Binds:** FR-4, NFR-6
- **Prevents:** resposta obsoleta sobrescrever resultado mais recente
- **Rule:** `CepService` expõe um `Subject<string>` interno (`query$`). O stream de HTTP usa `switchMap` — uma nova emissão cancela o subscribe anterior. Qualquer resposta HTTP chegando após um `reset()` ou nova query é descartada automaticamente.

### AD-4 — Normalização de CEP na fronteira de infraestrutura

- **Binds:** FR-1, FR-2, FR-3, NFR-7
- **Prevents:** CEP mascarado (`00000-000`) atingir o BFF; lógica de normalização duplicada
- **Rule:** `CepApiService.query(rawCep)` remove todos os não-dígitos e valida `length === 8` antes de montar a URL. A função `normalizeCep(raw: string): string` mora em `src/app/shared/utils/cep.utils.ts` e é a única implementação dessa lógica.

### AD-5 — Validação do contrato BFF no adaptador

- **Binds:** FR-5, NFR-5
- **Prevents:** resposta parcial ou malformada do BFF ser surfaceada como sucesso
- **Rule:** `CepApiService` reconhece sucesso somente quando: HTTP status `200` **E** `body.succeeded === true` **E** `body.data` é um objeto com a propriedade `cep` presente (string não vazia). Qualquer desvio é mapeado para `ErrorKind.serviceFailure`, nunca para sucesso parcial.

### AD-6 — Bindings de acessibilidade via template Angular

- **Binds:** NFR-1, FR-4, FR-6
- **Prevents:** atributos ARIA definidos via `nativeElement` escapando do ciclo de detecção de mudanças
- **Rule:** `aria-live`, `aria-describedby`, `aria-expanded`, `aria-busy` e `aria-disabled` são exclusivamente definidos por bindings no template (`[attr.aria-*]`). Acesso a `nativeElement` é permitido apenas para gerenciar foco (`.focus()`).

### AD-7 — `CepService` como único dono do estado

- **Binds:** FR-4, FR-5, FR-6, FR-7, FR-8
- **Prevents:** estado duplicado entre componentes pai/filho; dessincronização
- **Rule:** `CepService` é `providedIn: 'root'` e expõe: `readonly queryState = signal<QueryState>(...)`, `submit(cep: string): void` e `reset(): void`. Nenhum componente possui estado de consulta próprio.

### AD-8 — `provideHttpClient()` em `ApplicationConfig`

- **Binds:** toda a camada de infraestrutura
- **Prevents:** múltiplos módulos HTTP; conflito de interceptors futuros
- **Rule:** `provideHttpClient()` é declarado uma única vez em `app.config.ts`. `CepApiService` injeta `HttpClient` via `inject(HttpClient)`.

## Consistency Conventions

| Concern | Convention |
|---------|------------|
| **Nomenclatura de arquivos** | kebab-case; PascalCase para classes; camelCase para membros |
| **Tipos BFF** | `GetAddressResponse`, `AddressData`, `NotificationMessagesResponse` — mirror do contrato; nunca renomear campos |
| **Tipos de estado** | `QueryState`, `ErrorKind` — namespace da Application, não da Infrastructure |
| **Signals** | `readonly` nas interfaces públicas; só o serviço proprietário cria `WritableSignal` |
| **RxJS** | Subscriptions usam `takeUntilDestroyed()` ou `async` pipe; sem `ngOnDestroy` manual para unsubscribe |
| **Erros** | Prioridade: `errors[0].message` → `message` → fallback local por `ErrorKind` |
| **Testes** | Mock na camada de rede (`HttpTestingController`); testar transições de `QueryState`, não DOM |
| **SCSS** | Tokens de `DESIGN.md` mapeados para variáveis CSS em `src/styles.scss`; nunca hardcodar hex em componentes |
| **Formatação** | Prettier: largura 100, aspas simples, parser Angular para templates |

## Stack

| Nome | Versão |
|------|--------|
| Node.js | 24.18.0 |
| Angular | 22.0.6 |
| TypeScript | 6.0.3 (target ES2022) |
| RxJS | 7.8.2 |
| Vitest | 4.1.10 |
| Prettier | 3.9.5 |
| SCSS | bundled com Angular 22 |

## Structural Seed

```text
src/
  app/
    core/
      bff/
        cep-api.service.ts       # Infrastructure: HttpClient wrapper, normalização, validação de contrato; lê environment.bffBaseUrl
        bff.types.ts             # GetAddressResponse, AddressData, NotificationMessagesResponse
      cep/
        cep.service.ts           # Application: QueryState signal, submit(), reset(), switchMap stream
        cep.model.ts             # QueryState, ErrorKind — tipos da camada de aplicação
    features/
      consulta/
        consulta.component.ts    # Presentation root — orquestra sub-componentes
        consulta.component.html
        consulta.component.scss
        components/
          cep-form/              # Campo CEP + Primary Action
          status-panel/          # Loading, erros inline
          address-card/          # Resultado + Copy + New Query + Details Disclosure
    shared/
      utils/
        cep.utils.ts             # normalizeCep(), isCepValid() — funções puras, testáveis
  environments/
    environment.ts               # { bffBaseUrl: 'http://localhost:8080' }
    environment.prod.ts          # { bffBaseUrl: '<prod-url>' } — a preencher
  styles.scss                    # Tokens CSS globais (mapeados de DESIGN.md)
  index.html
  main.ts
```

```mermaid
graph LR
    subgraph "Presentation"
        CC["ConsultaComponent"]
        CF["CepFormComponent"]
        SP["StatusPanelComponent"]
        AC["AddressCardComponent"]
    end

    subgraph "Application"
        CS["CepService<br/>signal QueryState<br/>submit / reset"]
    end

    subgraph "Infrastructure"
        CA["CepApiService<br/>query cep Observable"]
        BT["bff.types.ts"]
    end

    subgraph "Shared"
        CU["cep.utils.ts<br/>normalizeCep / isCepValid"]
    end

    CC --> CF
    CC --> SP
    CC --> AC
    CC -->|inject| CS
    CF -->|inject| CS
    SP -->|read signal| CS
    AC -->|read signal + reset| CS
    CS -->|inject| CA
    CA -->|import types| BT
    CA -->|import| CU
```

## Capability → Architecture Map

| Capacidade / FR-NFR | Mora em | Governado por |
|---------------------|---------|---------------|
| FR-1 Campo com máscara | `CepFormComponent` + `cep.utils.ts` | AD-4, Conventions |
| FR-2 Validação pré-consulta | `CepService.submit()` + `isCepValid()` | AD-2, AD-4 |
| FR-3 Gatilho explícito (botão/Enter) | `CepFormComponent` template | AD-6, Conventions |
| FR-4 Estado de carregamento | `QueryState.loading` → `StatusPanelComponent` | AD-2, AD-3, AD-6 |
| FR-5 Apresentar endereço | `QueryState.success` → `AddressCardComponent` | AD-2, AD-5 |
| FR-6 Erros distintos | `QueryState.error(kind)` → `StatusPanelComponent` | AD-2, AD-5, Conventions |
| FR-7 Copiar endereço | `AddressCardComponent` (Clipboard API) | AD-6 (feedback via aria-live) |
| FR-8 Nova consulta | `CepService.reset()` + `nativeElement.focus()` | AD-7, AD-6 |
| FR-9 Responsivo + tema | SCSS + media queries + prefers-color-scheme | Conventions (tokens SCSS) |
| NFR-1 Acessibilidade WCAG 2.2 AA | Todos os templates | AD-6 |
| NFR-4 Feedback em ≤ 100ms | `CepService.submit()` seta `loading` sincronamente | AD-2, AD-7 |
| NFR-5 Contrato inválido != sucesso | `CepApiService` | AD-5 |
| NFR-6 Sem resposta obsoleta | `CepService` com `switchMap` | AD-3 |
| NFR-7 Normalização + sem injeção | `CepApiService` + `cep.utils.ts` | AD-4 |

## Deferred

| Decisão | Razão para adiar |
|---------|-----------------|
| Estratégia de routing (hash vs. path) | Surface única; sem navegação no MVP |
| Interceptor HTTP (logging, retry) | Sem requisito no MVP |
| `environment.ts` / `environment.prod.ts` | `src/environments/` — `bffBaseUrl` lido diretamente por `CepApiService` | AD-8, Infrastructure |
| `withFetch()` no HttpClient | SSR não é requisito do MVP |
| i18n / l10n | Não é requisito |
| Telemetria e error tracking | Não é requisito do MVP |
| Lazy-loading da feature consulta | Single feature; overhead desnecessário agora |
| Estratégia de branches e commits | Sem convenção confirmada no projeto |
