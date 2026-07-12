---
title: 'Experiência — Consulta CEP'
status: draft
created: '2026-07-12'
updated: '2026-07-12'
sources:
  - '../../prds/prd-consulta-cep-2026-07-12/prd.md'
  - '../../prds/prd-consulta-cep-2026-07-12/addendum.md'
---

# Consulta CEP — Experience Spine

## Foundation

Aplicação web interna, single-surface e responsiva para desktop e celular. Não há autenticação, navegação global ou sistema de UI herdado. `DESIGN.md` é a referência de identidade visual; este documento define comportamento. O tema acompanha `prefers-color-scheme`, sem seletor manual no MVP. Movimento acompanha `prefers-reduced-motion`.

## Information Architecture

| Surface | Alcançada por | Finalidade | Regiões persistentes |
|---|---|---|---|
| Consulta | Abertura da aplicação | Informar CEP, consultar, compreender resultado, copiar e reiniciar | Brand Mark, Live Background, Search Panel |

A surface Consulta alterna regiões de estado abaixo do formulário: Status Panel ou Address Card. Elas não são páginas, dialogs ou rotas. Technical Details Disclosure existe dentro do Address Card. Nenhuma necessidade do PRD exige outra surface.

→ Composição aprovada: `mockups/key-consulta-orbit-modern-buttons.html`. Os spines vencem em caso de conflito com o mock.

## Inspiration & Anti-patterns

A referência declarada é Apple e o glass do iPhone: material translúcido, profundidade, resposta fluida e clareza. Ela orienta qualidades, não reprodução literal. O resultado deve parecer futurista e silencioso, não uma demonstração de efeitos.

Evitar: cópia de ativos Apple; neon gamer; excesso de blur; baixo contraste; animação contínua no conteúdo; card dentro de card sem função; modal para resultado; navegação ou dashboard não sustentado; placeholder como única label.

## Voice and Tone

Microcopy é direta, breve e cordial, sem humor ou jargão técnico. Sempre diz o que ocorreu e, em falha, qual ação é possível.

| Momento | Texto-base |
|---|---|
| Campo | “CEP” · exemplo “00000-000” |
| Ação inicial | “Consultar CEP” |
| Carregamento | “Consultando endereço…” |
| Validação | “Digite um CEP com 8 números.” |
| Não encontrado | “Não encontramos um endereço para este CEP. Confira os números e tente novamente.” |
| Falha de serviço | “Não foi possível consultar agora. Tente novamente.” |
| Cópia concluída | “Endereço copiado.” |
| Cópia falhou | “Não foi possível copiar. Selecione o endereço e copie manualmente.” |
| Reinício | “Nova consulta” |

Mensagens seguras do BFF podem substituir o fallback quando forem compreensíveis e acionáveis. A precedência é: primeira mensagem segura de `errors[].message`, depois `message` e, por fim, fallback local correspondente ao estado. Nunca expor stack trace, código interno ou HTML externo.

## Component Patterns

| Componente | Comportamento |
|---|---|
| Brand Mark | Identifica o produto; não navega nem recebe foco por não haver destino. |
| Live Background | Puramente decorativo, ignorado por tecnologias assistivas e eventos de ponteiro; para com movimento reduzido. |
| Search Panel | Contém título, orientação curta, CEP Field e Primary Action; permanece montado durante todos os estados. |
| CEP Field | Aceita digitação/colar, exibe máscara `00000-000`, fornece teclado numérico móvel e envia apenas oito dígitos. Preserva valor em erros. |
| Primary Action | Aciona a mesma submissão que Enter; fica indisponível durante requisição para impedir duplicação; mantém nome acessível no loading. |
| Status Panel | Região `aria-live` para carregamento e mensagens; erro de campo também se associa ao CEP Field por `aria-describedby`. Não rouba foco. |
| Address Card | Aparece após sucesso válido; apresenta complemento quando disponível, omite campos vazios, mantém ordem estável e contém Copy Action, New Query Action e Technical Details Disclosure. |
| Copy Action | Copia “logradouro, bairro, localidade - UF, CEP”, omitindo partes vazias; anuncia sucesso/falha; permite nova tentativa. |
| New Query Action | Limpa CEP, resultado e mensagens, recolhe detalhes e devolve foco ao CEP Field sem recarregar. |
| Technical Details Disclosure | Fechado por padrão; alterna IBGE, GIA, DDD e SIAFI; usa botão nativo com `aria-expanded`; omite itens vazios. |

## State Patterns

