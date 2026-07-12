---
stepsCompleted: [1, 2, 3, 4]
inputDocuments:
  - '_bmad-output/planning-artifacts/prds/prd-consulta-cep-2026-07-12/prd.md'
  - '_bmad-output/planning-artifacts/prds/prd-consulta-cep-2026-07-12/addendum.md'
  - '_bmad-output/planning-artifacts/architecture/architecture-consulta-cep-2026-07-12/ARCHITECTURE-SPINE.md'
  - '_bmad-output/planning-artifacts/ux-designs/ux-consulta-cep-2026-07-12/DESIGN.md'
  - '_bmad-output/planning-artifacts/ux-designs/ux-consulta-cep-2026-07-12/EXPERIENCE.md'
---

# consulta-cep - Epic Breakdown

## Overview

Este documento fornece a decomposição completa em épicos e histórias para o **consulta-cep**, derivando os requisitos do PRD, do Design UX e da Arquitetura em histórias implementáveis.

## Requirements Inventory

### Functional Requirements

FR-1: A pessoa pode informar um CEP em um campo com máscara visual `00000-000`. O campo aceita somente conteúdo que possa formar um CEP. Colar oito dígitos produz a apresentação mascarada correta. A label permanece visível e não depende do placeholder.

FR-2: O sistema valida a presença de exatamente oito dígitos antes de iniciar a consulta. Uma entrada vazia ou incompleta não gera requisição ao BFF. O erro de validação é apresentado junto ao campo e não depende somente de cor. O valor digitado permanece disponível para correção.

FR-3: A pessoa pode iniciar a consulta pelo botão de busca ou pela tecla Enter. Os dois gatilhos produzem comportamento equivalente. Completar oito dígitos não inicia a consulta automaticamente. O BFF recebe somente o CEP normalizado (oito dígitos, sem máscara).

FR-4: O sistema apresenta um estado de carregamento enquanto aguarda a resposta do BFF. O estado é perceptível visualmente e por tecnologias assistivas. Envios repetidos não geram consultas duplicadas enquanto uma consulta está em andamento.

FR-5: Quando o BFF retorna sucesso (HTTP 200 + succeeded=true + data válido), o sistema apresenta o endereço em hierarquia visual clara: CEP, logradouro, complemento, bairro, localidade e UF. Campos opcionais vazios não deixam rótulos ou separadores sem conteúdo. IBGE, GIA, DDD e SIAFI são exibidos em área de detalhes secundários (disclosure).

FR-6: O sistema distingue três estados de erro: entrada inválida (400), CEP não encontrado (404) e indisponibilidade ou erro interno (500/rede). Respostas distintas não são apresentadas como o mesmo estado. A mensagem é textual, compreensível e não depende somente de cor ou ícone. O CEP digitado permanece no campo. A precedência de mensagem é: errors[0].message → message → fallback local por tipo de erro.

FR-7: A pessoa pode copiar o endereço apresentado por uma ação explícita. A cópia fornece confirmação textual de sucesso ou falha. O conteúdo copiado usa uma linha legível com logradouro, bairro, localidade, UF e CEP, omitindo campos vazios.

FR-8: A pessoa pode acionar "Nova consulta" após visualizar um resultado. A ação limpa o resultado e o CEP anterior. O foco retorna ao campo de CEP. A interface volta ao estado inicial sem recarregar a página.

FR-9: O sistema oferece a experiência completa em desktop e celular e acompanha a preferência clara ou escura do sistema operacional. Nenhuma funcionalidade exige rolagem horizontal em telas móveis. Mudanças de tema são refletidas sem configuração manual.

### NonFunctional Requirements

NFR-1: A experiência deve atender WCAG 2.2 nível AA para contraste, teclado, foco visível, labels e comunicação de estados.

NFR-2: Transparência, gradientes e blur não podem reduzir o contraste abaixo do mínimo necessário; deve existir fallback opaco quando backdrop-filter não estiver disponível.

