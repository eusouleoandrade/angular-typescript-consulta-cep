---
baseline_commit: 338e1d1a5c64b1a7e6a00268a70eedb8f002e9df
---

# Story 1.3: Form de Busca de CEP, Máscara e Validação de Entrada

Status: done

## Story

As a Leo (usuário da ferramenta),
I want um formulário de busca com campo de CEP com máscara visual e validação clara,
so that eu possa digitar ou colar o CEP com facilidade e saber se cometi algum erro de entrada antes
de iniciar a requisição.

## Acceptance Criteria

1. Given o componente standalone `CepFormComponent` renderizado em tela,
   when a interface é exibida,
   then deve apresentar um campo de CEP com label persistente "CEP" associada semanticamente ao input,
   e a máscara visual `00000-000` deve aparecer durante a digitação ou após colar 8 dígitos.

2. Given a digitação no campo de CEP,
   when caracteres não numéricos são informados,
   then eles devem ser descartados, preservando apenas dígitos na entrada útil
   e sem iniciar consulta automaticamente ao completar oito dígitos.

3. Given a ação de submeter a consulta,
   when o usuário clica no botão "Consultar CEP" ou pressiona Enter dentro do campo,
   then deve chamar `submit()` do `CepService` com o valor do CEP capturado pelo componente.

4. Given uma falha de validação local devolvida pelo fluxo de consulta,
   when o estado de erro de validação estiver ativo,
   then a mensagem deve ficar vinculada ao campo via `aria-describedby`,
   e o foco deve retornar ao input para correção imediata.

5. Given um erro de consulta ou de validação local,
   when exibido em tela,
   then o CEP anteriormente digitado deve permanecer no campo para permitir correção manual rápida,
   sem ser apagado automaticamente.

6. Given o shell da aplicação renderizado com a feature de consulta,
   when a rota raiz for aberta,
   then o formulário deve ser visível na surface principal da aplicação,
   sem depender do placeholder padrão do Angular.

## Tasks / Subtasks

- [x] Criar o componente standalone `CepFormComponent` em `src/app/features/consulta/components/cep-form/`
  - [x] Declarar dependências standalone necessárias no `imports` do componente.
  - [x] Renderizar label persistente "CEP", input, texto de ajuda e região de erro/feedback.
  - [x] Usar bindings de template para `aria-describedby` e demais atributos acessíveis do campo.
  - [x] Garantir `inputmode="numeric"` e `autocomplete="postal-code"` para melhor experiência em mobile.

- [x] Implementar a máscara visual e a sanitização de entrada
  - [x] Remover caracteres não numéricos no evento de input/paste.
  - [x] Exibir o CEP no formato `00000-000` sem alterar o contrato entregue ao `CepService`.
  - [x] Preservar o valor digitado no estado local do componente até que uma ação explícita o limpe.
  - [x] Não disparar consulta automática ao completar o oitavo dígito.

- [x] Integrar o formulário com o `CepService`
  - [x] Injetar `CepService` e chamar `submit()` no clique do botão e na tecla Enter.
  - [x] Observar `queryState` apenas para mostrar validação e restaurar foco quando necessário.
  - [x] Evitar duplicação de regra de negócio: a validação de CEP continua centralizada na Application.
  - [x] Usar `.focus()` somente para devolver o cursor ao campo em caso de erro.

- [x] Criar o shell mínimo da surface de consulta
  - [x] Criar `ConsultaComponent` como container de apresentação da jornada.
  - [x] Atualizar a rota raiz para apontar para a surface de consulta.
  - [x] Substituir o placeholder atual do `app.html` por um ponto de entrada real da aplicação.
  - [x] Manter o shell simples para permitir que as stories 1.4 a 1.6 adicionem status, resultado e layout.

- [x] Adicionar testes e validar a entrega
  - [x] Cobrir máscara, paste, sanitização e preservação do valor com Vitest + TestBed.
  - [x] Cobrir submit por botão e por Enter.
  - [x] Cobrir vínculo do erro via `aria-describedby` e retorno de foco ao input.
  - [x] Cobrir a integração mínima do shell/route para garantir que a form apareça na rota raiz.
  - [x] Executar Prettier nos arquivos alterados, `npm test -- --watch=false` e `npm run build`.

