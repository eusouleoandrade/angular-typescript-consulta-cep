---
name: Consulta CEP
description: Interface interna futurista e legível para consultar endereços em uma única tela glass responsiva.
status: draft
created: '2026-07-12'
updated: '2026-07-12'
sources:
  - '../../prds/prd-consulta-cep-2026-07-12/prd.md'
  - '../../prds/prd-consulta-cep-2026-07-12/addendum.md'
colors:
  canvas-light: '#EAF3FF'
  canvas-dark: '#07111F'
  glass-light: '#FFFFFFCC'
  glass-dark: '#122238CC'
  glass-border-light: '#FFFFFFE6'
  glass-border-dark: '#B9D8FF3D'
  text-primary-light: '#10233D'
  text-primary-dark: '#F5F9FF'
  text-secondary-light: '#405873'
  text-secondary-dark: '#B7C8DA'
  accent-light: '#0066CC'
  accent-dark: '#6AB8FF'
  on-accent-light: '#FFFFFF'
  on-accent-dark: '#061526'
  focus-light: '#004E9E'
  focus-dark: '#A8D5FF'
  success-light: '#087A55'
  success-dark: '#62D7AB'
  error-light: '#B42318'
  error-dark: '#FF9A91'
  ambient-cyan: '#47D7FF'
  ambient-violet: '#806BFF'
typography:
  display:
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif'
    fontSize: 40px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.03em
  display-mobile:
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif'
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.15'
    letterSpacing: -0.025em
  heading:
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif'
    fontSize: 20px
    fontWeight: '650'
    lineHeight: '1.3'
  body:
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif'
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  label:
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif'
    fontSize: 14px
    fontWeight: '600'
    lineHeight: '1.4'
  meta:
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif'
    fontSize: 13px
    fontWeight: '450'
    lineHeight: '1.4'
rounded:
  sm: 10px
  md: 16px
  lg: 24px
  xl: 32px
  full: 9999px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '5': 24px
  '6': 32px
  '7': 48px
  mobile-margin: 16px
  desktop-margin: 32px
components:
  brand-mark:
    foreground-light: '{colors.text-primary-light}'
    foreground-dark: '{colors.text-primary-dark}'
    typography: '{typography.label}'
  live-background:
    base-light: '{colors.canvas-light}'
    base-dark: '{colors.canvas-dark}'
    glow-primary: '{colors.ambient-cyan}'
    glow-secondary: '{colors.ambient-violet}'
  search-panel:
    background-light: '{colors.glass-light}'
    background-dark: '{colors.glass-dark}'
    border-light: '{colors.glass-border-light}'
    border-dark: '{colors.glass-border-dark}'
    radius: '{rounded.xl}'
  cep-field:
    radius: '{rounded.md}'
    text-light: '{colors.text-primary-light}'
    text-dark: '{colors.text-primary-dark}'
    focus-light: '{colors.focus-light}'
    focus-dark: '{colors.focus-dark}'
  primary-action:
    material: 'liquid-glass'
    background-light: 'linear-gradient(135deg, #249DFF, #065ED3 53%, #4649DC)'
    background-dark: 'linear-gradient(135deg, #6AB8FF, #287FD8 53%, #7376FF)'
    foreground-light: '{colors.on-accent-light}'
    foreground-dark: '{colors.on-accent-dark}'
    radius: '{rounded.md}'
  status-panel:
    background-light: '{colors.glass-light}'
    background-dark: '{colors.glass-dark}'
    error-light: '{colors.error-light}'
    error-dark: '{colors.error-dark}'
    radius: '{rounded.md}'
  address-card:
    background-light: '{colors.glass-light}'
    background-dark: '{colors.glass-dark}'
    border-light: '{colors.glass-border-light}'
    border-dark: '{colors.glass-border-dark}'
    radius: '{rounded.lg}'
  copy-action:
    foreground-light: '{colors.accent-light}'
    foreground-dark: '{colors.accent-dark}'
    radius: '{rounded.md}'
    material: 'glass-capsule'
  new-query-action:
    foreground-light: '{colors.text-primary-light}'
    foreground-dark: '{colors.text-primary-dark}'
    radius: '{rounded.md}'
    material: 'glass-capsule'
  technical-details-disclosure:
    foreground-light: '{colors.text-secondary-light}'
    foreground-dark: '{colors.text-secondary-dark}'
    radius: '{rounded.sm}'
---

## Brand & Style

Consulta CEP combina precisão operacional com uma atmosfera tecnológica leve. A marca usa um símbolo abstrato formado por um pino de localização atravessado por duas linhas de endereço; o nome aparece sem slogan. A referência é a clareza e a materialidade do glass do iPhone, sem copiar ativos, ícones ou composição proprietária da Apple.

O futurismo vem de profundidade, luz ambiente e movimento lento — não de neon agressivo ou ornamentação gamer. A informação sempre parece estar sobre uma placa de vidro estável, enquanto o fundo permanece vivo e discreto.

## Colors

Azul é a cor de ação e confiança. `{colors.accent-light}` e `{colors.accent-dark}` identificam apenas ações e confirmações interativas. Ciano e violeta ficam restritos ao fundo ambiente; nunca carregam significado de estado.