NFR-3: Animações não essenciais devem respeitar a preferência `prefers-reduced-motion`.

NFR-4: A interface deve apresentar feedback de carregamento em até 100ms após a ação de consulta.

NFR-5: A aplicação não pode interpretar resposta de erro ou contrato inválido como endereço encontrado (sucesso requer HTTP 200 + succeeded===true + data.cep presente).

NFR-6: Uma resposta obsoleta não pode substituir o resultado de uma consulta mais recente (switchMap cancela request anterior).

NFR-7: A entrada deve ser validada antes de compor a requisição; conteúdo externo não pode ser renderizado como HTML.

NFR-8: Nenhum segredo ou credencial será armazenado no frontend. O MVP não trata dados pessoais além do CEP consultado e do endereço retornado.

### Additional Requirements

- **Estrutura de camadas (AD-1):** Presentation → Application → Infrastructure. Componentes nunca importam de Infrastructure diretamente.
- **QueryState discriminada (AD-2):** Estado da consulta é sempre `idle | loading | success(data) | error(kind, message)`. ErrorKind ∈ `{ validation | not-found | service-failure }`.
- **switchMap para cancelamento (AD-3):** CepService usa Subject + switchMap para descartar respostas obsoletas automaticamente.
- **Normalização de CEP (AD-4):** `normalizeCep()` e `isCepValid()` vivem exclusivamente em `src/app/shared/utils/cep.utils.ts`. CepApiService usa essas funções antes de montar a URL.
- **Validação de contrato BFF (AD-5):** CepApiService valida HTTP 200 + succeeded===true + data.cep presente antes de emitir sucesso.
- **ARIA via template (AD-6):** aria-live, aria-describedby, aria-expanded, aria-busy e aria-disabled são definidos exclusivamente via `[attr.aria-*]` no template Angular.
- **CepService singleton (AD-7):** `providedIn: 'root'`. Expõe `queryState`, `submit()`, `reset()`. Nenhum componente possui estado de consulta próprio.
- **provideHttpClient() único (AD-8):** Declarado uma única vez em `app.config.ts`.
- **environment.ts para URL base (confirmado):** `CepApiService` lê `environment.bffBaseUrl`. Arquivos: `src/environments/environment.ts` e `environment.prod.ts`.
- **BFF:** `GET /api/v1/address?cep=XXXXXXXX` em `localhost:8080`. Sucesso: `GetAddressResponse { succeeded, message, data: AddressData }`. Erro: `NotificationMessagesResponse { succeeded, message, errors[]{key, message} }`.

### UX Design Requirements

UX-DR1: **Live Background animado** — canvas com dois glows ciano/violeta de baixa opacidade, movimento lento. Com `prefers-reduced-motion`, remover movimento e manter apenas fundo estático. Ignorado por tecnologias assistivas e eventos de ponteiro.

UX-DR2: **Search Panel (glassmorphism)** — placa glass com backdrop-filter blur de ~24px, borda 1px, sombra ambiente, padding 32px desktop / 24px mobile. Fallback opaco quando backdrop-filter não estiver disponível. Tokens: `components.search-panel`.

UX-DR3: **Brand Mark** — símbolo abstrato + "Consulta CEP", alto contraste, sem tagline, sem comportamento de navegação. Tokens: `components.brand-mark`.

UX-DR4: **CEP Field** — label persistente "CEP", máscara `00000-000`, teclado numérico no mobile, área mínima 44×44px, foco com contorno de 2px e offset. Tokens: `components.cep-field`.

UX-DR5: **Primary Action (liquid-glass)** — altura mínima 48px, gradiente azul, ícone de busca, highlight óptico, borda espectral, hover/press com transição ≤150ms. Spinner não muda largura do botão. Tokens: `components.primary-action`.

UX-DR6: **Status Panel** — região `aria-live` para carregamento, validação e mensagens de erro; não rouba foco; texto sempre presente (cor nunca é o único sinal). Tokens: `components.status-panel`.