### Review Findings

- [x] [Review][Patch] [High] Reexecutar o retorno de foco em submissões inválidas consecutivas com a mesma mensagem [src/app/features/consulta/components/cep-form/cep-form.component.ts:23]
- [x] [Review][Patch] [Medium] Preservar valor, seleção e posição do cursor durante colagens parciais, sem apagar a entrada quando `clipboardData` estiver indisponível [src/app/features/consulta/components/cep-form/cep-form.component.ts:49]
- [x] [Review][Patch] [Medium] Restaurar a posição lógica do cursor após sanitizar e aplicar a máscara durante edições no meio do CEP [src/app/features/consulta/components/cep-form/cep-form.component.ts:43]

## Dev Notes

### Contexto funcional

- A Story 1.2 já consolidou `CepService` como singleton e fonte de verdade para `submit()`, `reset()` e `queryState`.
- A validação de CEP e a mensagem exata de erro síncrona já vivem no serviço; o formulário não deve reimplementar essa regra.
- A interface precisa preservar o CEP digitado durante erros para permitir correção rápida.
- A story não inclui ainda status panel, address card, cópia do endereço, detalhes técnicos ou o layout premium completo.

### Regras de implementação

- A camada Presentation não pode chamar o BFF nem conhecer `HttpClient`.
- Preferir um componente standalone com estado local mínimo e leitura reativa do `queryState`.
- Usar `ViewChild` e `.focus()` apenas para devolver o foco ao input quando houver erro de validação.
- Não disparar consulta ao completar oito dígitos; a submissão deve continuar explícita.
- Não esconder a label atrás de placeholder e não depender de cor como único sinal de erro.
- Manter o shell pronto para as stories seguintes sem introduzir lógica de resultado prematura.

### UX e acessibilidade

- A label visível deve ser "CEP".
- A máscara visual é `00000-000`, mas o usuário ainda precisa conseguir digitar e colar com fluidez.
- O campo precisa ser utilizável por teclado e toque, com foco claro e área de interação confortável.
- O erro deve ser associado ao campo via `aria-describedby` para leitores de tela.
- O valor digitado deve permanecer disponível após falha para facilitar correção manual.

### Estrutura esperada de arquivos

```text
src/app/features/consulta/
  consulta.component.ts          # NEW - shell mínimo da surface de consulta
  consulta.component.html        # NEW - host da jornada
  consulta.component.scss        # NEW - estilos básicos do shell
  components/
    cep-form/
      cep-form.component.ts      # NEW - formulário standalone de CEP
      cep-form.component.html    # NEW - template do campo, máscara e ações
      cep-form.component.scss     # NEW - estilos do formulário
      cep-form.component.spec.ts  # NEW - testes do formulário
src/app/app.routes.ts            # UPDATE - rota raiz para a surface de consulta
src/app/app.html                 # UPDATE - remover placeholder e expor a surface real
```

### Testing Requirements

- Usar Vitest e Angular TestBed.
- Componentes standalone devem ser configurados em `imports` no `TestBed`, não em `declarations`.
- Testes devem observar comportamento, estado e acessibilidade, não detalhes internos desnecessários.
- Quando houver atualização de estado assíncrono na UI, aguardar `fixture.whenStable()` antes de validar o DOM.
- Não introduzir `HttpTestingController` nesta story; a fronteira de rede já foi coberta na Story 1.1.

### Previous Story Intelligence

- O `CepService` da Story 1.2 já valida CEP inválido de forma síncrona e cancela consultas obsoletas.
- O formulário deve confiar no serviço para a política de consulta e limitar-se a coletar, formatar visualmente e encaminhar a entrada.
- Não duplicar normalização nem mensagens de domínio no componente de apresentação.

### Arquitetura e referências

