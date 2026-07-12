# Reconciliação do input — Swagger/OpenAPI do BFF

## Escopo

Input informado pelo usuário: Swagger UI em `http://localhost:8080/swagger-ui/index.html` e operação de consulta de endereço. A fonte OpenAPI canônica esperada é `http://localhost:8080/v3/api-docs`.

Esta reconciliação compara exclusivamente o contrato da API com `prd.md` e `addendum.md`; não avalia decisões visuais ou de produto fora da integração.

## Disponibilidade da fonte

Em 2026-07-12, `http://localhost:8080/v3/api-docs` não estava acessível durante esta revisão (`connection refused`). Portanto, não foi possível revalidar o documento OpenAPI ao vivo. A análise usa o contrato anteriormente observado e preservado no addendum:

- `GET /api/v1/address`
- query obrigatória `cep` do tipo `string`
- resposta `200` no envelope `GetAddressResponse`, com `succeeded`, `message` e `data`
- `data` com `cep`, `logradouro`, `complemento`, `bairro`, `localidade`, `uf`, `ibge`, `gia`, `ddd` e `siafi`
- respostas `400`, `404` e `500` no envelope `NotificationMessagesResponse`, com `succeeded`, `message` e `errors[]` contendo `key` e `message`

## Correspondências confirmadas

- O método, o caminho e o nome da query estão corretamente registrados no addendum.
- A normalização do CEP antes do envio está consistente entre o PRD e o contrato preservado.
- Os campos de endereço citados em FR-5 correspondem aos campos registrados em `GetAddressResponse.data`.
- Os estados `200`, `400`, `404` e `500` estão cobertos no PRD e refletem as respostas documentadas.
- O addendum preserva corretamente a diferença entre o envelope de sucesso e o envelope de notificações de erro.

## Lacunas e riscos de distorção

### 1. Critério de sucesso do envelope não está explícito no requisito funcional

FR-5 diz “quando o BFF retorna sucesso”, mas não explicita que o frontend deve confirmar simultaneamente o HTTP `200`, `succeeded === true` e a presença de um `data` válido antes de apresentar o endereço. NFR-5 reduz o risco ao proibir que contrato inválido seja tratado como sucesso, porém o mapeamento exato do envelope continua implícito.

**Impacto:** uma implementação pode usar apenas o status HTTP e tentar renderizar `data` ausente ou uma resposta com `succeeded === false`.

**Recomendação:** durante arquitetura/implementação, definir o predicado de sucesso a partir do envelope e cobrir com teste um `200` semanticamente inválido.

### 2. A estratégia de extração de mensagem de erro permanece subespecificada

O contrato preservado oferece tanto `message` quanto `errors[].message` e `errors[].key`. FR-6 autoriza reutilizar mensagens seguras do BFF, mas não define prioridade, agregação ou fallback quando esses campos vêm vazios ou conflitantes.

**Impacto:** comportamentos diferentes entre `400`, `404` e `500`, ou exposição acidental de texto técnico em `500`.

**Recomendação:** definir no desenho técnico uma política determinística — por exemplo, mensagens locais para `500`, uso seletivo de `message` para estados conhecidos e `errors[]` associado ao campo apenas quando seguro.

### 3. Restrições de schema não puderam ser revalidadas

Sem acesso ao `/v3/api-docs`, não foi possível confirmar `required`, nulabilidade, formatos, exemplos, limites de comprimento do parâmetro `cep`, content types e possíveis respostas adicionais declaradas pelo OpenAPI.

**Impacto:** os modelos frontend podem assumir obrigatoriedade ou nulabilidade diferente da API, especialmente nos campos opcionais de endereço.

**Recomendação:** repetir a reconciliação quando a API estiver ativa ou versionar/exportar o JSON OpenAPI junto aos insumos do projeto.

## Conflitos ou distorções materiais

Nenhum conflito material foi encontrado entre o contrato preservado, o PRD e o addendum. As lacunas acima dizem respeito à precisão operacional do envelope e à impossibilidade de revalidar detalhes do schema ao vivo; não exigem mudança de escopo do produto.

## Veredito

**Aprovado com ressalvas menores.** O contrato principal está representado de forma coerente. Antes da implementação, convém tornar explícita a validação semântica do envelope de sucesso e a política de mensagens de erro; a fonte OpenAPI deve ser reconsultada assim que estiver disponível.