UX-DR7: **Address Card** — hierarquia: logradouro → complemento (quando disponível) → bairro/localidade/UF → CEP. Linhas vazias omitidas. Tokens: `components.address-card`.

UX-DR8: **Copy Action (glass-capsule)** — cápsula glass, texto 14px, ícone vetorial; confirmação muda o rótulo sem depender do ícone. Tokens: `components.copy-action`.

UX-DR9: **New Query Action (glass-capsule)** — cápsula glass neutra, peso visual abaixo de copiar, foco visível. Tokens: `components.new-query-action`.

UX-DR10: **Technical Details Disclosure** — fechado por padrão; alterna IBGE, GIA, DDD e SIAFI; usa `<details>`/`<summary>` ou botão nativo com `aria-expanded`; omite itens vazios. Tokens: `components.technical-details-disclosure`.

UX-DR11: **Layout Orbit (desktop ≥1024px)** — composição assimétrica: zona esquerda compacta (brand + search panel), zona direita ampla (resultado). No mobile (≤599px): coluna única, busca primeiro, resultado abaixo.

UX-DR12: **Sistema de tokens CSS globais** — paleta completa (canvas, glass, border, text, accent, focus, success, error, ambient), tipografia Inter, escala de espaçamento 4/8/12/16/24/32/48, border-radius sm/md/lg/xl/full — todos mapeados de DESIGN.md para variáveis CSS em `src/styles.scss`.

UX-DR13: **Tema claro/escuro** — todos os tokens têm par light/dark, alternância via `prefers-color-scheme` sem seletor manual. Contraste WCAG 2.2 AA garantido nos dois temas para todas as combinações texto/superfície.

UX-DR14: **Ordem de foco e teclado** — CEP Field → Primary Action → (em sucesso) Copy Action → New Query Action → Technical Details Disclosure. Operação completa por teclado sem armadilha de foco.

UX-DR15: **Microcopy aprovado** — textos exatos para cada momento: campo ("CEP"), ação ("Consultar CEP"), loading ("Consultando endereço…"), validação ("Digite um CEP com 8 números."), não encontrado, falha, cópia, reinício. Conforme tabela em EXPERIENCE.md.

UX-DR16: **Transições e animações** — entrada do painel com fade + deslocamento vertical curto; mudanças de estado com crossfade e leve escala; hover/press ≤150ms. Com `prefers-reduced-motion`: remover deslocamento, escala e glows em movimento; manter fades curtos.

### FR Coverage Map

- FR-1: Epic 1 - Campo de CEP com máscara visual `00000-000`
- FR-2: Epic 1 - Validação local de 8 dígitos antes de chamar o BFF
- FR-3: Epic 1 - Consulta iniciada via botão ou tecla Enter (normalizado)
- FR-4: Epic 1 - Estado de carregamento com prevenção de envios duplicados
- FR-5: Epic 1 - Card de endereço estruturado e disclosure de dados extras (IBGE/DDD)
- FR-6: Epic 1 - Tratamento elegante e exibição de 3 tipos de erros da API
- FR-7: Epic 1 - Cópia do endereço formatado em linha única com feedback visual/anunciado
- FR-8: Epic 1 - Reinicialização da consulta (limpeza de estado e retorno de foco)
- FR-9: Epic 1 - Design responsivo (Layout Orbit/móvel) e tema claro/escuro automático

## Epic List

### Epic 1: Fluxo Completo de Consulta de CEP
Permitir que Leo consulte um CEP, veja o endereço em uma interface glassmorphic moderna, copie o resultado de forma rápida e reinicie a busca com facilidade.
**FRs covered:** FR-1, FR-2, FR-3, FR-4, FR-5, FR-6, FR-7, FR-8, FR-9
**UX-DRs covered:** UX-DR1 a UX-DR16

## Epic 1: Fluxo Completo de Consulta de CEP

