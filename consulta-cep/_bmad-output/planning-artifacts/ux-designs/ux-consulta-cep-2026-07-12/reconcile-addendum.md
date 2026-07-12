# Reconciliação de fonte — Addendum técnico e visual

## Fonte reconciliada

`../../prds/prd-consulta-cep-2026-07-12/addendum.md`

## Escopo da verificação

Comparação do addendum com `DESIGN.md` e `EXPERIENCE.md`, com atenção a ideias técnicas e visuais, estados do contrato da API, restrições de glassmorphism e acessibilidade e referências de pesquisa.

## Resultado

A direção visual e quase todo o comportamento relevante para UX foram preservados. A linguagem glass, tema adaptável, fallback opaco, movimento reduzido, contraste independente do fundo, estados HTTP e validação do contrato aparecem nos spines. Permanecem duas lacunas comportamentais pequenas e alguns detalhes corretamente mantidos fora do contrato UX.

## Cobertura confirmada

### Contrato e estados da API

- A máscara visual `00000-000` e o envio de somente oito dígitos estão definidos em `EXPERIENCE.md`.
- O sucesso exige HTTP `200`, `succeeded === true` e `data` válido.
- `400`, `404`, `500`, falha de rede e contrato inválido têm estados separados.
- O CEP é preservado em falhas, respostas obsoletas não substituem a consulta atual e requisições duplicadas são impedidas.
- IBGE, GIA, DDD e SIAFI ficam em disclosure fechado por padrão.

### Direção visual e acessibilidade

- Glassmorphism é a linguagem dominante, com blur moderado, translucidez, borda e profundidade.
- Tema claro/escuro acompanha `prefers-color-scheme`.
- Contraste WCAG 2.2 AA, foco visível e sinalização não dependente apenas de cor estão definidos.
- Há fallback opaco para ausência de `backdrop-filter` ou contraste insuficiente.
- `prefers-reduced-motion` remove movimento espacial, escala e glows móveis.
- Formulário, mensagens, live regions, teclado, toque, zoom e reflow têm regras explícitas.

### Referências e intenção

- A referência declarada ao glass do iPhone/Apple foi preservada como qualidade visual, com proibição de copiar ativos ou composição proprietária.
- WCAG 2.2, validação acessível de formulários e glassmorphism estão refletidos em requisitos concretos, ainda que os links de pesquisa não sejam repetidos nos spines.

## Lacunas encontradas

### 1. Precedência exata das mensagens do BFF não foi preservada

O addendum determina a ordem `errors[].message` segura e acionável → `message` → fallback local por estado HTTP. `EXPERIENCE.md` apenas afirma que mensagens seguras do BFF podem substituir o fallback, sem registrar essa precedência. Isso deixa margem para implementações divergentes na escolha da mensagem.

**Impacto:** baixo a médio; afeta consistência de microcopy e tratamento de erros, não a arquitetura da surface.

**Ação sugerida:** registrar a ordem de precedência em `Voice and Tone` ou `State Patterns`.

### 2. Exibição de `complemento` não está explicitamente mapeada

O contrato observado inclui `complemento`, mas a hierarquia do Address Card enumera logradouro, bairro/localidade/UF e CEP. A regra de omitir campos vazios não confirma onde um complemento não vazio aparece nem se entra no texto copiado.

**Impacto:** baixo; pode levar o frontend a descartar uma parte útil do endereço ou apresentá-la de forma inconsistente.

**Ação sugerida:** definir `complemento` logo após logradouro e decidir explicitamente sua inclusão no texto copiado.

## Detalhes não promovidos — adequadamente fora do escopo UX

- Base local `http://localhost:8080`.
- Operação `GET /api/v1/address` e query `cep`.
- Nomes dos DTOs `GetAddressResponse` e `NotificationMessagesResponse`.
- Estrutura técnica `errors` com `key` e `message`.

Esses elementos continuam preservados no addendum como contrato de implementação. Replicá-los nos spines UX criaria duplicação sem melhorar o comportamento ou a identidade visual.

## Veredito

Reconciliação aprovada com duas lacunas pequenas: precedência das mensagens do BFF e tratamento explícito de `complemento`. Não há perda material da direção glass, das restrições de acessibilidade, dos estados principais da API ou das referências qualitativas.