- AD-2: `QueryState` é uma união discriminada e a UI deve reagir a `idle | loading | success | error`.
- AD-4: normalização do CEP pertence à fronteira de infraestrutura; a apresentação não deve criar uma segunda regra de normalização.
- AD-6: atributos ARIA devem ser definidos por bindings no template Angular.
- AD-7: `CepService` é o único dono do estado de consulta.
- FR-1, FR-2 e FR-3 do epic 1 cobrem o comportamento desta story.

### Referências

- `_bmad-output/planning-artifacts/epics.md`
- `_bmad-output/planning-artifacts/prds/prd-consulta-cep-2026-07-12/prd.md`
- `_bmad-output/planning-artifacts/prds/prd-consulta-cep-2026-07-12/addendum.md`
- `_bmad-output/planning-artifacts/ux-designs/ux-consulta-cep-2026-07-12/EXPERIENCE.md`
- `_bmad-output/planning-artifacts/ux-designs/ux-consulta-cep-2026-07-12/DESIGN.md`
- `_bmad-output/planning-artifacts/architecture/architecture-consulta-cep-2026-07-12/ARCHITECTURE-SPINE.md`
- `_bmad-output/project-context.md`
- `_bmad-output/implementation-artifacts/1-2-orquestrador-de-estado-reativo-cepservice-com-controle-de-flow-rxjs.md`

## Dev Agent Record

### Agent Model Used

GPT-5 Codex

### Debug Log References

- Story criada a partir do epic 1 e do contexto consolidado do projeto.
- Baseline capturado em `338e1d1a5c64b1a7e6a00268a70eedb8f002e9df`.
- Story 1.2 usada como inteligência de continuidade para evitar duplicação de regras de CEP.
- RED: `npm test -- --watch=false` expôs uma incompatibilidade de tipagem no handler de Enter do formulário.
- GREEN: `npm test -- --watch=false` passou com 42 testes após a implementação e `npm run build` concluiu com sucesso.
- Revisão adversarial corrigiu foco em erros consecutivos e preservação de conteúdo/cursor durante edição e colagem; validação final passou com 46 testes e build de produção.
- Prettier executado nos arquivos de código alterados da story 1.3.

### Completion Notes

- Implementados `ConsultaComponent` e `CepFormComponent` como componentes standalone da surface de consulta.
- O campo de CEP agora sanitiza entrada/paste, exibe a máscara visual `00000-000`, submete por botão ou Enter e preserva o valor digitado após erro.
- A validação de CEP permanece centralizada no `CepService`; o formulário apenas observa `queryState` para refletir erro de validação e devolver foco ao input.
- A rota raiz passou a renderizar a surface de consulta real no lugar do placeholder do Angular.
- Validação final concluída com 42 testes aprovados e build de produção aprovado.

## File List

- `_bmad-output/implementation-artifacts/1-3-form-de-busca-de-cep-mascara-e-validacao-de-entrada.md` (novo)
- `src/app/app.ts` (modificado)
- `src/app/app.html` (modificado)
- `src/app/app.routes.ts` (modificado)
- `src/app/app.spec.ts` (modificado)
- `src/app/features/consulta/consulta.component.ts` (novo)
- `src/app/features/consulta/consulta.component.html` (novo)
- `src/app/features/consulta/consulta.component.scss` (novo)
- `src/app/features/consulta/consulta.component.spec.ts` (novo)
- `src/app/features/consulta/components/cep-form/cep-form.component.ts` (novo)
- `src/app/features/consulta/components/cep-form/cep-form.component.html` (novo)
- `src/app/features/consulta/components/cep-form/cep-form.component.scss` (novo)
- `src/app/features/consulta/components/cep-form/cep-form.component.spec.ts` (novo)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` (modificado)

## Change Log

- 2026-07-12: Story 1.3 criada com contexto completo e status `ready-for-dev`.
- 2026-07-12: Implementação concluída com formulário mascarado, shell da consulta e testes; story movida para `review`.
- 2026-07-12: Achados da revisão corrigidos com testes de regressão; story movida para `done`.