Permitir que Leo consulte um CEP, veja o endereço em uma interface glassmorphic moderna, copie o resultado de forma rápida e reinicie a busca com facilidade.

### Story 1.1: Setup de Configuração, Camada de Rede (BFF API Client) e Utilitários de CEP

As a desenvolvedor do frontend,
I want configurar os ambientes de desenvolvimento/produção, a injeção do HttpClient, utilitários puros de tratamento de CEP e o cliente da API do BFF,
So that possamos validar o CEP e consultar o BFF de forma segura, tipada e isolada das camadas de apresentação.

**Acceptance Criteria:**

**Given** os arquivos de ambiente `environment.ts` e `environment.prod.ts` em `src/environments/`
**When** a aplicação é executada ou testada
**Then** a variável `environment.bffBaseUrl` deve resolver para a URL base correspondente (ex: `http://localhost:8080`)

**Given** o arquivo `src/app/app.config.ts`
**When** a aplicação é inicializada
**Then** deve prover o cliente HTTP global através de `provideHttpClient()`

**Given** a entrada crua informada pelo usuário (ex: `"12.345-678"`, `"abc12345678"`, `"12345"`)
**When** a função `normalizeCep` em `src/app/shared/utils/cep.utils.ts` é executada
**Then** deve retornar apenas os dígitos numéricos (ex: `"12345678"`, `"12345678"`, `"12345"`)

**Given** a entrada crua informada pelo usuário
**When** a função `isCepValid` em `src/app/shared/utils/cep.utils.ts` é executada
**Then** deve retornar verdadeiro apenas se o valor normalizado possuir exatamente oito dígitos numéricos

**Given** uma requisição de consulta de CEP enviada por `CepApiService`
**When** a chamada HTTP GET `/api/v1/address` é disparada com o parâmetro `cep` normalizado
**Then** a URL deve ser concatenada usando `environment.bffBaseUrl`
**And** se o BFF responder com sucesso (HTTP 200, `succeeded` igual a `true` e `data` contendo a propriedade `cep`), deve emitir os dados tipados de `AddressData`
**And** se o BFF retornar erro (status diferente de 200, `succeeded` igual a `false` ou `data` malformado), deve emitir um fluxo de erro estruturado contendo a mensagem apropriada

**Given** a suíte de testes unitários para `CepApiService` e `cep.utils.ts`
**When** os testes são executados com Vitest
**Then** a rede real deve ser simulada usando `HttpTestingController` cobrindo sucesso, CEP inválido, inexistente e indisponibilidade do BFF

---

### Story 1.2: Orquestrador de Estado Reativo (CepService) com Controle de Fluxo RxJS

As a desenvolvedor do frontend,
I want centralizar a lógica de negócios e as transições de estado da consulta em um serviço singleton usando Angular Signals e streams RxJS,
So that todos os componentes consumam um estado único e consistente em tempo real, sem condições de corrida.

**Acceptance Criteria:**

**Given** o serviço `CepService` injetado como um singleton (`providedIn: 'root'`)
**When** inicializado
**Then** o signal público `queryState` deve estar no estado `{ kind: 'idle' }`

**Given** a execução da ação `submit(cep)`
**When** o CEP fornecido é inválido (validação local falha)
**Then** o signal `queryState` deve mudar síncronamente para `{ kind: 'error', errorKind: 'validation', message: 'Digite um CEP com 8 números.' }`
**And** nenhuma requisição HTTP deve ser disparada ao BFF

**Given** a execução da ação `submit(cep)`
**When** o CEP fornecido é válido e a consulta é disparada
**Then** o signal `queryState` deve mudar imediatamente (em até 100ms) para `{ kind: 'loading' }`
**And** chamadas consecutivas rápidas ou cliques duplos durante o carregamento devem ser ignorados para evitar duplicidade de requisições

**Given** uma consulta em andamento (estado `loading`)
**When** uma nova consulta com um CEP diferente é disparada
**Then** a requisição anterior deve ser cancelada automaticamente via `switchMap`
**And** apenas o resultado da consulta mais recente deve atualizar o signal `queryState`

