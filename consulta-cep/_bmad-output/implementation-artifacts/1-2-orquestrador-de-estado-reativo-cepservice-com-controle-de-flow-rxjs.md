---
baseline_commit: 338e1d1a5c64b1a7e6a00268a70eedb8f002e9df
---

# Story 1.2: Orquestrador de Estado Reativo (CepService) com Controle de Fluxo RxJS

Status: done

## Story

As a desenvolvedor do frontend,
I want centralizar a lógica de negócios e as transições de estado da consulta em um serviço singleton usando Angular Signals e streams RxJS,
so that todos os componentes consumam um estado único e consistente em tempo real, sem condições de corrida.

## Acceptance Criteria

1. **Given** o serviço `CepService` injetado como singleton (`providedIn: 'root'`)
   **When** ele é inicializado
   **Then** o signal público `queryState` deve conter `{ kind: 'idle' }`.

2. **Given** a execução de `submit(cep)`
   **When** a validação local do CEP falha
   **Then** `queryState` deve mudar sincronamente para `{ kind: 'error', errorKind: 'validation', message: 'Digite um CEP com 8 números.' }`
   **And** `CepApiService.query()` não deve ser chamado.

3. **Given** a execução de `submit(cep)`
   **When** o CEP é válido
   **Then** `queryState` deve mudar imediatamente (e, portanto, em até 100 ms) para `{ kind: 'loading' }`
   **And** um novo envio do mesmo CEP normalizado enquanto ele estiver em voo deve ser ignorado, produzindo somente uma chamada ao BFF.

4. **Given** uma consulta em andamento
   **When** `submit()` recebe um CEP válido, normalizado e diferente do CEP em voo
   **Then** o novo comando deve ser aceito
   **And** `switchMap` deve cancelar a inscrição da consulta anterior
   **And** somente a consulta mais recente pode atualizar `queryState`.

5. **Given** uma resposta bem-sucedida de `CepApiService`
   **When** o Observable emite `AddressData`
   **Then** `queryState` deve mudar para `{ kind: 'success', data }`.

6. **Given** uma falha emitida por `CepApiService`
   **When** o erro é um `CepApiError`
   **Then** `queryState` deve mudar para `{ kind: 'error', errorKind: error.kind, message: error.message }`
   **And** deve preservar `CepApiError.kind` nos três casos, inclusive `validation`: `404` como `not-found`; `400`, `500`, rede e contrato inválido como `service-failure`
   **And** para `400/404`, a mensagem deve seguir `errors[0].message` não vazia → `message` não vazia → fallback local
   **And** para `500`, rede e contrato inválido, deve usar o fallback local correspondente em vez de propagar texto remoto não confiável
   **And** um erro desconhecido deve resultar em `service-failure` com fallback local seguro, sem expor detalhes técnicos.

7. **Given** qualquer estado do `CepService`, inclusive uma consulta em andamento
   **When** `reset()` é executado
   **Then** `queryState` deve retornar para `{ kind: 'idle' }`
   **And** a inscrição HTTP em voo deve ser cancelada
   **And** nenhuma emissão tardia da consulta cancelada pode sobrescrever o estado `idle`.

8. **Given** que uma consulta terminou ou foi reiniciada
   **When** o mesmo CEP é submetido novamente
   **Then** uma nova consulta deve ser executada normalmente; a deduplicação não pode bloquear retries futuros.

## Tasks / Subtasks

- [x] Criar os tipos da camada Application em `src/app/core/cep/cep.model.ts` (AC: 1, 5, 6)
  - [x] Exportar `ErrorKind = 'validation' | 'not-found' | 'service-failure'`.
  - [x] Exportar a união discriminada `QueryState`: `idle | loading | success(data) | error(errorKind, message)`.
  - [x] Importar `AddressData` como tipo da Infrastructure; não duplicar seu contrato.