| Estado da surface Consulta | Conteúdo e comportamento |
|---|---|
| Cold / empty | CEP Field vazio e focável; Primary Action disponível, Address Card ausente. |
| Focus / editing | Máscara acompanha entrada; foco visível; mensagem anterior de campo é removida quando a entrada volta a ser válida. |
| Invalid input | Nenhuma requisição; erro textual junto ao campo; CEP preservado; foco permanece/retorna ao campo. |
| Loading | Feedback inicia em até 100ms; Primary Action bloqueia repetição; CEP permanece visível; `aria-live` anuncia consulta. |
| Success | Address Card substitui o Status Panel; somente contrato `200 + succeeded=true + data válido` qualifica. |
| Not found (404) | Status Panel específico; CEP preservado; pessoa pode corrigir e consultar novamente. |
| Bad request (400) | Mensagem segura/acionável; CEP preservado; foco não é movido automaticamente. |
| Service failure (500/network/offline) | Fallback local, CEP preservado e nova tentativa pela mesma Primary Action; não alegar que o dispositivo está offline sem evidência. |
| Invalid contract | Tratar como falha de serviço, nunca como sucesso parcial. |
| Copy success/failure | Feedback textual em `aria-live`; não altera nem apaga Address Card. |
| Reduced motion / no blur | Mesma IA e hierarquia; sem movimento espacial e com surfaces opacas. |

Se uma consulta mais recente substituir outra, resposta obsoleta não atualiza a surface. Se houver resultado válido e uma tentativa posterior falhar, preservar o último resultado sem apagá-lo silenciosamente e apresentar a falha de forma separada.

## Interaction Primitives

- **Enviar:** clique/toque em Primary Action ou Enter dentro do formulário; nunca ao completar oito dígitos.
- **Editar:** digitar ou colar; caracteres não numéricos são descartados para normalização, e a máscara é apenas visual.
- **Repetir:** corrigir o CEP e enviar novamente; durante loading, submissões adicionais são ignoradas.
- **Copiar:** ativar Copy Action; usar Clipboard API com feedback e fallback orientativo.
- **Reiniciar:** ativar New Query Action; foco retorna ao CEP Field.
- **Revelar:** Technical Details Disclosure abre/fecha por clique, toque, Enter ou Espaço.
- **Movimento:** entrada inicial e transições usam fade/transform curto; hover/press responde rapidamente; movimento reduzido remove transform e looping.

## Responsive & Platform

| Faixa | Composição |
|---|---|
| 320–599px | Coluna única, margem `{spacing.mobile-margin}`, painel quase full-width, ações empilhadas, título `{typography.display-mobile}`. |
| 600–1023px | Coluna única central, ações podem ficar lado a lado se não comprimirem rótulos. |
| 1024px+ | Canvas Orbit assimétrico: zona esquerda compacta para marca/busca e zona direita ampla para resultado; título `{typography.display}`. |

Teclado, mouse e toque têm paridade. Alvos interativos medem ao menos 44×44px. O viewport móvel não tem rolagem horizontal; zoom e teclado virtual não escondem campo, erro ou ação. O tema responde à preferência do sistema em tempo real. Testar nas versões atuais de Chrome, Edge, Firefox e Safari; ausência de uma matriz oficial não bloqueia o MVP.

## Accessibility Floor

- WCAG 2.2 AA para contraste, foco, teclado, labels, mensagens e reflow.
- Ordem de foco: CEP Field → Primary Action →, em sucesso, Copy Action → New Query Action → Technical Details Disclosure.
- Label “CEP” sempre visível; instrução e erro ligados ao campo; máscara não substitui o nome acessível.
- Status Panel usa live region apropriada sem anunciar cada tecla; carregamento e resultado são comunicados em texto.
- Cores de `{colors.error-light}` / `{colors.error-dark}` e `{colors.success-light}` / `{colors.success-dark}` nunca são o único sinal.
- Foco usa `{colors.focus-light}` / `{colors.focus-dark}` com contorno independente de sombra e blur.
- Glass tem fallback opaco; conteúdo continua legível sem gradientes, animação, cor ou backdrop-filter.
- `prefers-reduced-motion` elimina glows móveis, deslocamentos e escala não essenciais.

## Key Flows

### UJ-1. Leo consulta e copia um endereço

1. Leo abre a surface Consulta no celular ou desktop; o CEP Field está disponível no Search Panel.
2. Ele digita ou cola o CEP. A interface exibe `00000-000`, mas prepara somente oito dígitos.
3. Leo pressiona Enter ou ativa Primary Action. Entrada incompleta mostra Invalid input sem requisição.
4. A interface entra em Loading em até 100ms, anuncia progresso e impede consulta duplicada.
5. **Clímax:** com resposta válida, o Address Card apresenta endereço legível; Leo ativa Copy Action e recebe “Endereço copiado.”
6. Ele pode abrir Technical Details Disclosure para dados secundários ou ativar New Query Action para limpar e voltar ao CEP Field.

**Caminhos de falha:** `400` orienta correção; `404` informa que não encontrou; `500`, rede ou contrato inválido informa indisponibilidade. Em todos, o CEP permanece e a mesma consulta pode ser tentada novamente. Falha de cópia preserva o cartão e orienta cópia manual.