**Given** a resposta do `CepApiService`
**When** retorna sucesso (HTTP 200 + succeeded=true + data válido)
**Then** o signal `queryState` deve atualizar para `{ kind: 'success', data: AddressData }`

**Given** a resposta do `CepApiService`
**When** retorna falha
**Then** o signal `queryState` deve atualizar para `{ kind: 'error', errorKind: ErrorKind, message: string }` onde a mensagem prioriza `errors[0].message` da resposta, depois a propriedade `message` e, por fim, o fallback local apropriado

**Given** a execução da ação `reset()`
**When** executada no `CepService`
**Then** o signal `queryState` deve retornar para `{ kind: 'idle' }`
**And** qualquer requisição HTTP remanescente ou resposta atrasada deve ser cancelada e descartada

---

### Story 1.3: Form de Busca de CEP, Máscara e Validação de Entrada

As a Leo (usuário da ferramenta),
I want um formulário de busca com campo de CEP com máscara visual e validação clara,
So that eu possa digitar ou colar o CEP com facilidade e saber se cometi algum erro de entrada antes de iniciar a requisição.

**Acceptance Criteria:**

**Given** o formulário no componente standalone `CepFormComponent`
**When** renderizado em tela
**Then** deve exibir um campo de CEP com label persistente "CEP" visível e associada de forma semântica ao input
**And** o campo deve exibir a máscara visual `00000-000` durante a digitação ou após colar 8 dígitos

**Given** a digitação no campo de CEP
**When** informados caracteres não numéricos
**Then** os caracteres não numéricos devem ser descartados, impedindo a inserção de letras ou símbolos especiais além da máscara

**Given** a ação de submeter a consulta
**When** o usuário clica no botão "Consultar CEP" ou pressiona a tecla Enter dentro do campo
**Then** deve chamar o método `submit()` do `CepService` passando o valor do CEP
**And** se a validação local falhar (CEP incompleto/vazio), deve exibir a mensagem de erro vinculada ao campo via `aria-describedby` e focar novamente o input

**Given** um erro de consulta ou de validação local
**When** exibido em tela
**Then** o CEP anteriormente digitado deve ser preservado no campo para permitir correção manual rápida

---

### Story 1.4: Painel de Status de Consulta e Exibição de Erros da API

As a Leo (usuário da ferramenta),
I want feedback textual do andamento da consulta e mensagens de erro compreensíveis quando a consulta falhar,
So that eu saiba quando a requisição está sendo processada ou como corrigir uma falha.

**Acceptance Criteria:**

**Given** o componente standalone `StatusPanelComponent`
**When** renderizado abaixo do formulário de busca
**Then** deve consumir o signal `queryState` de `CepService` reativamente

**Given** o estado `loading` no `queryState`
**When** ativo
**Then** deve renderizar a mensagem "Consultando endereço..." acompanhada de um spinner visual
**And** a área deve ser marcada com `aria-live="polite"` e `aria-busy="true"` para leitores de tela

**Given** o estado de erro no `queryState` com `errorKind` igual a `'not-found'` (HTTP 404)
**When** ativo
**Then** deve exibir a mensagem "Não encontramos um endereço para este CEP. Confira os números e tente novamente." de forma legível e com alto contraste nos temas claro e escuro

**Given** o estado de erro com `errorKind` igual a `'service-failure'` (HTTP 400/500/rede/contrato inválido)
**When** ativo
**Then** deve exibir a mensagem amigável apropriada (ou a mensagem segura vinda do BFF) orientando o usuário a tentar novamente
**And** o aviso visual do erro não deve depender exclusivamente de cores ou ícones, mantendo texto legível e sem alterar ou apagar o último resultado válido silenciosamente se houver

---

### Story 1.5: Exibição de Endereço Encontrado e Detalhes Técnicos