Os pares de canvas, glass, texto, borda, foco, sucesso e erro mudam com `prefers-color-scheme`. As combinações texto/canvas, texto/glass e botão primário devem atingir WCAG 2.2 AA. Glass é uma melhoria progressiva: se `backdrop-filter` não existir ou o contraste cair, usar a mesma cor de glass em composição opaca.

Erro e sucesso sempre combinam cor com texto. Não colocar texto diretamente sobre os glows.

## Typography

A família é Inter com fallback para a pilha de sistema, preservando o caráter limpo e próximo de interfaces Apple sem depender de uma fonte proprietária. O título usa `{typography.display}` no desktop e `{typography.display-mobile}` no celular; conteúdo usa `{typography.body}`, labels `{typography.label}` e metadados `{typography.meta}`.

Não usar caixa alta em frases, fontes monoespaçadas para o CEP ou pesos finos sobre vidro. Zoom de 200% não pode truncar conteúdo nem esconder ações.

## Layout & Spacing

No desktop, a composição Orbit divide o canvas de forma assimétrica: marca, contexto e busca ficam na zona esquerda compacta; o resultado ocupa a zona direita, mais ampla e protagonista. No celular, as zonas retornam ao fluxo vertical com busca primeiro e resultado abaixo. O conteúdo usa margem `{spacing.mobile-margin}` no celular e `{spacing.desktop-margin}` no desktop.

A escala 4/8/12/16/24/32/48 organiza proximidade. As duas zonas existem apenas quando busca e resultado estão visíveis; não formam navegação ou surfaces distintas. Em telas estreitas, ações empilham e ocupam a largura disponível.

## Elevation & Depth

O fundo contém dois glows grandes, desfocados e de movimento lento. Vidro usa blur moderado (alvo de 24px), saturação contida, borda clara de 1px e sombra ambiente ampla e pouco opaca. Apenas o painel principal e o cartão de resultado recebem elevação; controles internos dependem de contraste e borda.

Entrada do painel: fade + deslocamento vertical curto. Mudanças de estado: crossfade e leve mudança de escala. Hover/press responde em até 150ms. Com `prefers-reduced-motion: reduce`, remover deslocamento, escala e movimento dos glows; manter apenas transições instantâneas ou fades curtos.

## Shapes

Containers usam `{rounded.lg}` ou `{rounded.xl}` para a materialidade suave do vidro. Campos e botões usam `{rounded.md}`; pequenos agrupamentos usam `{rounded.sm}`. Pills ficam reservadas a indicadores compactos, não a painéis ou botões principais.

## Components

| Componente | Especificação visual |
|---|---|
| Brand Mark | Símbolo abstrato + “Consulta CEP”, uma cor, alto contraste, sem tagline; tokens `{components.brand-mark}`. |
| Live Background | Canvas adaptável com dois glows ciano/violeta de baixa opacidade; nunca atrás de texto sem uma superfície; tokens `{components.live-background}`. |
| Search Panel | Placa glass principal, padding `{spacing.6}` desktop / `{spacing.5}` mobile, borda de 1px, blur com fallback opaco; tokens `{components.search-panel}`. |
| CEP Field | Label persistente, texto de 16px mínimo, área interativa mínima 44×44px, máscara `00000-000`; foco com contorno de 2px e offset; tokens `{components.cep-field}`. |
| Primary Action | CTA liquid-glass, altura mínima 48px, texto de 14px, ícone de busca, highlight óptico, borda espectral sutil e profundidade dominante; hover eleva, press comprime e foco usa contorno independente; spinner não muda largura; tokens `{components.primary-action}`. |
| Status Panel | Mensagem textual compacta para validação, não encontrado e falha; ícone é complementar; tokens `{components.status-panel}`. |
| Address Card | Hierarquia logradouro → complemento quando disponível → bairro/localidade/UF → CEP, sem linhas vazias; ações separadas do conteúdo; tokens `{components.address-card}`. |
| Copy Action | Cápsula glass secundária, texto de 14px e ícone vetorial; confirmação muda o rótulo sem depender do ícone; tokens `{components.copy-action}`. |
| New Query Action | Cápsula glass neutra com ícone vetorial e peso visual abaixo de copiar; tokens `{components.new-query-action}`. |
| Technical Details Disclosure | Controle glass discreto para IBGE, GIA, DDD e SIAFI, com chevron, texto de 14px e foco visível; tokens `{components.technical-details-disclosure}`. |

## Do's and Don'ts

| Faça | Não faça |
|---|---|
| Use glass como camada, mantendo contraste independente do fundo | Coloque texto diretamente sobre glows ou fotografia |
| Mantenha uma única ação primária por estado | Transforme todas as ações em botões preenchidos |
| Use movimento para continuidade e resposta | Anime continuamente conteúdo, campo ou mensagens |
| Preserve o CEP digitado durante erros | Limpe o formulário após falha |
| Mostre foco por contorno de alto contraste | Dependa de brilho, blur ou cor isolada para foco |
| Use ícones simples e familiares como apoio | Copie símbolos, ativos ou layouts proprietários da Apple |

→ Referência visual aprovada: `mockups/key-consulta-orbit-modern-buttons.html`. Os spines vencem em caso de conflito com o mock.
