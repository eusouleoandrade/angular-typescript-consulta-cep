---
title: 'PRD — Consulta CEP'
status: final
created: '2026-07-12'
updated: '2026-07-12'
---

# PRD — Consulta CEP

## 0. Propósito do documento

Este PRD define o MVP de uma interface web interna para consultar endereços por CEP. Ele orienta UX, arquitetura, implementação e testes por meio de uma jornada curta, funcionalidades agrupadas e requisitos funcionais estáveis. Detalhes do contrato técnico e da direção visual estão em `addendum.md`.

## 1. Visão

Consulta CEP é uma interface web interna, moderna e responsiva que permite informar um CEP e visualizar o endereço correspondente por meio de um BFF existente. A experiência deve reduzir a tarefa ao essencial: digitar, consultar, compreender o resultado e copiá-lo quando necessário.

O diferencial da experiência é uma apresentação glassmorphism elegante, adaptável aos temas claro e escuro, sem comprometer legibilidade, acessibilidade ou velocidade. O produto deve comunicar claramente carregamento, sucesso e falha e permitir que a pessoa recomece com facilidade.

## 2. Usuário-alvo

Pessoa da equipe interna que precisa consultar pontualmente o endereço associado a um CEP, sem autenticação e sem fluxo posterior dentro do produto.

### 2.1 Trabalho a realizar

- Consultar um CEP com poucos passos e receber um endereço compreensível.
- Copiar o endereço encontrado para uso fora da aplicação.
- Identificar rapidamente quando o CEP é inválido, não existe ou o serviço falhou.
- Utilizar a mesma experiência em desktop ou celular, no tema preferido do sistema.

### 2.2 Jornada principal

- **UJ-1. Leo consulta e copia um endereço.** Em uma tela inicial sem autenticação, Leo informa um CEP com máscara, aciona a consulta pelo botão ou Enter e visualiza um estado de carregamento. Quando o endereço é encontrado, ele lê os dados, copia o endereço e pode iniciar uma nova consulta. Se a entrada ou o serviço falhar, recebe uma mensagem elegante e compreensível sem perder o CEP digitado.

## 3. Glossário

- **CEP** — Código de Endereçamento Postal informado pela pessoa, exibido como `00000-000`.
- **CEP normalizado** — CEP contendo exatamente oito dígitos, sem máscara ou caracteres especiais.
- **BFF** — Serviço existente responsável por receber o CEP normalizado e retornar o endereço ou uma resposta de erro.
- **Endereço** — Conjunto de dados retornado pelo BFF para um CEP encontrado.
- **Consulta** — Solicitação explícita ao BFF, iniciada por botão ou tecla Enter.
- **Nova consulta** — Ação que retorna a interface ao estado inicial para informar outro CEP.

## 4. Funcionalidades

### 4.1 Entrada e validação do CEP

**Descrição:** A interface oferece um formulário curto e focado para receber o CEP. A máscara ajuda a leitura, enquanto a integração usa somente o CEP normalizado. Realiza UJ-1.

#### FR-1: Informar CEP com máscara

A pessoa pode informar um CEP em um campo com máscara visual `00000-000`.

**Consequências testáveis:**

- O campo aceita somente conteúdo que possa formar um CEP.
- Colar oito dígitos produz a apresentação mascarada correta.
- A label permanece visível e não depende do placeholder.

#### FR-2: Validar antes da consulta

O sistema valida a presença de exatamente oito dígitos antes de iniciar a Consulta.

**Consequências testáveis:**

- Uma entrada vazia ou incompleta não gera requisição ao BFF.
- O erro de validação é apresentado junto ao campo e não depende somente de cor.
- O valor digitado permanece disponível para correção.

#### FR-3: Iniciar consulta explicitamente

A pessoa pode iniciar a Consulta pelo botão de busca ou pela tecla Enter. Realiza UJ-1.

**Consequências testáveis:**

- Os dois gatilhos produzem comportamento equivalente.
- Completar oito dígitos não inicia a Consulta automaticamente.
- O BFF recebe somente o CEP normalizado.

### 4.2 Consulta e estados da experiência

**Descrição:** A interface comunica o progresso e distingue os resultados relevantes do BFF, preservando o contexto necessário para recuperação. Realiza UJ-1.

#### FR-4: Exibir carregamento

O sistema apresenta um estado de carregamento enquanto aguarda a resposta do BFF.

**Consequências testáveis:**

- O estado é perceptível visualmente e por tecnologias assistivas.
- Envios repetidos não geram consultas duplicadas enquanto uma Consulta está em andamento.

#### FR-5: Apresentar endereço encontrado

Quando o BFF retorna sucesso, o sistema apresenta o Endereço em uma hierarquia visual clara.

**Consequências testáveis:**

- CEP, logradouro, complemento, bairro, localidade e UF são apresentados quando disponíveis.
- Campos opcionais vazios não deixam rótulos ou separadores sem conteúdo.
- IBGE, GIA, DDD e SIAFI são exibidos em uma área de detalhes secundários.
- O estado de sucesso exige resposta HTTP `200`, `succeeded` igual a `true` e `data` com contrato válido.

#### FR-6: Apresentar erros de forma elegante

O sistema distingue entrada inválida, CEP não encontrado e indisponibilidade ou erro do BFF.

**Consequências testáveis:**

- Respostas `400`, `404` e `500` não são apresentadas como o mesmo estado.
- A mensagem é textual, compreensível e não depende somente de cor ou ícone.
- O CEP digitado permanece no campo para correção ou nova tentativa.
- Mensagens seguras e úteis retornadas pelo BFF podem ser reutilizadas; caso contrário, a interface usa uma mensagem local apropriada ao estado.
- Quando houver mais de uma mensagem, a interface prioriza a orientação segura e mais acionável para a pessoa.