As a Leo (usuário da ferramenta),
I want ver o endereço retornado de forma clara, poder copiá-lo com um clique, reiniciar a consulta e expandir detalhes técnicos adicionais se necessário,
So that eu possa utilizar os dados em outra aplicação externa sem esforço.

**Acceptance Criteria:**

**Given** o componente standalone `AddressCardComponent`
**When** o `queryState` for do tipo `success`
**Then** deve renderizar o endereço de forma estruturada: Logradouro, Bairro, Localidade - UF e CEP
**And** campos opcionais (ex: complemento) que retornarem vazios devem ser omitidos sem deixar separadores ou labels vazios na tela

**Given** o botão "Copiar endereço" no cartão
**When** acionado
**Then** deve usar a Clipboard API para copiar o endereço formatado em uma única linha (ex: `Logradouro, Bairro, Localidade - UF, CEP`)
**And** deve exibir uma mensagem visual temporária e anunciar via `aria-live` ("Endereço copiado." ou "Não foi possível copiar. Selecione o endereço e copie manualmente." em caso de falha)

**Given** o botão "Nova consulta"
**When** acionado pelo usuário
**Then** deve chamar `reset()` no `CepService` limpando todo o estado e o campo de busca
**And** deve devolver o foco do teclado de forma programática ao input do CEP via `.focus()`

**Given** a área de detalhes técnicos (IBGE, GIA, DDD, SIAFI)
**When** renderizada no cartão
**Then** deve estar recolhida por padrão usando o elemento `<details>` ou controle acessível com `aria-expanded="false"`
**And** deve alternar a visibilidade ao clique ou ativação por teclado (Enter/Espaço)
**And** metadados com valor vazio/nulo devem ser omitidos da lista de detalhes técnicos

---

### Story 1.6: Estilização Premium (Glassmorphism), Layout Orbit e Temas Claro/Escuro

As a Leo (usuário da ferramenta),
I want uma interface moderna com efeito de vidro, fluida, adaptável ao tamanho da minha tela e ao tema do meu sistema operacional,
So that eu tenha uma experiência de uso premium, altamente legível e elegante em qualquer dispositivo.

**Acceptance Criteria:**

**Given** a tela principal `ConsultaComponent` integrando os subcomponentes do formulário, status e resultado
**When** renderizada em telas desktop (resolução ≥1024px)
**Then** o layout deve seguir a composição Orbit assimétrica: brand mark e search panel na zona esquerda compacta, e o address card/status panel na zona direita ampla

**Given** a visualização em telas móveis (resolução ≤599px)
**When** renderizada
**Then** o layout deve fluir verticalmente em coluna única com margens de 16px, sem rolagem horizontal

**Given** as variáveis CSS de design definidas em `src/styles.scss` (mapeadas a partir de `DESIGN.md`)
**When** o tema do sistema operacional é alterado (claro ou escuro)
**Then** a interface deve atualizar as cores de canvas, glass, texto, bordas e glows em tempo real via `prefers-color-scheme`, sem configuração manual e garantindo contraste WCAG 2.2 AA (mínimo de 4.5:1 para texto normal)

**Given** o fundo da aplicação `Live Background`
**When** ativo
**Then** deve renderizar dois glows desfocados em movimento lento atrás do painel glassmorphic
**And** o painel glassmorphic principal deve usar `backdrop-filter: blur(24px)` com fallback de cor opaca se o navegador não suportar o efeito

**Given** a preferência do sistema operacional por movimento reduzido (`prefers-reduced-motion: reduce`)
**When** ativa
**Then** as animações de glows e deslocamentos na entrada de componentes devem ser removidas, mantendo apenas transições estáticas ou fades simples de opacidade

**Given** os budgets de build de produção do Angular
**When** executado `npm run build`
**Then** a compilação deve passar com sucesso dentro dos limites estipulados (bundle inicial abaixo de 1 MB, estilo de componentes abaixo de 8 kB)


