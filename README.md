# Liliane Santos — Psicóloga

Landing page institucional para **Liliane Santos** (CRP 06/187311),
psicóloga especializada em **psicoterapia infantojuvenil, orientação
parental e avaliação neuropsicológica**.

Site de página única, construído com **HTML5 + CSS3 + JavaScript
puro** — sem frameworks, sem build step. Basta abrir o `index.html`.

---

## ✨ Seções

A página segue uma única ordem, de cima para baixo:

| # | Seção | O que mostra |
|---|-------|---------------|
| 1 | **Header** | Logo, navegação com indicador animado e CTA |
| 2 | **Hero** | Apresentação, foto principal e chamada de ação |
| 3 | **Agendar Triagem** | Convite direto para marcar uma triagem inicial |
| 4 | **Especialidades** | 4 áreas de atuação, com atalhos rápidos + detalhamento de cada uma |
| 5 | **Sobre** | Trajetória e apresentação da profissional |
| 6 | **Perguntas Frequentes** | Accordion com dúvidas comuns |
| 7 | **Depoimentos** | Carrossel com avaliações reais do Google |
| 8 | **Localização** | Endereço do consultório e fotos do espaço |
| 9 | **Contato** | WhatsApp, e-mail e Instagram |
| 10 | **Footer** | Links de navegação e informações institucionais |

---

## 🎨 Identidade visual

- **Títulos:** [Cormorant Garamond](https://fonts.google.com/specimen/Cormorant+Garamond) (serifada, elegante) e [Poppins](https://fonts.google.com/specimen/Poppins) (para navegação e destaques)
- **Textos:** [Cardo](https://fonts.google.com/specimen/Cardo) (serifada, alta legibilidade)
- **Paleta:** tons terrosos — laranja queimado (`--color-primary`), oliva (`--color-secondary`) e off-white quente (`--color-bg-alt`) — transmitindo acolhimento sem perder sobriedade
- **Decorações:** formas orgânicas, blobs e ilustrações line-art (folhas, flores, sofá), sempre em camada própria e separadas do conteúdo
- **Referências de UI/UX:** Apple, Stripe, Linear, Framer, Cuberto — espaçamento generoso, hierarquia clara e ruído visual mínimo

---

## 📁 Estrutura do projeto

```
├── index.html                  # página única, todas as seções
├── assets/
│   ├── css/                    # um arquivo por componente/seção
│   │   ├── variables.css       # tokens de cor, espaçamento, tipografia
│   │   ├── base.css            # reset e estilos globais
│   │   ├── buttons.css
│   │   ├── navigation.css
│   │   ├── header.css
│   │   ├── hero.css
│   │   ├── screening.css       # "Agendar Triagem"
│   │   ├── specialties.css
│   │   ├── about.css
│   │   ├── faq.css
│   │   ├── testimonials.css
│   │   ├── location.css
│   │   ├── contact.css
│   │   └── footer.css
│   ├── js/
│   │   └── main.js             # navegação, scroll suave, accordion, carrossel
│   ├── images/                 # fotos e ilustrações decorativas
│   ├── icons/                  # favicons
│   └── fonts/
└── CLAUDE.md                   # guia de arquitetura e padrões de código
```

Cada seção é um componente independente: HTML cuida da estrutura e do
significado, CSS cuida de todo o visual, e classes seguem nomenclatura
descritiva por componente (ex.: `hero-content`, `specialty-visual`,
`faq-item`). Detalhes completos dos princípios de arquitetura estão em
[`CLAUDE.md`](./CLAUDE.md).

---

## 🚀 Como rodar localmente

Não há dependências nem build. Basta abrir o arquivo direto no
navegador:

```bash
# Windows
start index.html

# macOS
open index.html
```

Ou, se preferir servir por HTTP (recomendado para testar em diferentes
dispositivos na mesma rede):

```bash
python -m http.server 8000
# depois acesse http://localhost:8000
```

---

## 📱 Responsividade

Construído **mobile first**: a mesma estrutura HTML atende desktop e
mobile, com media queries ajustando layout, espaçamento e decorações
(algumas ilustrações só aparecem a partir de telas maiores, para manter
o mobile limpo).
