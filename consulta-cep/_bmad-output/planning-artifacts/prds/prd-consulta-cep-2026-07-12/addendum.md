# Addendum técnico e visual — Consulta CEP

Este addendum preserva decisões de implementação e referências que não pertencem ao corpo orientado a capacidades do PRD.

## Contrato observado do BFF

- Base local observada: `http://localhost:8080`
- Operação: `GET /api/v1/address`
- Query obrigatória: `cep` (`string`)
- `200`: `GetAddressResponse`, com `succeeded`, `message` e `data`
- `data`: `cep`, `logradouro`, `complemento`, `bairro`, `localidade`, `uf`, `ibge`, `gia`, `ddd` e `siafi`
- `400`, `404`, `500`: `NotificationMessagesResponse`, com `succeeded`, `message` e lista `errors` (`key`, `message`)
- A interface exibe o CEP com máscara, mas envia ao BFF somente os oito dígitos.
- O frontend só reconhece sucesso quando recebe HTTP `200`, `succeeded === true` e `data` válido.
- Para falhas, prioriza uma mensagem segura e acionável de `errors[].message`, depois `message` e, por fim, fallback local correspondente ao estado HTTP.

## Direção visual

- Glassmorphism moderno como linguagem dominante, sujeito à aprovação de Leo no protótipo.
- Tema adaptável à preferência clara/escura do sistema.
- Superfícies translúcidas, blur e gradientes são recursos estéticos; conteúdo, controles, foco e mensagens críticas precisam manter contraste independente do fundo.
- Prever fallback opaco e preferência por movimento reduzido.

## Referências de pesquisa

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- [W3C Forms Tutorial](https://www.w3.org/WAI/tutorials/forms/)
- [W3C — Validating Input](https://www.w3.org/WAI/tutorials/forms/validation/)
- [Padrão Digital de Governo — Formulários](https://www.gov.br/ds/padroes/design/formulario)
- [Interaction Design Foundation — Glassmorphism](https://www.interaction-design.org/literature/topics/glassmorphism)