- [x] Implementar `CepService` em `src/app/core/cep/cep.service.ts` (AC: 1–8)
  - [x] Declarar `@Injectable({ providedIn: 'root' })` e injetar somente `CepApiService` para acesso à rede.
  - [x] Manter o `WritableSignal` privado e expor `queryState` por `asReadonly()`.
  - [x] Implementar `submit(cep)` com normalização/validação pelos utilitários existentes e transições síncronas de validação/loading.
  - [x] Ignorar apenas o mesmo CEP normalizado enquanto estiver em voo; aceitar CEP diferente e encaminhá-lo ao pipeline.
  - [x] Implementar um stream privado de comandos ou mecanismo equivalente cujo `switchMap` trate consulta e cancelamento por `reset()` sem encerrar o pipeline.
  - [x] Converter sucesso e erro em `QueryState`, mantendo o stream externo vivo após falhas para permitir retry.
  - [x] Vincular a assinatura de longa duração ao contexto de destruição com `takeUntilDestroyed()`; não implementar `ngOnDestroy` manual.
  - [x] Evitar corrida na limpeza do CEP em voo: a finalização de uma consulta cancelada não pode limpar o marcador da consulta mais recente.
- [x] Alinhar a fronteira de erros em `src/app/core/bff/cep-api.service.ts` (AC: 6)
  - [x] Manter mensagens remotas não vazias somente para respostas acionáveis `400/404`.
  - [x] Usar os fallbacks UX exatos: `Não encontramos um endereço para este CEP. Confira os números e tente novamente.` para `404`, e `Não foi possível consultar agora. Tente novamente.` para `400` sem mensagem útil, `500`, rede e contrato inválido.
  - [x] Não tentar inferir “segurança” por conteúdo textual; a política determinística é baseada no status/contexto e nunca renderiza conteúdo remoto como HTML.
  - [x] Atualizar `src/app/core/bff/cep-api.service.spec.ts` para cobrir os fallbacks exatos e provar que mensagens remotas de `500` e contrato inválido não são propagadas.
- [x] Criar `src/app/core/cep/cep.service.spec.ts` com Vitest e Angular TestBed (AC: 1–8)
  - [x] Mockar `CepApiService` com Observables/Subjects controláveis; não usar `HttpTestingController` nesta camada.
  - [x] Cobrir estado inicial e API pública somente leitura; verificar o singleton resolvendo o serviço duas vezes no mesmo `TestBed` e comparando a identidade.
  - [x] Cobrir CEP vazio/incompleto: erro síncrono, texto exato e zero chamada ao adaptador.
  - [x] Cobrir `loading` síncrono antes de qualquer resposta.
  - [x] Cobrir sucesso com `AddressData` e os três tipos de `CepApiError`, além de erro desconhecido.
  - [x] Cobrir deduplicação de formatos equivalentes do mesmo CEP durante loading.
  - [x] Cobrir CEP diferente: unsubscribe da fonte anterior e imunidade a resposta obsoleta.
  - [x] Cobrir `reset()` durante loading e após success/error, inclusive emissão tardia descartada.
  - [x] Cobrir nova tentativa do mesmo CEP após conclusão, erro e reset.
- [x] Validar a entrega (AC: 1–8)
  - [x] Executar Prettier nos três arquivos da história.
  - [x] Executar os testes relevantes e a suíte completa com `npm test -- --watch=false`.
  - [x] Executar `npm run build`; não alegar lint, pois o projeto não possui ESLint configurado.

### Review Findings

- [x] [Review][Patch] Validar em runtime todos os dez campos de `AddressData`, o formato do CEP retornado e sua correspondência com o CEP solicitado — decisão do usuário: validação estrita [src/app/core/bff/cep-api.service.ts:58]
- [x] [Review][Patch] Manter `activeCep` até a inscrição realmente terminar; hoje ele é limpo no primeiro `next`, abrindo uma janela para consulta duplicada antes de `complete` [src/app/core/cep/cep.service.ts:34]
- [x] [Review][Patch] Exigir `succeeded === false` antes de confiar em mensagens remotas de envelopes HTTP 400/404 [src/app/core/bff/cep-api.service.ts:86]
- [x] [Review][Patch] Validar somente o primeiro erro usado pela precedência, sem descartar `errors[0].message` válido por causa de itens posteriores malformados [src/app/core/bff/cep-api.service.ts:86]
- [x] [Review][Patch] Fortalecer o teste de reset após erro verificando a transição para `error` antes de chamar `reset()` [src/app/core/cep/cep.service.spec.ts:142]

