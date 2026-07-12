# Reconciliação de fonte — PRD Consulta CEP

## Fonte e escopo

- **Entrada:** `../../prds/prd-consulta-cep-2026-07-12/prd.md`
- **Destinos avaliados:** `DESIGN.md` e `EXPERIENCE.md`
- **Objetivo:** verificar preservação de requisitos, ideias qualitativas, jornada, estados e fechamento de surfaces. Esta análise não altera os spines.

## Veredito

O par `DESIGN.md` + `EXPERIENCE.md` preserva a intenção do PRD e fecha a experiência em uma única surface responsiva. UJ-1, FR-1 a FR-9 e os NFRs com impacto direto em UX estão substancialmente cobertos. Há uma lacuna pequena, porém testável, na especificação explícita da exibição de **complemento** no cartão de endereço. Não foram encontrados conflitos de escopo, novas surfaces injustificadas nem perda das qualidades centrais de glassmorphism, tema adaptável, acessibilidade e clareza operacional.

## Cobertura por jornada e surface

### UJ-1 — Leo consulta e copia um endereço

Coberta integralmente em `EXPERIENCE.md > Key Flows`, incluindo:

- entrada e colagem com máscara;
- submissão por botão ou Enter, sem busca automática;
- validação sem requisição;
- loading em até 100 ms e bloqueio de duplicidade;
- sucesso com cartão de endereço;
- cópia com confirmação;
- abertura de detalhes técnicos;
- nova consulta com limpeza e retorno de foco;
- caminhos distintos para `400`, `404`, `500`, rede, contrato inválido e falha de cópia.

### Fechamento de surfaces

A única surface **Consulta** entrega todas as necessidades do MVP. `Status Panel` e `Address Card` são regiões de estado da mesma surface, não rotas ou dialogs. Não há necessidade declarada no PRD sem local de entrega, nem surface sem jornada correspondente.

## Matriz de requisitos funcionais

| Requisito | Cobertura nos spines | Resultado |
|---|---|---|
| FR-1 — CEP com máscara | CEP Field, State Patterns, Interaction Primitives e UJ-1 | Coberto |
| FR-2 — validação prévia | Invalid input, associação de erro, preservação do valor | Coberto |
| FR-3 — botão/Enter e normalização | Primary Action, Enviar, Editar e UJ-1 | Coberto |
| FR-4 — carregamento | Loading, live region, limite de 100 ms e bloqueio de repetição | Coberto |
| FR-5 — endereço encontrado | Address Card, Success e contrato válido; complemento não é nomeado | Parcial |
| FR-6 — erros elegantes e distintos | Voice and Tone e estados `400`, `404`, serviço e contrato inválido | Coberto |
| FR-7 — copiar endereço | Copy Action, formato, feedback e fallback manual | Coberto |
| FR-8 — nova consulta | New Query Action, limpeza, recolhimento e retorno de foco | Coberto |
| FR-9 — responsividade e tema | Foundation, Responsive & Platform e tokens claro/escuro | Coberto |

## Cobertura dos requisitos não funcionais

| Requisito | Cobertura nos spines | Resultado |
|---|---|---|
| NFR-1 — WCAG 2.2 AA | Accessibility Floor, tokens de foco/contraste, teclado e reflow | Coberto |
| NFR-2 — glass legível e fallback opaco | DESIGN Colors/Elevation e estados Reduced motion / no blur | Coberto |
| NFR-3 — movimento reduzido | DESIGN Elevation e `prefers-reduced-motion` em EXPERIENCE | Coberto |
| NFR-4 — loading até 100 ms | Loading e UJ-1 | Coberto |
| NFR-5 — não aceitar erro/contrato inválido como sucesso | Success e Invalid contract | Coberto |
| NFR-6 — resposta obsoleta não sobrescreve consulta recente | Regra explícita após State Patterns | Coberto |
| NFR-7 — validar entrada e não renderizar conteúdo externo como HTML | CEP Field/Invalid input e regra de mensagens seguras | Coberto |
| NFR-8 — sem segredos e escopo de privacidade | Não contradito; é principalmente contrato de arquitetura/implementação | Adequadamente herdado |

## Lacunas e ideias qualitativas

### G1 — Complemento não está explicitamente representado no Address Card

**Severidade:** média-baixa.

O PRD exige que `CEP, logradouro, complemento, bairro, localidade e UF` sejam apresentados quando disponíveis. `DESIGN.md` descreve a hierarquia do Address Card como “logradouro → bairro/localidade/UF → CEP”, e `EXPERIENCE.md` apenas determina omitir campos vazios. Isso não garante que um complemento preenchido terá uma posição ou rótulo no cartão.

**Ajuste recomendado:** nomear `complemento` no conteúdo e na ordem comportamental do Address Card, com omissão quando vazio. Ele não precisa integrar o texto copiado, pois o formato confirmado no PRD não o inclui.

### G2 — NFR-8 permanece apenas herdado da fonte

**Severidade:** informativa; não bloqueante para UX.

Os spines não repetem a proibição de segredos/credenciais nem o limite de dados tratados. Como esses pontos não definem apresentação ou interação e a fonte está referenciada no frontmatter, a omissão é aceitável. Deve permanecer coberta pela arquitetura e implementação.

## Conflitos e expansão de escopo

- Nenhum conflito encontrado entre a direção visual e a contramétrica SM-C1: o design limita blur, evita texto sobre glows e exige fallback opaco.
- Nenhuma funcionalidade fora do MVP foi introduzida: não há autenticação, histórico, persistência, mapa, busca por logradouro ou seletor manual de tema.
- O disclosure de IBGE, GIA, DDD e SIAFI corresponde à decisão confirmada no PRD e não cria uma nova surface.
- A marca, paleta e motion são detalhamento visual confirmado no workflow UX, não alteração de requisito de produto.

## Conclusão

Reconciliação aprovada com uma correção recomendada: tornar explícita a exibição condicional de `complemento` no Address Card. Fora isso, os spines mantêm a jornada, os estados, os requisitos funcionais e a identidade qualitativa do PRD, com fechamento completo da única surface do MVP.
