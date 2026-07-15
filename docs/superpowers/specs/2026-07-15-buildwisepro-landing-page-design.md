# BuildWisePro Landing Page — Design Spec

Date: 2026-07-15
Status: Approved for planning

## 1. Goal

Build a bilingual (en-US default, pt-BR secondary), premium, conversion-focused landing page for BuildWisePro — a SaaS for construction and HVAC contractors (US market) — driving visitors to a 14-day free trial signup. Single-page application, no backend, static build.

## 2. Sources of truth

- `../../../buildwisepro-landing-page-copy-pt.md` — approved pt-BR copy (source language; en-US is a localized adaptation, not a literal translation).
- `../../../BuildWisePro_Brand_System.md` — color/type/logo tokens extracted from the official brand book.
- `../../../BWP - BrandBook Final/SVG/` and `/PNG/` — real logo assets (`Complete_Logo`, `Icon_1/2/3`, `Monogram`, `Monogram_Black`, `Monogram_White`, `Chevron_1/2/3`).
- The full section-by-section template provided by the user (colors, typography, premium features, global/copy/responsiveness rules, execution logic, `LandingPageContent` TypeScript interface, `shouldRenderSection` conditional-hiding helper) — authoritative for every rule not restated here.

## 3. Section inventory (final)

Rendered, in order:

1. Hero
2. Problema (Problem)
3. Solução (Solution)
4. Como Funciona + Produto (How It Works, 4 steps)
5. Para Quem É (Built For)
6. Benefícios (Key Benefits)
7. Segurança e Confiabilidade (Security & Reliability)
8. Comparação (Old Way vs BuildWisePro)
9. Oferta e Preço (Pricing)
10. FAQ
11. CTA Final

**Removed:** Prova Social (Social Proof). No real testimonials, client logos, or aggregate metrics exist. Per the template's own rule ("conteúdo não confirmado: ocultar completamente"), this section is fully omitted — not rendered empty, not stubbed. The mid-page CTA that was anchored to Social Proof is dropped; Hero and CTA Final remain the two conversion points, plus the secondary CTA already specified at the end of "Como Funciona".

Background alternation (dark/light) is recalculated across the shortened section list so there's no visual seam where Social Proof used to sit (Benefícios, light, flows directly into Segurança, dark).

## 4. Content resolution per section (confirmed vs. hidden)

| Section | Placeholder in source copy | Resolution |
|---|---|---|
| Problema | Fabricated stats (6 tabs, 3–5 day delay, 1-in-4 unpaid) | Replaced with a direct rhetorical question to the reader ("Quantas abas você tem abertas agora só pra fechar um serviço?" / EN equivalent). No invented numbers rendered. |
| Prova Social | Entire section (testimonials, logos, aggregate metric) | Section omitted entirely. |
| Segurança | E2E encryption, daily automatic backup, PCI-DSS via PayPal/Stripe | **Kept as written** — user confirmed these claims are true. No hedging language added. |
| FAQ | Q5 (data import), Q6 (multi-company), Q7 (state taxes), Q10 (plan changes) | Hidden. Only the 6 confirmed Q&As render (card requirement, cancellation, seat count, mobile use, security, onboarding/training). |
| Como Funciona / Hero / Solução | `[Screenshot: ...]` placeholders — no real product screenshots exist anywhere in the project folders | Replaced with illustrative UI mockups built in React/CSS (see §7). Not photographic, not claiming to be real captures. |

No `[PLACEHOLDER]` text, empty section shells, or fabricated data ship in the build.

## 5. Design tokens (from Brand System)

```
color.primary      #FF6501   (CTAs, icons, badges, highlights — never body text)
color.primary-hover #E95800
color.secondary    #F7D8C4   (soft accent blocks/quotes)
color.bg           #F4F5F7   (light sections, cards)
color.bg-alt       #1A1A1C   (dark sections, hero, footer)
color.bg-deep      #141416   (dark text-block variant)
color.text         #1A1A1C   (on light)
color.text-sec     #333333   (secondary text on light)
color.text-light   #F4F5F7   (on dark)
color.border       #E2E2E4
color.alert        #DC2626

font.heading  Poppins  500/600/700/800
font.body     Inter    400
icons         Lucide Icons (product-feature icons); brand SVGs (logo, icon, monogram) used only as decorative/brand marks, never swapped in as functional icons
```