## Dev Notes

### Contrato de implementação

- A camada é Application: pode importar Angular, RxJS e Infrastructure; não conhece DOM, componentes ou `HttpClient`.
- `CepService` é o único dono mutável do estado. Componentes das Stories 1.3–1.5 apenas leem `queryState` e chamam `submit()`/`reset()`.
- Modelo obrigatório:

  ```ts
  export type ErrorKind = 'validation' | 'not-found' | 'service-failure';

  export type QueryState =
    | { kind: 'idle' }
    | { kind: 'loading' }
    | { kind: 'success'; data: AddressData }
    | { kind: 'error'; errorKind: ErrorKind; message: string };
  ```

- Use `normalizeCep()` e `isCepValid()` existentes. Não replique regex ou regras de oito dígitos.
- A validação local pertence a `submit()` para cumprir a mensagem exata e impedir qualquer chamada ao adaptador. A validação redundante em `CepApiService` continua como proteção da fronteira.
- `CepApiService` já valida o envelope BFF e escolhe mensagens, mas seus fallbacks e sua política para erros de servidor precisam do ajuste estreito listado nesta história. Depois desse ajuste, o orquestrador deve preservar `CepApiError.kind/message`, sem interpretar HTTP/envelopes novamente.
- Para erro não reconhecido, use o fallback aprovado `Não foi possível consultar agora. Tente novamente.` com `service-failure`.

### Controle de fluxo e cancelamento

- A aparente tensão entre “ignorar cliques duplos” e “cancelar consulta anterior” é resolvida pelo CEP normalizado:
  - mesmo CEP em voo: ignore;
  - CEP diferente em voo: aceite, mantenha `loading` e deixe `switchMap` cancelar o anterior.
- Não use `distinctUntilChanged()` global: ele impediria consultar o mesmo CEP novamente depois de sucesso, erro ou reset.
- Defina `loading` sincronamente em `submit()` antes de despachar o comando. Não introduza debounce.
- Apenas executar `queryState.set({ kind: 'idle' })` em `reset()` é incorreto. O reset deve alcançar o caminho de cancelamento do Observable interno (por exemplo, comando discriminado `query | reset` processado pelo mesmo `switchMap`, com `EMPTY` para reset).
- Posicione `catchError` dentro do Observable interno do `switchMap`; caso contrário, a primeira falha encerrará o pipeline e impedirá consultas posteriores.
- Cuidado com `finalize`: ao trocar A por B, a finalização cancelada de A não pode apagar o marcador de B. Limpe o CEP ativo apenas se ele ainda corresponder à operação que terminou, ou derive o controle por comandos/identidade de operação.

### Estado atual e preservações

- `src/app/core/bff/cep-api.service.ts` já fornece `query(rawCep): Observable<AddressData>` e `CepApiError`. Preserve sua validação de contrato e seu mapeamento de tipos; altere somente os fallbacks e a política de propagação remota definidos nesta história.
- `src/app/core/bff/bff.types.ts` já define `AddressData`; reutilize-o.
- `src/app/shared/utils/cep.utils.ts` já define normalização e validação; reutilize-o.
- `src/app/app.config.ts` já contém a única chamada a `provideHttpClient()`. `providedIn: 'root'` elimina qualquer novo provider manual.
- Não toque no placeholder `app.ts/app.html`, em ambientes, dependências, `angular.json`, `.gitignore` ou itens de `deferred-work.md` nesta história.
- Preserve todas as mudanças locais da Story 1.1, que ainda estão no worktree e não possuem commit próprio.

