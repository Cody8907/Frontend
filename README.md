# Aether AI - Next-Gen Autonomous Data Automation Platform

A premium, high-converting, and responsive single-page landing page built for the Phase 1 Official Speed Run competition. This project has been engineered with a strict focus on layout integrity, motion performance, and state isolation constraints.

## Tech Stack & Architecture
- **Structure**: Semantic HTML5 DOM layout (`<header>`, `<main>`, `<section>`, `<footer>`, proper heading hierarchy, ARIA attributes).
- **Styling**: Vanilla CSS3 using custom design tokens matching the strict competition color palette and typography rules.
- **Logic**: Vanilla JavaScript for performance optimization, ensuring the initial load and preloader orchestrate in **under 300ms** (well within the 500ms TTI cap).
- **Dependencies**: **Zero external dependencies** (no React/Next.js overhead, no tailwind build processes, and no external UI or animation libraries like Framer Motion or Radix). All components and animations are coded from scratch.

---

## Key Features

### 1. Matrix-Driven Pricing & Performance-Isolated Switcher
- **Multi-Dimensional Pricing Matrix**: Computes monthly prices dynamically on the client based on:
  - Base tier rates (Developer: $19, Pro: $49, Enterprise: $149)
  - Selected billing currency: USD ($), EUR (€), INR (₹)
  - Billing cycle: Monthly, Annual (applies a flat 20% discount multiplier)
  - Regional purchasing power tariff variables (INR Multiplier: 0.40, EUR Multiplier: 0.95, USD Multiplier: 1.0)
- **Isolated DOM Updates**: Changing the currency dropdown or billing toggle updates **only the targeted leaf text nodes** containing the price strings. No global state framework re-renders occur, preventing parent component reflow.

### 2. Bento-to-Accordion Wrapper with State Persistence
- **Bento Grid (Desktop)**: Core platform capabilities are arranged in a 3-column asymmetric Bento Grid layout with hover active states.
- **Accordion (Mobile)**: Below `768px` viewport width, the grid refactors into a collapsible, touch-friendly accordion stack.
- **WAAPI Transitions**: Accordion panel slide transitions are animated using the hardware-accelerated, native **Web Animations API (WAAPI)** (no external JS animation frameworks).
- **Context Lock**: On viewport resize, the active card index context is programmatically transferred. Hovering over a card on desktop keeps it expanded in mobile accordion mode when resized; clicking an accordion panel on mobile highlights it on desktop when resized.

---

## Design System Tokens

### Font Families
- **Headers & Code Blocks**: `'JetBrains Mono', monospace`
- **Body & UI Elements**: `'Inter', sans-serif`

### Color Palette
- **Arctic Powder**: `#F1F6F4` (Primary text)
- **Forsythia**: `#FFC801` (Brand accent, active icons)
- **Nocturnal Expedition**: `#114C5A` (Secondary accent, container backgrounds)
- **Mystic Mint**: `#D9E8E2` (Muted text, borders)
- **Deep Saffron**: `#FF9932` (Alert accents, highlights)
- **Oceanic Noir**: `#172B36` (Main dark page background)

---

## Getting Started

### Local Setup
Since this is a lightweight static site, you can run it without any package installations:
1. Double-click the `index.html` file to open it directly in any modern browser, or
2. Run a simple local static server using Python:
   ```bash
   python -m http.server 8000
   ```
   Then navigate to `http://localhost:8000`.

### Folder Structure
```
ai-data-platform/
├── index.html          # HTML entry point (Semantic DOM + SEO Metadata)
├── css/
│   └── style.css       # Main stylesheet (Design tokens, animations, media queries)
├── js/
│   ├── main.js         # Core layout, Bento-Accordion transitions, resize handler
│   └── pricing.js      # Pricing calculations and isolated DOM updater
└── assets/
    ├── svgs/           # Project SVG icons (copied from assets drive)
    └── images/         # Generated assets (OG images, etc.)
```