Radius tokens: cards 16px, buttons 10–12px, inputs 10px, badges pill.

## 6. Architecture

- **Stack:** Vite + React + TypeScript + Tailwind CSS + Framer Motion + Radix UI.
- **Rendering:** fully static SPA, no backend, no forms that submit anywhere real (CTA buttons link to the trial signup flow — exact destination URL to be confirmed before final wiring; placeholder `#` or `/signup` anchor until provided).
- **Language:** single component tree, no route split (`/en`, `/pt` not used — template allows either; SPA state chosen for simplicity since there's no SEO-indexed multi-route requirement stated). `en-US` is the default. Browser language detected once on first visit only; after that, `localStorage` persists the explicit or detected choice. Switching language is instant (no reload), updates `<html lang>`, and updates `<title>`/meta description for the active locale.
- **Content model:** typed dictionary matching the `LandingPageContent` interface from the template (hero, problem, solution, howItWorks, builtFor, benefits, security, comparison, pricing, faq, finalCta — `socialProof` field typed but unused/omitted from render). Two files: `src/content/en-US.ts`, `src/content/pt-BR.ts`. One component tree consumes whichever dictionary is active — no duplicated components per language.
- **Conditional rendering:** the `shouldRenderSection` helper from the template is kept in `src/lib` for any future re-introduction of Social Proof or other data-dependent blocks, even though nothing currently depends on it (Security is now static/confirmed content, not conditionally gated).

### Folder structure

```
src/
  components/
    layout/          (Header, Footer, LanguageSwitcher shell)
    sections/         (one component per section, matches §3 order)
    ui/                (Button, Card, Accordion, Badge, Tabs — Radix-based primitives)
    language-switcher/
  content/
    en-US.ts
    pt-BR.ts
  hooks/               (useLocale, useReducedMotion helper if needed)
  lib/                 (shouldRenderSection, cn/classnames helper)
  styles/              (Tailwind entry, custom scrollbar CSS, font-face/preload)
  types/               (LandingPageContent + Locale types)
  assets/
    logo/              (copied from BWP - BrandBook Final: Complete_Logo.svg, Icon_1.svg, Monogram.svg, etc.)
```

## 7. Illustrative product mockups

No real screenshots exist. Each of the 4 "Como Funciona" steps, the Hero mockup, and the Solution section's central visual are built as **stylized UI compositions** — React components styled with Tailwind to suggest a budget screen, an e-signature screen, an invoice/payment screen, and a calendar/schedule screen. They read clearly as illustrative brand-colored mockups (rounded cards, abstracted list rows, mock buttons/labels in the target language), not as photographic captures or fabricated screenshots claiming to be the real product UI. Framer Motion handles the transition between steps (motion layout / crossfade), consistent with the template's "Motion Layout" premium feature.

## 8. Accessibility & performance

- WCAG AA contrast, visible keyboard focus on every interactive element, all CTAs implement default/hover/focus/active/loading/disabled states.
- `prefers-reduced-motion` disables/reduces all ambient motion, scroll-linked effects, and layout-transition amplitude.
- Radix UI powers Accordion (FAQ), Tabs (How It Works, if tabbed), and any dialog/menu needs — gives accessible primitives for free.
- Lazy-load below-the-fold sections' heavier assets; code-split where natural (e.g., FAQ accordion content).
- Custom scrollbar (≤10px, `#FF6501` thumb) with a native-scrollbar fallback.

## 9. Out of scope for this build

- Backend/API integration, real payment/trial signup flow (CTA destination is a placeholder link pending the real signup URL).
- Social Proof section (no content to render).
- Deployment — build runs and is reviewed locally (`npm run dev`); no Vercel deploy in this pass.
- Any FAQ/security claim not already confirmed in §4.

## 10. Validation before hand-off

Before calling this done: both locales render correctly with no mixed-language leakage, no `[PLACEHOLDER]` or empty section gaps, responsive check at mobile/tablet/desktop breakpoints (sm/md/lg/xl/2xl), keyboard navigation through header nav + language switcher + accordion + CTAs, contrast spot-check on dark and light sections, and a check that removing Social Proof left no orphaned mid-page CTA or broken background-alternation seam.