### Limite conhecido entre arquitetura e UX

- `EXPERIENCE.md` pede que um resultado válido anterior permaneça visível se uma tentativa posterior falhar. A união `QueryState` ratificada por AD-2 não carrega `previousData` em `loading/error`, portanto esse comportamento não pode ser representado pelo contrato desta história sem decisão arquitetural adicional.
- Nesta Story 1.2, implemente exatamente a união ratificada e não acrescente `lastSuccessfulData`, `previousData` ou outro signal público por conta própria. Antes das Stories 1.4/1.5, essa divergência deve ser resolvida por atualização explícita de arquitetura/UX; ela não altera os ACs atuais da 1.2.

### Library / Framework Requirements

- Preserve as versões atualmente resolvidas no `package-lock.json`: Angular 22.0.6, RxJS 7.8.2, TypeScript 6.0.3 e Vitest 4.1.10. Nenhuma dependência ou upgrade é necessário; as constraints permanecem as declaradas no `package.json`.
- Use Signals nativos (`signal`, `asReadonly`) e `takeUntilDestroyed()` de `@angular/core/rxjs-interop`.
- Use `Subject`, `switchMap`, `catchError`, `EMPTY`/`of` e operadores RxJS 7.8 conforme o desenho escolhido; não misture Promises ao pipeline.
- Referências técnicas atuais: [Angular Signals](https://angular.dev/guide/signals), [takeUntilDestroyed](https://angular.dev/api/core/rxjs-interop/takeUntilDestroyed), [RxJS switchMap](https://rxjs.dev/api/operators/switchMap).

### Testing Requirements

- Os testes desta história verificam a camada Application e devem observar estado, chamadas e cancelamento, não detalhes privados do Subject.
- Configure `CepService` e um mock tipado de `CepApiService` em `TestBed`; use Subjects controláveis para provar unsubscribe e descarte de emissões antigas.
- Faça asserções imediatamente após `submit()` para provar validação/loading síncronos, antes de emitir `next/error` no mock.
- Use CEPs formatados equivalentes (`12345-678` e `12345678`) no teste de deduplicação.
- Preserve os testes HTTP da Story 1.1 e acrescente somente os cenários necessários para os fallbacks UX e para a política de não propagar mensagens remotas de falhas não acionáveis.

### Project Structure Notes

```text
src/app/core/cep/
  cep.model.ts          # NEW — QueryState e ErrorKind
  cep.service.ts        # NEW — signal, submit/reset e pipeline RxJS
  cep.service.spec.ts   # NEW — transições, concorrência e cancelamento
src/app/core/bff/
  cep-api.service.ts       # UPDATE — fallbacks UX e política de mensagem remota
  cep-api.service.spec.ts  # UPDATE — regressões da política de erro
```

Fora os dois arquivos do adaptador explicitamente listados, nenhum arquivo existente precisa ser atualizado.

### Previous Story Intelligence

- A Story 1.1 está `done`; registrou 14 testes aprovados, Prettier e build de produção aprovados após revisão.
- A revisão da 1.1 corrigiu mensagens vazias, elementos `errors` malformados, CEP de resposta em branco e preservação da mensagem em HTTP 200 com `succeeded: false`. Não regredir nem duplicar esses tratamentos.
- Os itens adiados — URL de produção ainda local e regra `/.agent/` removida do `.gitignore` — não bloqueiam nem pertencem à Story 1.2.

### Git Intelligence

- O repositório possui somente dois commits (`338e1d1` e `9108fb9`); a implementação/revisão da Story 1.1 está no worktree, não em commit separado.
- Use o código atual como fonte de verdade. Não reverta, limpe ou sobrescreva alterações locais não relacionadas.

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story-12-Orquestrador-de-Estado-Reativo-CepService-com-Controle-de-Fluxo-RxJS]
- [Source: _bmad-output/planning-artifacts/epics.md#Additional-Requirements]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-consulta-cep-2026-07-12/ARCHITECTURE-SPINE.md#AD-2--Estado-como-união-discriminada-QueryState]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-consulta-cep-2026-07-12/ARCHITECTURE-SPINE.md#AD-3--switchMap-para-cancelamento-de-requisições]
- [Source: _bmad-output/planning-artifacts/architecture/architecture-consulta-cep-2026-07-12/ARCHITECTURE-SPINE.md#AD-7--CepService-como-único-dono-do-estado]
- [Source: _bmad-output/planning-artifacts/prds/prd-consulta-cep-2026-07-12/prd.md#42-Consulta-e-estados-da-experiência]
- [Source: _bmad-output/planning-artifacts/prds/prd-consulta-cep-2026-07-12/prd.md#52-Desempenho-e-confiabilidade]
- [Source: _bmad-output/planning-artifacts/prds/prd-consulta-cep-2026-07-12/addendum.md#Contrato-observado-do-BFF]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-consulta-cep-2026-07-12/EXPERIENCE.md#Voice-and-Tone]
- [Source: _bmad-output/planning-artifacts/ux-designs/ux-consulta-cep-2026-07-12/EXPERIENCE.md#State-Patterns]
- [Source: _bmad-output/project-context.md#Regras-Críticas-de-Implementação]
- [Source: _bmad-output/implementation-artifacts/1-1-setup-de-configuracao-camada-de-rede-bff-api-client-e-utilitarios-de-cep.md#Review-Findings]

## Dev Agent Record

### Agent Model Used

GPT-5 Codex

### Debug Log References

- RED: `npm test -- --watch=false --include src/app/core/cep/cep.service.spec.ts` falhou porque `cep.model.ts` e `cep.service.ts` ainda não existiam.
- GREEN: suíte de `CepService` aprovada com 13 testes.
- RED: suíte de `CepApiService` expôs cinco divergências de fallback/política de mensagem.
- GREEN: suíte de `CepApiService` aprovada com 13 testes após o ajuste.
- Regressão: `npm test -- --watch=false` — 4 arquivos e 30 testes aprovados.
- Qualidade: Prettier aprovado nos cinco arquivos de código/teste; `npm run build` concluído com código 0.

### Implementation Plan

- Modelar `QueryState` como união discriminada e proteger sua mutação com um signal privado.
- Orquestrar comandos `query/reset` no mesmo `switchMap`, usando identidade de operação para impedir corridas entre finalizações.
- Manter o adaptador como dono da política HTTP e restringir mensagens remotas aos contextos acionáveis `400/404`.
- Testar a Application com Subjects controláveis e preservar os testes HTTP na Infrastructure.

### Completion Notes List

- Implementados `QueryState`, `ErrorKind` e o singleton `CepService` com estado readonly.
- Implementados loading/validação síncronos, deduplicação do CEP em voo, cancelamento de consulta anterior e reset seguro.
- Ajustada a política de erros do adaptador para os fallbacks UX e para não propagar mensagens remotas de servidor/contrato inválido.
- Adicionados 16 testes ao projeto; suíte completa com 30 testes e build de produção aprovados.
- Revisão adversarial concluída: cinco patches aplicados; suíte ampliada para 35 testes e build aprovado.

### File List

- `src/app/core/cep/cep.model.ts` (novo)
- `src/app/core/cep/cep.service.ts` (novo)
- `src/app/core/cep/cep.service.spec.ts` (novo)
- `src/app/core/bff/cep-api.service.ts` (modificado)
- `src/app/core/bff/cep-api.service.spec.ts` (modificado)
- `_bmad-output/implementation-artifacts/1-2-orquestrador-de-estado-reativo-cepservice-com-controle-de-flow-rxjs.md` (modificado)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` (modificado)

## Change Log

- 2026-07-12: Story 1.2 criada com contexto completo de implementação e status `ready-for-dev`.
- 2026-07-12: Implementado o orquestrador reativo, alinhada a política de erros e movida a story para `review`.
- 2026-07-12: Aplicados cinco patches da revisão adversarial; story concluída.
