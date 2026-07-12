# Reconciliação — visão e decisões do usuário

## Escopo da revisão

Esta revisão compara as decisões fornecidas por Leo durante a descoberta Fast path com `prd.md` e `addendum.md`. O foco é preservar tanto requisitos objetivos quanto qualidades de experiência que poderiam ser diluídas ao transformar a conversa em requisitos formais.

## Veredito

A visão do usuário está preservada com alta fidelidade. O PRD captura o produto como uma interface interna, curta e focada, e mantém o caráter “muito bonito e moderno” do glassmorphism como critério explícito de aprovação, sem deixar que o efeito visual comprometa legibilidade. Há uma única inconsistência pequena: a ausência de requisito obrigatório de navegador foi respondida pelo usuário, mas o PRD ainda a apresenta como questão em aberto.

## Matriz de reconciliação

| Decisão ou qualidade fornecida | Evidência no PRD/addendum | Situação |
|---|---|---|
| Frontend para consultar endereço por CEP via API Java/BFF | Visão, glossário, FR-3, FR-5, Dependências e contrato observado no addendum | Capturado |
| Visual muito bonito, moderno e em estilo glass | Visão, FR-9, SM-1, SM-C1 e Direção visual do addendum | Capturado com força suficiente |
| Uso interno | Propósito, Visão, Usuário-alvo e ausência de aquisição/monetização | Capturado |
| Uso restrito à própria consulta de CEP | Trabalho a realizar, jornada principal e não objetivo de integração com outro fluxo interno | Capturado |
| Permitir copiar endereço | FR-7, jornada, escopo e SM-2 | Capturado |
| Permitir iniciar nova consulta | FR-8, jornada, escopo e SM-2 | Capturado |
| Consulta por botão ou Enter, sem automatismo | FR-3 e glossário | Capturado |
| Máscara visual e envio sem máscara/caracteres especiais | FR-1 a FR-3, glossário e contrato no addendum | Capturado |
| Mostrar inicialmente os erros de forma elegante e melhorar a experiência depois | FR-6 e item “melhorias avançadas da experiência de erros” fora do MVP | Capturado |
| Desktop e celular | FR-9, escopo, SM-1 e riscos | Capturado |
| Tema adaptável | Visão, FR-9, não objetivos e addendum | Capturado como preferência do sistema |
| Sem autenticação ou outras restrições internas declaradas | Usuário-alvo, NFR-8 e não objetivos | Capturado |
| Aprovação do protótipo pelo próprio Leo | SM-1 e direção visual do addendum | Capturado |
| Suposições confirmadas: campos técnicos secundários, mensagens seguras do BFF, formato de cópia, WCAG 2.2 AA e feedback em 100 ms | FR-5 a FR-7, NFR-1 e NFR-4; índice de suposições registra confirmação | Capturado |

## Gap encontrado

### G-1 — Compatibilidade de navegador ainda tratada como questão em aberto

**Severidade:** baixa.

Na pergunta consolidada, o item 8 perguntou se havia “autenticação, navegador obrigatório ou alguma restrição interna”, e Leo respondeu “não”. Isso estabelece que não existe um navegador obrigatório ou uma restrição de compatibilidade fornecida pelo usuário. Entretanto, `prd.md` seção 11 ainda pergunta quais navegadores e versões serão oficialmente suportados.

Isso não compromete o MVP, pois a equipe ainda pode definir uma baseline técnica de navegadores na arquitetura ou no plano de testes. Porém, como reconciliação da visão, a pergunta deveria ser reformulada como decisão downstream — por exemplo, “definir a baseline técnica de navegadores modernos suportados” — ou removida do PRD como questão do usuário. Não deve ficar implícito que Leo deixou de responder.

## Ideias qualitativas preservadas

- “Bonito e moderno” não foi reduzido a um adjetivo decorativo: tornou-se direção visual, critério de aprovação e contramétrica de legibilidade.
- “Glass” permanece linguagem dominante, com tema claro/escuro, translucidez, blur e gradientes registrados no addendum.
- “Elegante” nos erros está refletido na apresentação compreensível e distinta, enquanto a sofisticação avançada da recuperação foi corretamente adiada.
- A simplicidade da tarefa interna foi preservada: uma jornada única, poucos passos e nenhum fluxo posterior inventado.

## Conclusão

Nenhuma ideia qualitativa material foi perdida. Recomenda-se apenas resolver G-1 durante a triagem de itens abertos. Fora isso, os documentos estão reconciliados com a visão e as decisões expressas pelo usuário.
