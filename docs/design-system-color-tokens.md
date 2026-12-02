# Design System — Tokens de cores

## Paleta semântica

| Token | Hex | Uso principal |
| --- | --- | --- |
| `primary` | `#AF1B1B` | CTA, botão primário e destaque de alta prioridade |
| `primary-hover` | `#8E1515` | Hover, pressed e foco de elementos primários |
| `primary-soft` | `#FDF2F2` | Seleção, estado ativo e container de apoio |
| `neutral-dark` | `#1A1D20` | Títulos e texto principal |
| `neutral-medium` | `#5A6065` | Rótulos, placeholders e texto auxiliar |
| `border` | `#E2E8F0` | Bordas, divisores e contornos |
| `surface` | `#F8FAFC` | Cards, tabelas e agrupamentos secundários |
| `background` | `#FFFFFF` | Fundo principal |
| `success` | `#16A34A` | Confirmação e conclusão |
| `warning` | `#D97706` | Atenção e pendência |
| `info` | `#2563EB` | Informação contextual |

## Hierarquia 60–30–10

- **60% — neutros claros:** `background`, `surface`, `border` e espaços vazios.
- **30% — estrutura:** `neutral-dark` e `neutral-medium` para conteúdo, navegação e hierarquia tipográfica.
- **10% — atenção:** `primary` somente para ações importantes, seleção e indicadores relevantes.

Não usar vermelho primário como decoração extensa ou fundo de grandes áreas. Em uma mesma região, priorizar apenas um CTA primário. Ações secundárias devem usar fundo transparente, borda neutra e texto escuro.

## Estados e acessibilidade

- Botão primário: `bg-primary text-on-primary hover:bg-primary-hover`.
- Botão secundário: `border-border bg-background text-neutral-dark hover:bg-primary-soft`.
- Item selecionado: `bg-primary-soft text-primary`.
- Inputs: `border-border`, com foco em `primary-hover` e anel de foco visível.
- Feedback: combinar `success`, `warning` ou `info` com seus respectivos tokens `*-soft`; nunca comunicar estado apenas pela cor.
- Para texto corrido, usar `neutral-dark` ou `neutral-medium`. As cores funcionais devem ficar em ícones, bordas, badges e títulos curtos.

## API Tailwind CSS

Os tokens estão registrados em `src/app/globals.css` por meio de `@theme inline` e podem ser usados diretamente:

```tsx
<button className="bg-primary text-on-primary hover:bg-primary-hover">
  Salvar
</button>

<div className="border border-border bg-surface text-neutral-dark" />
<p className="text-neutral-medium" />
<span className="bg-success-soft text-success">Concluído</span>
<span className="bg-warning-soft text-warning">Pendente</span>
<span className="bg-info-soft text-info">Informação</span>
```

Aliases legados (`text`, `text-muted`, `surface-soft`, `background-muted`, `secondary` e `accent`) permanecem disponíveis para preservar compatibilidade durante a adoção gradual do Design System.

## DaisyUI

O tema claro `gestao-administrativa` é carregado globalmente no `RootLayout`. Para novos componentes, priorize a API semântica do DaisyUI:

```tsx
<button className="btn btn-primary">Salvar</button>
<section className="card border border-base-300 bg-base-200" />
<p className="text-neutral">Conteúdo principal</p>
<p className="text-secondary">Descrição auxiliar</p>
<div role="status" className="alert alert-success">Processado</div>
```

Primitivas reutilizáveis estão disponíveis em `@/components/ui`. Use-as antes de repetir combinações de classes para botões, cards, alertas e confirmações. A migração das telas existentes deve ser incremental para reduzir regressões visuais.