### 4.3 Ações sobre o resultado

**Descrição:** Depois do sucesso, a pessoa pode levar o valor para fora da interface ou reiniciar a tarefa. Realiza UJ-1.

#### FR-7: Copiar endereço

A pessoa pode copiar o Endereço apresentado por uma ação explícita.

**Consequências testáveis:**

- A cópia fornece confirmação textual de sucesso ou falha.
- O conteúdo copiado usa uma linha legível com logradouro, bairro, localidade, UF e CEP, omitindo campos vazios.

#### FR-8: Iniciar nova consulta

A pessoa pode acionar Nova consulta após visualizar um resultado.

**Consequências testáveis:**

- A ação limpa o resultado e o CEP anterior.
- O foco retorna ao campo de CEP.
- A interface volta ao estado inicial sem recarregar a página.

### 4.4 Experiência visual responsiva

**Descrição:** Toda a jornada usa uma linguagem glassmorphism moderna, adaptável e legível em desktop e celular.

#### FR-9: Adaptar layout e tema

O sistema oferece a experiência completa em desktop e celular e acompanha a preferência clara ou escura do sistema.

**Consequências testáveis:**

- Nenhuma funcionalidade exige rolagem horizontal em telas móveis usuais.
- Conteúdo, foco, controles e estados permanecem legíveis nos dois temas.
- Mudanças na preferência de tema são refletidas sem exigir configuração manual.

## 5. Requisitos não funcionais transversais

### 5.1 Acessibilidade

- **NFR-1:** A experiência deve atender WCAG 2.2 nível AA para contraste, teclado, foco visível, labels e comunicação de estados.
- **NFR-2:** Transparência, gradientes e blur não podem reduzir o contraste abaixo do necessário; deve existir apresentação opaca de fallback quando o efeito não estiver disponível.
- **NFR-3:** Animações não essenciais devem respeitar a preferência por movimento reduzido.

### 5.2 Desempenho e confiabilidade

- **NFR-4:** A interface deve apresentar feedback de carregamento em até 100 ms após a ação de Consulta.
- **NFR-5:** A aplicação não pode interpretar resposta de erro ou contrato inválido como Endereço encontrado.
- **NFR-6:** Uma resposta obsoleta não pode substituir o resultado de uma Consulta mais recente.

### 5.3 Segurança e privacidade

- **NFR-7:** A entrada deve ser validada antes de compor a requisição e conteúdo externo não pode ser renderizado como HTML.
- **NFR-8:** Nenhum segredo ou credencial será armazenado no frontend; o MVP não trata dados pessoais além do CEP consultado e do Endereço retornado.

## 6. Não objetivos

- Autenticação ou autorização.
- Cadastro, edição ou persistência de endereços.
- Histórico de consultas.
- Integração do resultado com outro fluxo interno.
- Busca por logradouro, geolocalização ou mapa.
- Experiência avançada de recuperação de erros no MVP.
- Configuração manual de tema no MVP.

## 7. Escopo do MVP

### 7.1 Incluído

- Formulário de CEP com máscara, validação e envio por botão ou Enter.
- Integração com o BFF usando CEP normalizado.
- Estados de carregamento, sucesso, entrada inválida, não encontrado e falha do serviço.
- Apresentação e cópia do Endereço.
- Nova consulta sem recarregar a página.
- Layout glassmorphism responsivo e tema adaptável.
- Acessibilidade e navegação por teclado.

### 7.2 Fora do MVP

- Melhorias avançadas da experiência de erros, a revisar após uso inicial.
- Autenticação, histórico, persistência e integrações posteriores.
- Métricas de produto automatizadas ou painel analítico.

## 8. Critérios de sucesso

**Primários**

- **SM-1:** Leo aprova qualitativamente o protótipo visual glass nos temas claro e escuro, em desktop e celular. Valida FR-9.
- **SM-2:** Em testes funcionais, uma pessoa conclui a jornada informar → consultar → copiar → nova consulta sem instrução externa. Valida FR-1 a FR-9.
- **SM-3:** Todos os estados previstos para validação, `200`, `400`, `404` e `500` têm comportamento verificável e mensagem compreensível. Valida FR-2, FR-4, FR-5 e FR-6.

**Contramétrica**

- **SM-C1:** A intensidade do efeito glass não deve ser maximizada quando isso reduzir contraste, legibilidade, foco visível ou desempenho. Contrabalança SM-1.

## 9. Dependências e integração

- O BFF precisa estar acessível ao ambiente do frontend e permitir a origem correspondente.
- O contrato observado do BFF possui respostas para sucesso, entrada inválida, CEP não encontrado e erro interno.
- Mudanças no contrato do BFF exigem revisão dos modelos, estados e testes do frontend.

## 10. Riscos e mitigação

- **Glassmorphism prejudicar legibilidade:** validar contraste nos dois temas e usar fallback opaco.
- **BFF indisponível ou lento:** manter feedback de carregamento, preservar o CEP e oferecer nova tentativa por Consulta explícita.
- **Campos opcionais ou contrato inesperado:** validar a resposta e omitir campos vazios sem quebrar o layout.
- **Uso móvel degradado:** validar a jornada completa em viewport móvel antes da aprovação do protótipo.

## 11. Questões em aberto

Não há questões abertas bloqueantes para UX, arquitetura ou implementação do MVP.

## 12. Índice de suposições

Não há suposições pendentes; as cinco inferências do rascunho foram confirmadas por Leo em 2026-07-12.
