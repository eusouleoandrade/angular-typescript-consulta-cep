---
project_name: 'consulta-cep'
user_name: 'Leo'
date: '2026-07-11'
sections_completed: ['technology_stack', 'language_rules', 'framework_rules', 'testing_rules', 'code_quality_rules', 'development_workflow_rules', 'critical_rules']
existing_patterns_found: 7
status: 'complete'
rule_count: 51
optimized_for_llm: true
---

# Contexto do Projeto para Agentes de IA

_Este arquivo contém regras e padrões críticos que agentes de IA devem seguir ao implementar código neste projeto. O foco são detalhes não óbvios que, de outra forma, poderiam passar despercebidos._

---

## Stack Tecnológica e Versões

- Node.js 24.18.0 e npm 11.16.0
- Angular 22.0.6, usando componentes standalone
- TypeScript 6.0.3, compilado para ES2022
- RxJS 7.8.2
- SCSS para estilos
- Vitest 4.1.10 com Angular TestBed
- Prettier 3.9.5
- Preservar as versões atuais; não atualizar dependências sem solicitação explícita.

## Regras Críticas de Implementação

### Regras específicas de TypeScript

- Manter compatibilidade com ES2022 e `module: "preserve"`.
- Preservar as verificações `noImplicitOverride`, `noPropertyAccessFromIndexSignature`, `noImplicitReturns` e `noFallthroughCasesInSwitch`.
- Manter `isolatedModules`; cada arquivo deve ser compilável isoladamente.
- Usar tipos explícitos nas fronteiras da aplicação, especialmente respostas HTTP, parâmetros públicos e configurações.
- Não usar `any` para contornar erros de tipagem; usar tipos de domínio, `unknown` e narrowing quando necessário.
- Usar imports ES e exports nomeados, seguindo o padrão atual.
- Tratar falhas assíncronas de forma explícita; não deixar Promises rejeitadas ou erros de API silenciosos.

### Regras específicas do Angular

- Manter a aplicação standalone; não introduzir `NgModule`.
- Declarar dependências de template no array `imports` de cada componente standalone.
- Manter configuração global em `ApplicationConfig` e registrar providers em `app.config.ts`.
- Usar Angular signals para estado local síncrono de componentes.
- Usar RxJS para fluxos assíncronos e integração HTTP; evitar subscriptions sem estratégia explícita de descarte.
- Manter rotas em `app.routes.ts` usando o tipo `Routes`.
- Preferir templates e estilos externos (`templateUrl` e `styleUrl`) para componentes de tela.
- Manter membros usados apenas pelo template como `protected`.
- Não inserir lógica de acesso à API diretamente nos componentes; encapsulá-la em serviços injetáveis e tipados.

### Regras de testes

- Manter testes unitários em arquivos `*.spec.ts` junto ao código testado.
- Usar Vitest e suas funções globais `describe`, `it` e `expect`.
- Configurar componentes standalone no `imports` do `TestBed`, não em `declarations`.
- Aguardar `fixture.whenStable()` antes de validar efeitos assíncronos no DOM.
- Testar comportamento observável, estados e contratos; evitar testes acoplados a detalhes internos.
- Para serviços HTTP, simular a fronteira de rede e cobrir sucesso, CEP inválido, CEP inexistente e falha de comunicação.
- Toda correção de defeito deve incluir um teste que falhe antes da correção.
- Não introduzir outro test runner sem solicitação explícita.

### Qualidade e estilo de código

- Formatar com Prettier: largura máxima de 100 caracteres e aspas simples em TypeScript.
- Usar o parser Angular do Prettier para templates HTML.
- Usar kebab-case em nomes de arquivos; PascalCase para classes e camelCase para variáveis, funções e membros.
- Manter estilos de componentes em SCSS e estilos globais em `src/styles.scss`.
- Respeitar os budgets de produção: bundle inicial com erro acima de 1 MB e estilo de componente com erro acima de 8 kB.
- Organizar código por funcionalidade conforme o projeto crescer; manter componente, template, estilo e teste próximos.
- Criar modelos tipados para contratos externos, sem espalhar formatos brutos da API pelos componentes.
- Adicionar comentários apenas para explicar decisões ou restrições não evidentes; evitar comentários que repitam o código.
- Executar formatação, testes e build antes de considerar uma mudança concluída.
- Não há ESLint configurado; não alegar que uma mudança passou por lint.

### Regras do fluxo de desenvolvimento

- Usar os scripts existentes: `npm start`, `npm test` e `npm run build`.
- Usar npm e preservar `package-lock.json`; não misturar gerenciadores de pacotes.
- Não alterar dependências ou versões sem solicitação explícita.
- Antes de concluir uma implementação, executar os testes relevantes e o build de produção.
- Relatar separadamente falhas preexistentes e falhas introduzidas pela mudança.
- Preservar alterações locais não relacionadas ao trabalho em andamento.
- Não há convenções confirmadas para branches, commits, pull requests ou implantação; não inventá-las.

### Regras críticas — não esquecer

- Normalizar o CEP removendo caracteres de formatação e validar exatamente oito dígitos antes da chamada HTTP.
- Diferenciar entrada inválida, CEP não encontrado e indisponibilidade da API; não exibir todas as falhas como o mesmo erro.
- Não assumir sucesso apenas pelo status HTTP: validar também o contrato retornado pela API.
- Não interpolar entrada não validada em URLs nem renderizar conteúdo externo como HTML.
- Não armazenar chaves, segredos ou URLs específicas de ambiente diretamente em componentes.
- Evitar chamadas duplicadas durante envios repetidos e descartar respostas obsoletas quando uma nova consulta substituir a anterior.
- Expor estados distintos de carregamento, sucesso, vazio e erro.
- Não alterar o formulário nem apagar o último resultado válido silenciosamente durante uma falha.
- Manter campos de endereço editáveis quando o fluxo permitir complementos ou correções pelo usuário.
- Garantir acessibilidade: labels associados, mensagens de erro anunciáveis e operação completa por teclado.

---

## Orientações de uso

**Para agentes de IA:**

- Ler este arquivo antes de implementar código.
- Seguir todas as regras documentadas; em caso de dúvida, preferir a opção mais restritiva.
- Atualizar o contexto quando surgirem novos padrões confirmados no projeto.

**Para pessoas:**

- Manter este arquivo conciso e focado nas necessidades dos agentes.
- Atualizá-lo quando a stack ou os padrões mudarem.
- Revisá-lo periodicamente e remover regras obsoletas.

Última atualização: 2026-07-11
