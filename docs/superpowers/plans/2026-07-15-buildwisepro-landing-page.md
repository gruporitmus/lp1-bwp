# BuildWisePro Landing Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the bilingual (en-US default, pt-BR secondary) BuildWisePro landing page as a static React SPA, per `docs/superpowers/specs/2026-07-15-buildwisepro-landing-page-design.md`.

**Architecture:** Vite + React + TypeScript SPA. One component tree, no routing. A `LocaleProvider` (React Context) holds the active locale and exposes the matching typed content dictionary (`en-US.ts` / `pt-BR.ts`); every section component reads copy from that dictionary — no per-language component duplication. Radix UI backs the accordion; Framer Motion (wrapped in one root-level `MotionConfig reducedMotion="user"`) handles entrance/reveal animation and automatically honors `prefers-reduced-motion` without per-component logic. Product screenshots don't exist, so "how it works" and hero visuals are illustrative mockups built from styled `div`s, not images.

**Tech Stack:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Radix UI (`react-accordion`), Lucide React icons, Vitest + Testing Library for the two pieces of real logic (locale resolution, conditional-section helper).

**Testing approach:** This is a presentational marketing page — most components are pure content-to-markup mappings with no branching logic, so per the project's TDD guidance the meaningful place for red/green unit tests is the two files that actually branch: `shouldRenderSection` (pure function) and `LocaleContext` (persistence/detection logic). Every other task is verified by `npm run build` (TypeScript must compile, Vite must bundle) and, in the final task, a real browser walkthrough. Don't add speculative unit tests for components that only render props — there's no behavior to assert beyond "the build compiles."

---

## Task 1: Project scaffold and tooling

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `tsconfig.app.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `tailwind.config.ts`
- Create: `postcss.config.js`
- Create: `index.html`
- Create: `.gitignore`
- Create: `src/index.css`
- Create: `src/vite-env.d.ts`
- Create: `src/test/setup.ts`
- Create: `src/main.tsx` (temporary placeholder, replaced in Task 22)

- [ ] **Step 1: Write `package.json`**

```json
{
  "name": "buildwisepro-landing-page",
  "private": true,
  "version": "0.0.1",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest",
    "typecheck": "tsc -b"
  },
  "dependencies": {
    "@radix-ui/react-accordion": "^1.2.1",
    "clsx": "^2.1.1",
    "framer-motion": "^11.11.0",
    "lucide-react": "^0.454.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.5.0",
    "@testing-library/react": "^16.0.1",
    "@types/react": "^18.3.11",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.2",
    "autoprefixer": "^10.4.20",
    "jsdom": "^25.0.1",
    "postcss": "^8.4.47",
    "tailwindcss": "^3.4.13",
    "typescript": "^5.6.2",
    "vite": "^5.4.8",
    "vitest": "^2.1.2"
  }
}
```

- [ ] **Step 2: Write `tsconfig.json`**

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

- [ ] **Step 3: Write `tsconfig.app.json`**

```json
{
  "compilerOptions": {
    "composite": true,
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "types": ["vitest/globals", "@testing-library/jest-dom"]
  },
  "include": ["src"]
}
```

- [ ] **Step 4: Write `tsconfig.node.json`**

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 5: Write `vite.config.ts`**

```ts
/// <reference types="vitest" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    globals: true,
  },
});
```

- [ ] **Step 6: Write `tailwind.config.ts`**

```ts
import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#FF6501", hover: "#E95800" },
        secondary: "#F7D8C4",
        surface: { DEFAULT: "#F4F5F7", deep: "#141416" },
        ink: { DEFAULT: "#1A1A1C", sec: "#333333" },
        border: "#E2E2E4",
        alert: "#DC2626",
      },
      fontFamily: {
        heading: ["Poppins", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
      borderRadius: {
        card: "16px",
        btn: "12px",
        input: "10px",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0) translateX(0)" },
          "50%": { transform: "translateY(-16px) translateX(8px)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 250ms ease-out",
        "accordion-up": "accordion-up 250ms ease-out",
        float: "float 8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
```

- [ ] **Step 7: Write `postcss.config.js`**

```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

- [ ] **Step 8: Write `index.html`**

```html
<!doctype html>
<html lang="en-US">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta
      name="description"
      content="BuildWisePro — estimates, invoicing, and payments in one place."
    />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400&family=Poppins:wght@500;600;700;800&display=swap"
      rel="stylesheet"
    />
    <title>BuildWisePro</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 9: Write `.gitignore`**

```
node_modules
dist
.DS_Store
*.tsbuildinfo
```

- [ ] **Step 10: Write `src/index.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

html {
  scroll-behavior: smooth;
}

body {
  @apply bg-surface font-body text-ink antialiased;
  overflow-x: hidden;
}

::selection {
  background-color: #ff6501;
  color: #1a1a1c;
}

* {
  scrollbar-width: thin;
  scrollbar-color: #ff6501 transparent;
}

*::-webkit-scrollbar {
  width: 10px;
}

*::-webkit-scrollbar-track {
  background: transparent;
}

*::-webkit-scrollbar-thumb {
  background-color: #ff6501;
  border-radius: 9999px;
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }

  *,
  *::before,
  *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
  }
}
```

- [ ] **Step 11: Write `src/vite-env.d.ts`**

```ts
/// <reference types="vite/client" />
```

- [ ] **Step 12: Write `src/test/setup.ts`**

```ts
import "@testing-library/jest-dom";
```

- [ ] **Step 13: Write temporary `src/main.tsx`**

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <div className="p-8 font-heading text-2xl text-ink">BuildWisePro — scaffold OK</div>
  </StrictMode>
);
```

- [ ] **Step 14: Install dependencies**

Run: `npm install`
Expected: completes without error, creates `node_modules/` and `package-lock.json`.

- [ ] **Step 15: Verify the build**

Run: `npm run build`
Expected: `tsc -b` reports no errors, then Vite prints `✓ built in ...` and creates `dist/`.

- [ ] **Step 16: Commit**

```bash
git add package.json tsconfig.json tsconfig.app.json tsconfig.node.json vite.config.ts tailwind.config.ts postcss.config.js index.html .gitignore src/index.css src/vite-env.d.ts src/test/setup.ts src/main.tsx package-lock.json
git commit -m "chore: scaffold Vite + React + TypeScript + Tailwind project"
```

---

## Task 2: Content type definitions

**Files:**
- Create: `src/types/content.ts`

- [ ] **Step 1: Write the interface**

```ts
export type Locale = "en-US" | "pt-BR";

export interface HowItWorksStep {
  number: string;
  title: string;
  description: string;
  imageAlt: string;
}

export interface AudienceBlock {
  title: string;
  description: string;
}

export interface BenefitItem {
  title: string;
  description: string;
}

export interface ComparisonRow {
  label: string;
  oldWay: string;
  buildWisePro: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface NavItem {
  label: string;
  href: string;
}

export interface LandingPageContent {
  meta: {
    title: string;
    description: string;
  };
  chrome: {
    nav: NavItem[];
    logoAlt: string;
    languageSwitcherLabel: string;
    scrollHintLabel: string;
    footerTagline: string;
    footerRights: string;
  };
  hero: {
    headline: string;
    subheadline: string;
    primaryCta: string;
    microcopy: string;
    trustItems: string[];
  };
  problem: {
    eyebrow: string;
    title: string;
    body: string[];
    tools: string[];
    prompt: string;
  };
  solution: {
    eyebrow: string;
    title: string;
    body: string[];
  };
  howItWorks: {
    title: string;
    steps: HowItWorksStep[];
    secondaryCta: string;
  };
  builtFor: {
    title: string;
    audiences: AudienceBlock[];
  };
  benefits: {
    title: string;
    items: BenefitItem[];
  };
  security: {
    title: string;
    body: string;
    items: string[];
  };
  comparison: {
    title: string;
    oldWayLabel: string;
    buildWiseProLabel: string;
    rows: ComparisonRow[];
  };
  pricing: {
    title: string;
    planName: string;
    price: string;
    billingUnit: string;
    features: string[];
    cta: string;
    microcopy: string;
  };
  faq: {
    title: string;
    items: FaqItem[];
    secondaryCta: string;
  };
  finalCta: {
    title: string;
    body: string;
    cta: string;
    microcopy: string;
    trustItems: string[];
  };
}
```

- [ ] **Step 2: Verify it compiles**

Run: `npm run typecheck`
Expected: no errors (the file has no consumers yet, so this just confirms valid TypeScript syntax).

- [ ] **Step 3: Commit**

```bash
git add src/types/content.ts
git commit -m "feat: add LandingPageContent type definitions"
```

---

## Task 3: Library helpers — classnames, section-visibility, motion variants

**Files:**
- Create: `src/lib/cn.ts`
- Create: `src/lib/shouldRenderSection.ts`
- Create: `src/lib/shouldRenderSection.test.ts`
- Create: `src/lib/motion.ts`

- [ ] **Step 1: Write the failing test for `shouldRenderSection`**

```ts
import { describe, expect, it } from "vitest";
import { shouldRenderSection } from "./shouldRenderSection";

describe("shouldRenderSection", () => {
  it("returns false when the section is null or not an object", () => {
    expect(shouldRenderSection(null, ["title"])).toBe(false);
    expect(shouldRenderSection("text", ["title"])).toBe(false);
  });

  it("returns false when a required string field is empty or whitespace", () => {
    expect(shouldRenderSection({ title: "  " }, ["title"])).toBe(false);
  });

  it("returns false when a required array field is empty", () => {
    expect(shouldRenderSection({ items: [] }, ["items"])).toBe(false);
  });

  it("returns true when every required field is present and non-empty", () => {
    expect(
      shouldRenderSection({ title: "Hello", items: ["a"] }, ["title", "items"])
    ).toBe(true);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- src/lib/shouldRenderSection.test.ts`
Expected: FAIL — `Cannot find module './shouldRenderSection'`.

- [ ] **Step 3: Write `src/lib/shouldRenderSection.ts`**

```ts
export function shouldRenderSection(
  section: unknown,
  requiredFields: string[]
): boolean {
  if (!section || typeof section !== "object") return false;

  return requiredFields.every((field) => {
    const value = (section as Record<string, unknown>)[field];

    if (Array.isArray(value)) {
      return value.length > 0;
    }

    return typeof value === "string" && value.trim().length > 0;
  });
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- src/lib/shouldRenderSection.test.ts`
Expected: PASS (4 tests).

- [ ] **Step 5: Write `src/lib/cn.ts`**

```ts
import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}
```

- [ ] **Step 6: Write `src/lib/motion.ts`**

```ts
import type { Variants } from "framer-motion";

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

export const staggerChildren: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};
```

- [ ] **Step 7: Commit**

```bash
git add src/lib/cn.ts src/lib/shouldRenderSection.ts src/lib/shouldRenderSection.test.ts src/lib/motion.ts
git commit -m "feat: add cn, shouldRenderSection, and shared motion variants"
```

---

## Task 4: pt-BR content data

**Files:**
- Create: `src/content/pt-BR.ts`

- [ ] **Step 1: Write the file**

```ts
import type { LandingPageContent } from "../types/content";

export const ptBR: LandingPageContent = {
  meta: {
    title: "BuildWisePro — Orçamento, Fatura e Pagamento em Um Só Lugar",
    description:
      "O sistema completo pra prestadores de serviço e empresas de construção civil e HVAC: orçamento, assinatura digital, fatura, pagamento online e agenda.",
  },
  chrome: {
    nav: [
      { label: "Solução", href: "#solution" },
      { label: "Como Funciona", href: "#how-it-works" },
      { label: "Preço", href: "#pricing" },
      { label: "FAQ", href: "#faq" },
    ],
    logoAlt: "BuildWisePro",
    languageSwitcherLabel: "Idioma",
    scrollHintLabel: "Role para ver mais",
    footerTagline:
      "O sistema completo pra prestadores de serviço e empresas de construção civil e HVAC nos Estados Unidos.",
    footerRights: "© 2026 BuildWisePro. Todos os direitos reservados.",
  },
  hero: {
    headline: "Pare de Gerenciar Sua Obra em 5 Aplicativos Diferentes",
    subheadline:
      "BuildWisePro é o único sistema construído do zero pra prestadores de serviço e empresas de construção civil. Orçamento, fatura, pagamento, assinatura eletrônica e agenda. Tudo em um lugar só, do canteiro ao escritório.",
    primaryCta: "Comece Grátis por 14 Dias",
    microcopy: "Requer cartão de crédito. Cancele antes do fim do teste e você não paga nada.",
    trustItems: [
      "Configuração em menos de 10 minutos",
      "Funciona no celular e no computador",
      "Sem contrato de fidelidade",
    ],
  },
  problem: {
    eyebrow: "O Problema",
    title: "Você Não Abriu Uma Empresa de Construção Pra Virar Digitador",
    body: [
      "Todo dia é a mesma história. Você fecha um serviço no WhatsApp. Faz o orçamento no Excel. Manda pro cliente por e-mail. Ele demora três dias pra responder. Quando aprova, você refaz o mesmo documento como fatura em outro programa. Manda pra assinatura em um terceiro. Pergunta se pode pagar por Pix, cartão ou boleto, e cada um cai num sistema diferente. Agenda a visita técnica na agenda do celular. Anota o serviço num caderno. E quando chega o fim do mês, ninguém sabe quanto entrou, quanto saiu, quem pagou e quem sumiu.",
      "Não é falta de organização. É falta de ferramenta feita pra você.",
      "A maioria dos softwares de gestão foi construída pra escritório de advocacia, agência de marketing ou loja de e-commerce. Você adapta. Gambiarra em cima de gambiarra. E o preço disso não é só o tempo perdido. É o orçamento que sai errado porque você calculou no impulso. É o cliente que some porque a cobrança demorou. É o técnico que chega errado no endereço porque a informação estava em outro lugar.",
    ],
    tools: ["Planilhas", "E-mail", "WhatsApp", "Agenda", "Faturamento"],
    prompt: "Quantas abas você tem abertas agora só pra fechar um único serviço?",
  },
  solution: {
    eyebrow: "A Solução",
    title: "Um Sistema. Do Primeiro Contato Até o Dinheiro na Conta.",
    body: [
      "BuildWisePro concentra em um único lugar tudo que hoje está espalhado em cinco. Você monta o orçamento, envia pro cliente, ele assina digitalmente, você emite a fatura, ele paga online via PayPal ou Stripe, e o próximo serviço já entra na sua agenda. Sem trocar de aba, sem copiar dados de um sistema pro outro, sem perder o fio da meada.",
      "E o mais importante: cada pessoa da sua operação vê só o que precisa ver. Você, dono, tem controle total sobre todos os clientes, todos os orçamentos, todo o financeiro. Seu técnico em campo vê só a agenda dele e os jobs atribuídos a ele. Fim da bagunça de compartilhar planilha, senha e grupo de WhatsApp com informação sensível pingando pra todo mundo.",
      "Não é um software adaptado pra construção civil. É um software nascido dentro da construção civil, feito com quem vive canteiro de obra e chamado de HVAC todo dia.",
    ],
  },
  howItWorks: {
    title: "Do Orçamento ao Pagamento em 4 Passos",
    steps: [
      {
        number: "01",
        title: "Monte o orçamento em minutos",
        description:
          "Adicione serviços, materiais, mão de obra e impostos. Salve modelos pra reutilizar nos próximos jobs. O logo da sua empresa entra automaticamente em cada documento, então seu material sai com cara profissional desde a primeira apresentação.",
        imageAlt: "Tela de criação de orçamento no BuildWisePro",
      },
      {
        number: "02",
        title: "Envie e receba a assinatura digital",
        description:
          "O cliente recebe o orçamento por link, aprova e assina direto na tela do celular dele. Sem imprimir, sem escanear, sem \"depois eu te devolvo assinado\".",
        imageAlt: "Tela de assinatura eletrônica no celular",
      },
      {
        number: "03",
        title: "Emita a fatura e receba online",
        description:
          "Um clique e o orçamento aprovado vira fatura. O cliente paga via PayPal ou Stripe direto no link, cartão, débito, o que ele preferir. Você recebe notificação na hora que o dinheiro entra.",
        imageAlt: "Tela de fatura com botão de pagamento",
      },
      {
        number: "04",
        title: "Agende o serviço e execute no campo",
        description:
          "Job agendado entra automaticamente no calendário. Seu técnico abre o app no celular, vê o que precisa fazer, onde e quando. Você acompanha tudo do escritório.",
        imageAlt: "Tela de calendário e agenda de serviços",
      },
    ],
    secondaryCta: "Comece Grátis por 14 Dias",
  },
  builtFor: {
    title: "Feito Pra Dois Mundos. Um Só Sistema.",
    audiences: [
      {
        title: "Pro dono da empresa",
        description:
          "Você quer visão. Quer saber quanto entrou este mês, qual cliente ainda não pagou, qual técnico está com job em aberto, qual orçamento está parado esperando resposta. BuildWisePro te dá o painel completo. Você abre o app pela manhã e sabe onde o seu negócio está. Sem ligar pra ninguém, sem cobrar relatório de ninguém.",
      },
      {
        title: "Pro técnico em campo",
        description:
          "Você não quer aprender software. Você quer chegar no cliente, fazer o serviço e ir pro próximo. BuildWisePro te mostra só o que importa: qual é o próximo job, qual o endereço, o que precisa ser feito. Nada mais. Interface pensada pra dedo grosso, tela suja e sinal de celular ruim.",
      },
      {
        title: "Pra empresa que quer crescer",
        description:
          "Contratou o segundo funcionário e virou caos? Contratou o quinto e não sabe mais o que cada um está fazendo? Permissões por cargo mantêm cada pessoa no lugar dela. Sem senha compartilhada, sem informação sensível espalhada, sem perder o controle enquanto a equipe cresce.",
      },
    ],
  },
  benefits: {
    title: "O Que Muda Na Sua Operação Em 30 Dias",
    items: [
      {
        title: "Você fecha mais rápido",
        description:
          "Orçamento pronto em minutos, enviado na hora, assinado no celular do cliente. O tempo entre \"vou pensar\" e \"fechado\" cai porque você elimina a fricção que fazia o cliente esfriar.",
      },
      {
        title: "Você recebe mais rápido",
        description:
          "Fatura sai automática do orçamento aprovado. Cliente paga online no link, cartão ou débito, sem depender de boleto que ele \"esqueceu de pagar\". Dinheiro na conta em vez de na promessa.",
      },
      {
        title: "Você perde menos serviço no meio do caminho",
        description:
          "Job agendado, técnico avisado, cliente notificado. Ninguém esquece endereço, ninguém confunde horário, ninguém aparece com material errado. O que era anotado em três lugares agora tem um lugar só.",
      },
      {
        title: "Você para de trabalhar de noite pra colocar a papelada em ordem",
        description:
          "Todo documento gerado dentro do sistema já fica organizado, com histórico por cliente, filtro por data, por status, por técnico. O final de semana volta a ser final de semana.",
      },
    ],
  },
  security: {
    title: "Seus Dados. Seus Clientes. Seu Dinheiro. Protegidos.",
    body: "Você não vai colocar informação de cliente, valor de contrato e histórico financeiro em qualquer lugar. BuildWisePro roda em infraestrutura em nuvem com criptografia ponta a ponta e backup automático. Pagamentos são processados diretamente por PayPal e Stripe, as duas plataformas de pagamento mais confiáveis do mundo, com padrão PCI-DSS. Suas informações nunca passam pelo nosso servidor, o que significa uma camada a menos de risco pra você.",
    items: [
      "Criptografia bancária",
      "Backup automático diário",
      "Pagamentos processados por PayPal e Stripe",
    ],
  },
  comparison: {
    title: "O Jeito Antigo vs BuildWisePro",
    oldWayLabel: "Do Jeito Antigo",
    buildWiseProLabel: "Com BuildWisePro",
    rows: [
      {
        label: "Fazer orçamento",
        oldWay: "Excel + WhatsApp + e-mail",
        buildWisePro: "Direto no sistema, em minutos",
      },
      {
        label: "Assinatura do cliente",
        oldWay: "Imprimir, assinar, escanear, devolver",
        buildWisePro: "Assinatura digital no celular",
      },
      {
        label: "Faturar",
        oldWay: "Refazer o mesmo documento em outro sistema",
        buildWisePro: "1 clique transforma orçamento em fatura",
      },
      {
        label: "Receber",
        oldWay: "Boleto que o cliente \"esqueceu\"",
        buildWisePro: "Pagamento online via cartão",
      },
      {
        label: "Agenda",
        oldWay: "Google Calendar + caderninho",
        buildWisePro: "Calendário integrado ao job",
      },
      {
        label: "Controle da equipe",
        oldWay: "Grupo de WhatsApp e senha compartilhada",
        buildWisePro: "Permissões por cargo, cada um vê o que precisa",
      },
      {
        label: "Ver o resultado do mês",
        oldWay: "Somar planilha manualmente",
        buildWisePro: "Painel em tempo real",
      },
    ],
  },
  pricing: {
    title: "Um Plano. Sem Pegadinha.",
    planName: "Build Wise Essentials",
    price: "US$ 29,95",
    billingUnit: "por assento / mês",
    features: [
      "Criar e enviar orçamentos",
      "Criar e enviar faturas",
      "Aceitar pagamentos online (PayPal e Stripe)",
      "Assinatura eletrônica",
      "Agenda e calendário integrados",
      "Acesso web e mobile",
      "Logo da sua empresa em todos os documentos",
    ],
    cta: "Comece Grátis por 14 Dias",
    microcopy:
      "Cartão de crédito necessário. Cobrança só depois do 14º dia. Cancele quando quiser, sem multa, sem burocracia.",
  },
  faq: {
    title: "Perguntas Que Todo Mundo Faz Antes de Começar",
    items: [
      {
        question: "Por que preciso cadastrar cartão de crédito no teste grátis?",
        answer:
          "Porque isso evita cadastros descartáveis e garante uma experiência limpa pra quem realmente vai testar. Você não é cobrado nada nos 14 dias. Se cancelar antes do fim do teste, não paga um centavo. Se decidir continuar, a cobrança de US$ 29,95 acontece automaticamente no 15º dia.",
      },
      {
        question: "E se eu não gostar depois que a cobrança começar?",
        answer:
          "Cancela quando quiser, em dois cliques, dentro do próprio sistema. Sem multa, sem fidelidade, sem ligação pra central. Você deixa de pagar no ciclo seguinte.",
      },
      {
        question: "Quantas pessoas da minha equipe podem usar?",
        answer:
          "Quantas você quiser. O preço é US$ 29,95 por assento. Se você tem você mesmo e mais 2 técnicos, são 3 assentos. Cada um com login próprio e nível de acesso próprio.",
      },
      {
        question: "Meu técnico em campo consegue usar no celular dele?",
        answer:
          "Sim. O BuildWisePro tem app mobile completo. Ele abre no celular, vê a agenda dele, os jobs atribuídos, endereço, tudo. Não precisa de tablet caro, não precisa de treinamento.",
      },
      {
        question: "Meus dados ficam seguros?",
        answer:
          "Sim. Criptografia ponta a ponta, backup automático diário, pagamentos processados diretamente por PayPal e Stripe, que operam com padrão PCI-DSS. Seus dados de cliente e financeiros nunca ficam expostos.",
      },
      {
        question: "Preciso de treinamento pra começar?",
        answer:
          "Não. Configuração em menos de 10 minutos. Se em algum momento você travar, temos suporte por chat e uma central de ajuda com tutoriais em vídeo.",
      },
    ],
    secondaryCta: "Comece Grátis por 14 Dias",
  },
  finalCta: {
    title: "Comece a Trabalhar Menos e Faturar Mais em 14 Dias",
    body: "Não custa nada testar. Você tem 14 dias completos pra usar o sistema inteiro, com todos os seus clientes reais e todos os seus jobs reais. Se em duas semanas você não perceber a diferença no seu dia a dia, cancela e não paga nada. Se perceber, US$ 29,95 por mês é o custo de parar de perder tempo, cliente e dinheiro na gambiarra atual.",
    cta: "Comece Grátis por 14 Dias",
    microcopy: "Cartão necessário. Sem cobrança durante o teste. Cancele quando quiser.",
    trustItems: ["14 dias completos", "Sem contrato de fidelidade", "Cancele em 2 cliques"],
  },
};
```

- [ ] **Step 2: Verify it compiles against the interface**

Run: `npm run typecheck`
Expected: no errors — this is the first real consumer of `LandingPageContent`, so a missing/misnamed field would fail here.

- [ ] **Step 3: Commit**

```bash
git add src/content/pt-BR.ts
git commit -m "feat: add pt-BR landing page content"
```

---

## Task 5: en-US content data

**Files:**
- Create: `src/content/en-US.ts`

- [ ] **Step 1: Write the file**

```ts
import type { LandingPageContent } from "../types/content";

export const enUS: LandingPageContent = {
  meta: {
    title: "BuildWisePro — Estimates, Invoicing, and Payments in One Place",
    description:
      "The all-in-one platform for contractors and construction companies: estimates, e-signatures, invoicing, online payments, and scheduling.",
  },
  chrome: {
    nav: [
      { label: "Solution", href: "#solution" },
      { label: "How It Works", href: "#how-it-works" },
      { label: "Pricing", href: "#pricing" },
      { label: "FAQ", href: "#faq" },
    ],
    logoAlt: "BuildWisePro",
    languageSwitcherLabel: "Language",
    scrollHintLabel: "Scroll to explore",
    footerTagline:
      "The complete system for contractors, construction, and HVAC companies across the U.S.",
    footerRights: "© 2026 BuildWisePro. All rights reserved.",
  },
  hero: {
    headline: "Stop Running Your Jobs Through 5 Different Apps",
    subheadline:
      "BuildWisePro is the only system built from the ground up for contractors and construction companies. Estimates, invoicing, payments, e-signatures, and scheduling — all in one place, from the job site to the office.",
    primaryCta: "Start Your Free 14-Day Trial",
    microcopy: "Credit card required. Cancel before the trial ends and you won't be charged.",
    trustItems: [
      "Set up in under 10 minutes",
      "Works on mobile and desktop",
      "No long-term contract",
    ],
  },
  problem: {
    eyebrow: "The Problem",
    title: "You Didn't Start a Construction Company to Become a Data-Entry Clerk",
    body: [
      "Every day it's the same story. You close a job over text. Build the estimate in Excel. Email it to the client. They take three days to respond. Once they approve it, you rebuild the same document as an invoice in another program. Send it out for signature in a third. Ask if they want to pay by card, check, or ACH, and each one lands in a different system. Book the site visit in your phone's calendar. Jot the job down in a notebook. By the end of the month, nobody knows what came in, what went out, who paid, and who ghosted.",
      "It's not a lack of organization. It's a lack of a tool built for you.",
      "Most business management software was built for law firms, marketing agencies, or e-commerce stores. You adapt. Workaround on top of workaround. And the cost isn't just wasted time — it's the estimate that goes out wrong because you rushed the math, the client who disappears because the follow-up took too long, the tech who shows up at the wrong address because the details lived somewhere else.",
    ],
    tools: ["Spreadsheets", "Email", "Text Messages", "Calendar", "Invoicing"],
    prompt: "How many tabs do you have open right now just to close a single job?",
  },
  solution: {
    eyebrow: "The Solution",
    title: "One System. From First Contact to Money in the Bank.",
    body: [
      "BuildWisePro brings everything that's scattered across five tools into one place. You build the estimate, send it to the client, they sign it digitally, you issue the invoice, they pay online through PayPal or Stripe, and the next job drops straight into your schedule. No switching tabs, no re-typing data between systems, no losing the thread.",
      "And here's what matters most: everyone on your team sees only what they need to see. You, the owner, have full control over every client, every estimate, every dollar. Your field tech sees just their schedule and the jobs assigned to them. No more sharing spreadsheets, passwords, and group chats full of sensitive information.",
      "This isn't construction software bolted onto generic business software. It's software built inside construction, with the people who live on job sites and answer to \"HVAC\" every day.",
    ],
  },
  howItWorks: {
    title: "From Estimate to Payment in 4 Steps",
    steps: [
      {
        number: "01",
        title: "Build the estimate in minutes",
        description:
          "Add services, materials, labor, and tax. Save templates to reuse on the next job. Your company logo drops into every document automatically, so your paperwork looks professional from the first estimate.",
        imageAlt: "Estimate builder screen in BuildWisePro",
      },
      {
        number: "02",
        title: "Send it and get the e-signature",
        description:
          "Your client gets the estimate by link, approves it, and signs right on their phone. No printing, no scanning, no \"I'll send it back later.\"",
        imageAlt: "Mobile e-signature screen",
      },
      {
        number: "03",
        title: "Issue the invoice and get paid online",
        description:
          "One click turns an approved estimate into an invoice. Your client pays through PayPal or Stripe right from the link — card, debit, whatever works for them. You get notified the moment the money lands.",
        imageAlt: "Invoice screen with payment button",
      },
      {
        number: "04",
        title: "Schedule the job and run it in the field",
        description:
          "A booked job drops straight into the calendar. Your tech opens the app on their phone and sees what to do, where, and when. You track it all from the office.",
        imageAlt: "Calendar and scheduling screen",
      },
    ],
    secondaryCta: "Start Your Free 14-Day Trial",
  },
  builtFor: {
    title: "Built for Two Worlds. One System.",
    audiences: [
      {
        title: "For the owner",
        description:
          "You want visibility. What came in this month, which client hasn't paid, which tech has an open job, which estimate is sitting unanswered. BuildWisePro gives you the full picture. Open the app in the morning and know exactly where your business stands — no calls, no chasing anyone for a report.",
      },
      {
        title: "For the field tech",
        description:
          "You don't want to learn software. You want to get to the client, do the job, and move to the next one. BuildWisePro shows you exactly what matters: the next job, the address, what needs to get done. Nothing else. Built for thick fingers, dirty screens, and bad signal.",
      },
      {
        title: "For the growing company",
        description:
          "Hired your second employee and it turned into chaos? Hired your fifth and lost track of who's doing what? Role-based permissions keep everyone in their lane. No shared passwords, no sensitive data floating around, no losing control as the team grows.",
      },
    ],
  },
  benefits: {
    title: "What Changes in Your Operation in 30 Days",
    items: [
      {
        title: "You close jobs faster",
        description:
          "Estimate ready in minutes, sent instantly, signed on the client's phone. The gap between \"let me think about it\" and \"let's do it\" shrinks because you cut the friction that let clients go cold.",
      },
      {
        title: "You get paid faster",
        description:
          "Invoices generate automatically from approved estimates. Clients pay online by card or debit instead of a check they \"forgot to mail.\" Money in the bank instead of a promise.",
      },
      {
        title: "You lose fewer jobs along the way",
        description:
          "Job scheduled, tech notified, client confirmed. Nobody forgets the address, mixes up the time, or shows up with the wrong materials. What used to live in three places now lives in one.",
      },
      {
        title: "You stop doing paperwork at night",
        description:
          "Every document generated in the system stays organized, with history by client, filters by date, status, and technician. Your weekend goes back to being a weekend.",
      },
    ],
  },
  security: {
    title: "Your Data. Your Clients. Your Money. Protected.",
    body: "You're not putting client information, contract values, and financial history just anywhere. BuildWisePro runs on cloud infrastructure with end-to-end encryption and automatic backups. Payments are processed directly by PayPal and Stripe, two of the most trusted payment platforms in the world, built to PCI-DSS standards. Your information never passes through our servers, which means one less point of risk for you.",
    items: [
      "Bank-grade encryption",
      "Automatic daily backups",
      "Payments processed by PayPal and Stripe",
    ],
  },
  comparison: {
    title: "The Old Way vs. BuildWisePro",
    oldWayLabel: "The Old Way",
    buildWiseProLabel: "With BuildWisePro",
    rows: [
      {
        label: "Building an estimate",
        oldWay: "Excel + text messages + email",
        buildWisePro: "Built right in the system, in minutes",
      },
      {
        label: "Client signature",
        oldWay: "Print, sign, scan, send back",
        buildWisePro: "E-signature on their phone",
      },
      {
        label: "Invoicing",
        oldWay: "Rebuild the same document in another system",
        buildWisePro: "One click turns an estimate into an invoice",
      },
      {
        label: "Getting paid",
        oldWay: "A check the client \"forgot\" to send",
        buildWisePro: "Online payment by card",
      },
      {
        label: "Scheduling",
        oldWay: "Google Calendar + a notebook",
        buildWisePro: "Calendar built into the job",
      },
      {
        label: "Team control",
        oldWay: "Group chat and a shared password",
        buildWisePro: "Role-based permissions — everyone sees what they need",
      },
      {
        label: "Seeing the month's results",
        oldWay: "Adding up a spreadsheet by hand",
        buildWisePro: "Real-time dashboard",
      },
    ],
  },
  pricing: {
    title: "One Plan. No Catch.",
    planName: "Build Wise Essentials",
    price: "$29.95",
    billingUnit: "per seat / month",
    features: [
      "Create and send estimates",
      "Create and send invoices",
      "Accept online payments (PayPal and Stripe)",
      "E-signatures",
      "Built-in scheduling and calendar",
      "Web and mobile access",
      "Your company logo on every document",
    ],
    cta: "Start Your Free 14-Day Trial",
    microcopy: "Credit card required. You won't be charged until day 14. Cancel anytime, no fees, no hassle.",
  },
  faq: {
    title: "Questions Everyone Asks Before Getting Started",
    items: [
      {
        question: "Why do I need to enter a credit card for the free trial?",
        answer:
          "It keeps out throwaway sign-ups and keeps the trial experience clean for people who are actually going to use it. You won't be charged anything during the 14 days. If you cancel before the trial ends, you pay nothing. If you decide to stay, the $29.95 charge happens automatically on day 15.",
      },
      {
        question: "What if I don't like it after I get charged?",
        answer:
          "Cancel anytime, in two clicks, right inside the system. No fees, no contract, no call center. You stop being charged starting the next billing cycle.",
      },
      {
        question: "How many people on my team can use it?",
        answer:
          "As many as you want. It's $29.95 per seat. If it's you plus two techs, that's three seats — each with their own login and their own access level.",
      },
      {
        question: "Can my field tech use it on their phone?",
        answer:
          "Yes. BuildWisePro has a full mobile app. They open it on their phone and see their schedule, their assigned jobs, the address, everything. No expensive tablet, no training required.",
      },
      {
        question: "Is my data secure?",
        answer:
          "Yes. End-to-end encryption, automatic daily backups, and payments processed directly by PayPal and Stripe, both built to PCI-DSS standards. Your client and financial data is never exposed.",
      },
      {
        question: "Do I need training to get started?",
        answer:
          "No. Setup takes under 10 minutes. If you ever get stuck, we have chat support and a help center with video tutorials.",
      },
    ],
    secondaryCta: "Start Your Free 14-Day Trial",
  },
  finalCta: {
    title: "Start Working Less and Billing More in 14 Days",
    body: "There's no cost to try it. You get 14 full days to use the entire system with your real clients and your real jobs. If two weeks go by and you don't feel the difference in your day-to-day, cancel and pay nothing. If you do, $29.95 a month is the cost of no longer losing time, clients, and money to the current workaround.",
    cta: "Start Your Free 14-Day Trial",
    microcopy: "Card required. No charge during the trial. Cancel anytime.",
    trustItems: ["14 full days", "No long-term contract", "Cancel in 2 clicks"],
  },
};
```

- [ ] **Step 2: Verify it compiles**

Run: `npm run typecheck`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/content/en-US.ts
git commit -m "feat: add en-US landing page content"
```

---

## Task 6: LocaleContext — detection, persistence, switching

**Files:**
- Create: `src/context/LocaleContext.tsx`
- Create: `src/context/LocaleContext.test.tsx`

- [ ] **Step 1: Write the failing tests**

```tsx
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { LocaleProvider, useLocale } from "./LocaleContext";

function Probe() {
  const { locale, setLocale, t } = useLocale();
  return (
    <div>
      <span data-testid="locale">{locale}</span>
      <span data-testid="headline">{t.hero.headline}</span>
      <button onClick={() => setLocale("pt-BR")}>switch</button>
    </div>
  );
}

describe("LocaleProvider", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("defaults to en-US when nothing is stored and the browser isn't Portuguese", () => {
    vi.spyOn(window.navigator, "language", "get").mockReturnValue("en-US");
    render(
      <LocaleProvider>
        <Probe />
      </LocaleProvider>
    );
    expect(screen.getByTestId("locale").textContent).toBe("en-US");
  });

  it("detects pt-BR from the browser on first visit", () => {
    vi.spyOn(window.navigator, "language", "get").mockReturnValue("pt-BR");
    render(
      <LocaleProvider>
        <Probe />
      </LocaleProvider>
    );
    expect(screen.getByTestId("locale").textContent).toBe("pt-BR");
  });

  it("prefers a previously stored locale over browser detection", () => {
    window.localStorage.setItem("bwp-locale", "pt-BR");
    vi.spyOn(window.navigator, "language", "get").mockReturnValue("en-US");
    render(
      <LocaleProvider>
        <Probe />
      </LocaleProvider>
    );
    expect(screen.getByTestId("locale").textContent).toBe("pt-BR");
  });

  it("updates locale, document.lang, and localStorage when setLocale is called", () => {
    render(
      <LocaleProvider>
        <Probe />
      </LocaleProvider>
    );
    fireEvent.click(screen.getByText("switch"));
    expect(screen.getByTestId("locale").textContent).toBe("pt-BR");
    expect(document.documentElement.lang).toBe("pt-BR");
    expect(window.localStorage.getItem("bwp-locale")).toBe("pt-BR");
  });

  it("throws when useLocale is called outside a LocaleProvider", () => {
    const BareProbe = () => {
      useLocale();
      return null;
    };
    expect(() => render(<BareProbe />)).toThrow(
      "useLocale must be used within a LocaleProvider"
    );
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- src/context/LocaleContext.test.tsx`
Expected: FAIL — `Cannot find module './LocaleContext'`.

- [ ] **Step 3: Write `src/context/LocaleContext.tsx`**

```tsx
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Locale, LandingPageContent } from "../types/content";
import { enUS } from "../content/en-US";
import { ptBR } from "../content/pt-BR";

const STORAGE_KEY = "bwp-locale";

const contentByLocale: Record<Locale, LandingPageContent> = {
  "en-US": enUS,
  "pt-BR": ptBR,
};

function detectInitialLocale(): Locale {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === "en-US" || stored === "pt-BR") return stored;

  return window.navigator.language.toLowerCase().startsWith("pt") ? "pt-BR" : "en-US";
}

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: LandingPageContent;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => detectInitialLocale());

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = (next: Locale) => {
    window.localStorage.setItem(STORAGE_KEY, next);
    setLocaleState(next);
  };

  const value = useMemo<LocaleContextValue>(
    () => ({ locale, setLocale, t: contentByLocale[locale] }),
    [locale]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used within a LocaleProvider");
  return ctx;
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- src/context/LocaleContext.test.tsx`
Expected: PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git add src/context/LocaleContext.tsx src/context/LocaleContext.test.tsx
git commit -m "feat: add LocaleContext with detection, persistence, and switching"
```

---

## Task 7: Brand assets — logo and favicon

**Files:**
- Create: `src/assets/logo/Complete_Logo.svg` (copied)
- Create: `public/favicon.svg` (copied)

- [ ] **Step 1: Copy the logo and favicon source files**

Run (from the project root):

```bash
mkdir -p src/assets/logo public
cp "../BWP - BrandBook Final/SVG/Complete_Logo.svg" src/assets/logo/Complete_Logo.svg
cp "../BWP - BrandBook Final/SVG/Monogram.svg" public/favicon.svg
```

Expected: both files exist at the destination paths (`ls src/assets/logo/Complete_Logo.svg public/favicon.svg` prints both, no "No such file" error).

- [ ] **Step 2: Commit**

```bash
git add src/assets/logo/Complete_Logo.svg public/favicon.svg
git commit -m "chore: add brand logo and favicon assets"
```

---

## Task 8: UI primitives — Button, Container, Badge, Card

**Files:**
- Create: `src/components/ui/Button.tsx`
- Create: `src/components/ui/Container.tsx`
- Create: `src/components/ui/Badge.tsx`
- Create: `src/components/ui/Card.tsx`

- [ ] **Step 1: Write `src/components/ui/Button.tsx`**

```tsx
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/cn";

type ButtonVariant = "primary" | "secondary" | "outline";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-primary text-ink hover:bg-primary-hover focus-visible:ring-primary",
  secondary: "bg-ink text-surface hover:bg-[#2a2a2d] focus-visible:ring-ink",
  outline:
    "border border-border bg-transparent text-ink hover:border-primary hover:text-primary focus-visible:ring-primary",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { variant = "primary", loading = false, disabled, type = "button", className, children, ...props },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-btn px-6 py-3 font-heading text-sm font-semibold transition-colors duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98] sm:text-base",
          variantClasses[variant],
          className
        )}
        {...props}
      >
        {loading ? (
          <span
            className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
            aria-hidden="true"
          />
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
```

Note: `bg-primary-hover` requires the nested `primary: { DEFAULT, hover }` color from Task 1's Tailwind config, which generates the `bg-primary-hover` utility — no extra config needed here.

- [ ] **Step 2: Write `src/components/ui/Container.tsx`**

```tsx
import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

export function Container({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8", className)} {...props} />
  );
}
```

- [ ] **Step 3: Write `src/components/ui/Badge.tsx`**

```tsx
import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

export function Badge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-secondary px-3 py-1 text-xs font-heading font-semibold uppercase tracking-wide text-ink",
        className
      )}
      {...props}
    />
  );
}
```

- [ ] **Step 4: Write `src/components/ui/Card.tsx`**

```tsx
import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-card border border-border bg-white p-6 shadow-sm transition-transform duration-200 ease-out hover:-translate-y-1",
        className
      )}
      {...props}
    />
  );
}
```

- [ ] **Step 5: Verify the build**

Run: `npm run build`
Expected: no TypeScript or build errors (these components aren't imported anywhere yet, but must still compile standalone).

- [ ] **Step 6: Commit**

```bash
git add src/components/ui/Button.tsx src/components/ui/Container.tsx src/components/ui/Badge.tsx src/components/ui/Card.tsx
git commit -m "feat: add Button, Container, Badge, and Card primitives"
```

---

## Task 9: Accordion primitive (Radix)

**Files:**
- Create: `src/components/ui/Accordion.tsx`

- [ ] **Step 1: Write the file**

```tsx
import * as RadixAccordion from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/cn";
import type { FaqItem } from "../../types/content";

interface AccordionProps {
  items: FaqItem[];
}

export function Accordion({ items }: AccordionProps) {
  return (
    <RadixAccordion.Root type="single" collapsible className="divide-y divide-border">
      {items.map((item, index) => (
        <RadixAccordion.Item key={item.question} value={`item-${index}`}>
          <RadixAccordion.Header>
            <RadixAccordion.Trigger
              className={cn(
                "group flex w-full items-center justify-between gap-4 py-5 text-left font-heading text-base font-semibold text-ink transition-colors duration-200",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              )}
            >
              {item.question}
              <ChevronDown
                className="h-5 w-5 shrink-0 text-primary transition-transform duration-300 group-data-[state=open]:rotate-180"
                aria-hidden="true"
              />
            </RadixAccordion.Trigger>
          </RadixAccordion.Header>
          <RadixAccordion.Content className="overflow-hidden text-sm leading-relaxed text-ink-sec data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up">
            <p className="pb-5">{item.answer}</p>
          </RadixAccordion.Content>
        </RadixAccordion.Item>
      ))}
    </RadixAccordion.Root>
  );
}
```

- [ ] **Step 2: Verify the build**

Run: `npm run build`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/ui/Accordion.tsx
git commit -m "feat: add accessible FAQ Accordion using Radix UI"
```

---

## Task 10: LanguageSwitcher

**Files:**
- Create: `src/components/language-switcher/LanguageSwitcher.tsx`

- [ ] **Step 1: Write the file**

```tsx
import { useLocale } from "../../context/LocaleContext";
import { cn } from "../../lib/cn";
import type { Locale } from "../../types/content";

const LOCALES: { code: Locale; label: string }[] = [
  { code: "en-US", label: "EN" },
  { code: "pt-BR", label: "PT" },
];

interface LanguageSwitcherProps {
  variant?: "light" | "dark";
  className?: string;
}

export function LanguageSwitcher({ variant = "light", className }: LanguageSwitcherProps) {
  const { locale, setLocale, t } = useLocale();
  const isDark = variant === "dark";

  return (
    <div
      role="group"
      aria-label={t.chrome.languageSwitcherLabel}
      className={cn(
        "inline-flex items-center rounded-full border p-1",
        isDark ? "border-surface/30" : "border-border",
        className
      )}
    >
      {LOCALES.map(({ code, label }) => (
        <button
          key={code}
          type="button"
          aria-pressed={locale === code}
          onClick={() => setLocale(code)}
          className={cn(
            "rounded-full px-3 py-1 text-xs font-heading font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
            locale === code
              ? "bg-primary text-ink"
              : isDark
                ? "text-surface/80 hover:text-surface"
                : "text-ink-sec hover:text-ink"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Verify the build**

Run: `npm run build`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/language-switcher/LanguageSwitcher.tsx
git commit -m "feat: add LanguageSwitcher component"
```

---

## Task 11: Header

**Files:**
- Create: `src/components/layout/Header.tsx`

- [ ] **Step 1: Write the file**

```tsx
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { useLocale } from "../../context/LocaleContext";
import { cn } from "../../lib/cn";
import { Container } from "../ui/Container";
import { Button } from "../ui/Button";
import { LanguageSwitcher } from "../language-switcher/LanguageSwitcher";
import logo from "../../assets/logo/Complete_Logo.svg";

export function Header() {
  const { t } = useLocale();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToPricing = () => {
    setMenuOpen(false);
    document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled || menuOpen ? "bg-ink/95 shadow-lg backdrop-blur-sm" : "bg-transparent"
      )}
    >
      <Container className="flex h-16 items-center justify-between sm:h-20">
        <a href="#top" className="flex items-center" onClick={() => setMenuOpen(false)}>
          <img src={logo} alt={t.chrome.logoAlt} className="h-7 sm:h-8" />
        </a>
        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          {t.chrome.nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="font-heading text-sm font-medium text-surface/90 transition-colors duration-200 hover:text-primary"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <LanguageSwitcher variant="dark" className="hidden sm:inline-flex" />
          <Button variant="primary" className="hidden sm:inline-flex" onClick={scrollToPricing}>
            {t.hero.primaryCta}
          </Button>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label="Menu"
            onClick={() => setMenuOpen((open) => !open)}
            className="rounded-btn p-2 text-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary md:hidden"
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </Container>
      {menuOpen ? (
        <div id="mobile-nav" className="border-t border-surface/10 md:hidden">
          <Container className="flex flex-col gap-4 py-6">
            {t.chrome.nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="font-heading text-base font-medium text-surface"
              >
                {item.label}
              </a>
            ))}
            <LanguageSwitcher variant="dark" />
            <Button variant="primary" onClick={scrollToPricing}>
              {t.hero.primaryCta}
            </Button>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
```

- [ ] **Step 2: Verify the build**

Run: `npm run build`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/layout/Header.tsx
git commit -m "feat: add fixed Header with anchor nav and mobile menu"
```

---

## Task 12: Footer

**Files:**
- Create: `src/components/layout/Footer.tsx`

- [ ] **Step 1: Write the file**

```tsx
import { useLocale } from "../../context/LocaleContext";
import { Container } from "../ui/Container";
import { LanguageSwitcher } from "../language-switcher/LanguageSwitcher";
import logo from "../../assets/logo/Complete_Logo.svg";

export function Footer() {
  const { t } = useLocale();

  return (
    <footer className="bg-surface-deep py-12 text-surface">
      <Container className="flex flex-col items-start gap-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3">
          <img src={logo} alt={t.chrome.logoAlt} className="h-7" />
          <p className="max-w-sm text-sm text-surface/70">{t.chrome.footerTagline}</p>
        </div>
        <nav className="flex flex-wrap gap-6" aria-label="Footer">
          {t.chrome.nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="font-heading text-sm text-surface/80 transition-colors duration-200 hover:text-primary"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <LanguageSwitcher variant="dark" />
      </Container>
      <Container className="mt-8 border-t border-surface/10 pt-6">
        <p className="text-xs text-surface/50">{t.chrome.footerRights}</p>
      </Container>
    </footer>
  );
}
```

- [ ] **Step 2: Verify the build**

Run: `npm run build`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/layout/Footer.tsx
git commit -m "feat: add Footer with nav, tagline, and language switcher"
```

---

## Task 13: Illustrative product mockups

**Files:**
- Create: `src/components/mockups/ProductMockups.tsx`

- [ ] **Step 1: Write the file**

```tsx
import type { ReactNode } from "react";
import { Check, FileSignature, DollarSign, CalendarCheck } from "lucide-react";
import { cn } from "../../lib/cn";

function MockupFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "w-full max-w-sm rounded-card border border-white/10 bg-surface-deep p-4 shadow-2xl",
        className
      )}
    >
      <div className="mb-3 flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-primary" />
        <span className="h-2.5 w-2.5 rounded-full bg-surface/30" />
        <span className="h-2.5 w-2.5 rounded-full bg-surface/30" />
      </div>
      {children}
    </div>
  );
}

export function BudgetMockup({ alt }: { alt: string }) {
  const rows = ["Labor", "Materials", "Equipment", "Tax"];
  return (
    <MockupFrame>
      <p className="sr-only">{alt}</p>
      <div className="space-y-2" aria-hidden="true">
        {rows.map((row, i) => (
          <div key={row} className="flex items-center justify-between rounded-input bg-surface/5 px-3 py-2">
            <span className="text-xs text-surface/70">{row}</span>
            <span className="h-2 w-16 rounded-full bg-surface/20" style={{ opacity: 1 - i * 0.15 }} />
          </div>
        ))}
        <div className="mt-3 flex items-center justify-between rounded-input bg-primary/15 px-3 py-2">
          <span className="text-xs font-semibold text-primary">Total</span>
          <span className="text-sm font-heading font-bold text-primary">$4,280.00</span>
        </div>
      </div>
    </MockupFrame>
  );
}

export function SignatureMockup({ alt }: { alt: string }) {
  return (
    <MockupFrame>
      <p className="sr-only">{alt}</p>
      <div aria-hidden="true" className="flex flex-col items-center gap-4 py-4">
        <FileSignature className="h-10 w-10 text-primary" />
        <div className="h-10 w-40 rounded-input border-2 border-dashed border-primary/40" />
        <div className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-heading font-semibold text-ink">
          <Check className="h-3.5 w-3.5" /> Signed
        </div>
      </div>
    </MockupFrame>
  );
}

export function InvoiceMockup({ alt }: { alt: string }) {
  return (
    <MockupFrame>
      <p className="sr-only">{alt}</p>
      <div aria-hidden="true" className="space-y-3">
        <div className="h-2 w-24 rounded-full bg-surface/20" />
        <div className="h-2 w-32 rounded-full bg-surface/10" />
        <div className="flex items-center justify-between rounded-input bg-surface/5 px-3 py-3">
          <DollarSign className="h-5 w-5 text-primary" />
          <span className="font-heading text-sm font-bold text-surface">$4,280.00</span>
        </div>
        <div className="rounded-btn bg-primary py-2 text-center text-xs font-heading font-semibold text-ink">
          Pay Now
        </div>
      </div>
    </MockupFrame>
  );
}

export function ScheduleMockup({ alt }: { alt: string }) {
  const days = ["M", "T", "W", "T", "F"];
  return (
    <MockupFrame>
      <p className="sr-only">{alt}</p>
      <div aria-hidden="true" className="space-y-3">
        <div className="grid grid-cols-5 gap-1">
          {days.map((day, i) => (
            <div
              key={`${day}-${i}`}
              className={cn(
                "flex h-8 items-center justify-center rounded-input text-xs font-heading",
                i === 2 ? "bg-primary font-bold text-ink" : "bg-surface/5 text-surface/60"
              )}
            >
              {day}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 rounded-input bg-surface/5 px-3 py-2">
          <CalendarCheck className="h-4 w-4 text-primary" />
          <span className="text-xs text-surface/70">9:00 AM — Site visit</span>
        </div>
      </div>
    </MockupFrame>
  );
}
```

Each mockup takes an `alt` prop (the step's `imageAlt` from the content dictionary) and renders it as visually-hidden text (`sr-only`) so screen readers get a real description even though the visual itself is decorative (`aria-hidden`).

- [ ] **Step 2: Verify the build**

Run: `npm run build`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/mockups/ProductMockups.tsx
git commit -m "feat: add illustrative product UI mockups"
```

---

## Task 14: Hero section

**Files:**
- Create: `src/components/sections/Hero.tsx`

- [ ] **Step 1: Write the file**

```tsx
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useLocale } from "../../context/LocaleContext";
import { Container } from "../ui/Container";
import { Button } from "../ui/Button";
import { InvoiceMockup } from "../mockups/ProductMockups";
import { fadeUp } from "../../lib/motion";

export function Hero() {
  const { t } = useLocale();

  return (
    <section id="top" className="relative overflow-hidden bg-ink pb-20 pt-28 sm:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary/20 blur-3xl motion-safe:animate-float"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-primary/10 blur-3xl motion-safe:animate-float [animation-delay:2s]"
      />
      <Container className="relative grid items-center gap-12 lg:grid-cols-2">
        <motion.div initial="hidden" animate="visible" variants={fadeUp}>
          <h1 className="font-heading text-4xl font-extrabold leading-tight text-surface sm:text-5xl lg:text-[3.25rem]">
            {t.hero.headline}
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-surface/80 sm:text-lg">
            {t.hero.subheadline}
          </p>
          <div className="mt-8 flex flex-col items-start gap-3">
            <Button variant="primary" className="w-full sm:w-auto">
              {t.hero.primaryCta}
            </Button>
            <p className="text-xs text-surface/60">{t.hero.microcopy}</p>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
            {t.hero.trustItems.map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-surface/70">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </motion.div>
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          transition={{ delay: 0.15 }}
          className="flex justify-center lg:justify-end"
        >
          <InvoiceMockup alt={t.howItWorks.steps[2].imageAlt} />
        </motion.div>
      </Container>
      <a
        href="#solution"
        aria-label={t.chrome.scrollHintLabel}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-surface/50 transition-colors duration-200 hover:text-primary sm:block"
      >
        <ChevronDown className="h-6 w-6 motion-safe:animate-bounce" />
      </a>
    </section>
  );
}
```

- [ ] **Step 2: Verify the build**

Run: `npm run build`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/sections/Hero.tsx
git commit -m "feat: add Hero section"
```

---

## Task 15: Problem section

**Files:**
- Create: `src/components/sections/Problem.tsx`

- [ ] **Step 1: Write the file**

```tsx
import { motion } from "framer-motion";
import { FileSpreadsheet, Mail, MessageCircle, CalendarDays, Receipt } from "lucide-react";
import { useLocale } from "../../context/LocaleContext";
import { Container } from "../ui/Container";
import { Card } from "../ui/Card";
import { fadeUp, staggerChildren } from "../../lib/motion";

const TOOL_ICONS = [FileSpreadsheet, Mail, MessageCircle, CalendarDays, Receipt];

export function Problem() {
  const { t } = useLocale();

  return (
    <section id="problem" className="bg-surface py-20 sm:py-28">
      <Container>
        <motion.p
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={fadeUp}
          className="font-heading text-sm font-semibold uppercase tracking-wide text-primary"
        >
          {t.problem.eyebrow}
        </motion.p>
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={fadeUp}
          className="mt-3 max-w-3xl font-heading text-3xl font-bold text-ink sm:text-4xl"
        >
          {t.problem.title}
        </motion.h2>
        <div className="mt-8 max-w-3xl space-y-5">
          {t.problem.body.map((paragraph, i) => (
            <p key={i} className="text-base leading-relaxed text-ink-sec">
              {paragraph}
            </p>
          ))}
        </div>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={staggerChildren}
          className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5"
        >
          {t.problem.tools.map((tool, index) => {
            const Icon = TOOL_ICONS[index];
            return (
              <motion.div key={tool} variants={fadeUp}>
                <Card className="flex flex-col items-center gap-3 bg-secondary/40 py-6 text-center">
                  <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                  <span className="text-sm font-heading font-medium text-ink">{tool}</span>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
        <motion.p
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.5 }}
          variants={fadeUp}
          className="mt-12 max-w-2xl font-heading text-xl font-semibold text-ink sm:text-2xl"
        >
          {t.problem.prompt}
        </motion.p>
      </Container>
    </section>
  );
}
```

- [ ] **Step 2: Verify the build**

Run: `npm run build`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/sections/Problem.tsx
git commit -m "feat: add Problem section"
```

---

## Task 16: Solution section

**Files:**
- Create: `src/components/sections/Solution.tsx`

- [ ] **Step 1: Write the file**

```tsx
import { motion } from "framer-motion";
import { useLocale } from "../../context/LocaleContext";
import { Container } from "../ui/Container";
import { BudgetMockup } from "../mockups/ProductMockups";
import { fadeUp } from "../../lib/motion";

export function Solution() {
  const { t } = useLocale();

  return (
    <section id="solution" className="bg-ink py-20 sm:py-28">
      <Container className="grid items-center gap-12 lg:grid-cols-2">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={fadeUp}
        >
          <p className="font-heading text-sm font-semibold uppercase tracking-wide text-primary">
            {t.solution.eyebrow}
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold text-surface sm:text-4xl">
            {t.solution.title}
          </h2>
          <div className="mt-6 space-y-5">
            {t.solution.body.map((paragraph, i) => (
              <p key={i} className="text-base leading-relaxed text-surface/75">
                {paragraph}
              </p>
            ))}
          </div>
        </motion.div>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={fadeUp}
          className="flex justify-center lg:justify-end"
        >
          <BudgetMockup alt={t.howItWorks.steps[0].imageAlt} />
        </motion.div>
      </Container>
    </section>
  );
}
```

- [ ] **Step 2: Verify the build**

Run: `npm run build`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/sections/Solution.tsx
git commit -m "feat: add Solution section"
```

---

## Task 17: How It Works section

**Files:**
- Create: `src/components/sections/HowItWorks.tsx`

- [ ] **Step 1: Write the file**

```tsx
import { motion } from "framer-motion";
import { useLocale } from "../../context/LocaleContext";
import { Container } from "../ui/Container";
import { Button } from "../ui/Button";
import { BudgetMockup, SignatureMockup, InvoiceMockup, ScheduleMockup } from "../mockups/ProductMockups";
import { fadeUp } from "../../lib/motion";
import { cn } from "../../lib/cn";

const MOCKUPS = [BudgetMockup, SignatureMockup, InvoiceMockup, ScheduleMockup];

export function HowItWorks() {
  const { t } = useLocale();

  return (
    <section id="how-it-works" className="bg-surface py-20 sm:py-28">
      <Container>
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={fadeUp}
          className="max-w-2xl font-heading text-3xl font-bold text-ink sm:text-4xl"
        >
          {t.howItWorks.title}
        </motion.h2>
        <div className="mt-16 space-y-20">
          {t.howItWorks.steps.map((step, index) => {
            const Mockup = MOCKUPS[index];
            const reversed = index % 2 === 1;
            return (
              <motion.div
                key={step.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.3 }}
                variants={fadeUp}
                className={cn(
                  "grid items-center gap-10 lg:grid-cols-2",
                  reversed && "lg:[&>*:first-child]:order-2"
                )}
              >
                <div>
                  <span className="font-heading text-5xl font-extrabold text-primary/30">
                    {step.number}
                  </span>
                  <h3 className="mt-2 font-heading text-2xl font-semibold text-ink">{step.title}</h3>
                  <p className="mt-4 max-w-md text-base leading-relaxed text-ink-sec">
                    {step.description}
                  </p>
                </div>
                <div className="flex justify-center">
                  <Mockup alt={step.imageAlt} />
                </div>
              </motion.div>
            );
          })}
        </div>
        <div className="mt-16 flex justify-center">
          <Button variant="outline">{t.howItWorks.secondaryCta}</Button>
        </div>
      </Container>
    </section>
  );
}
```

- [ ] **Step 2: Verify the build**

Run: `npm run build`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/sections/HowItWorks.tsx
git commit -m "feat: add How It Works section with 4-step timeline"
```

---

## Task 18: Built For and Benefits sections

**Files:**
- Create: `src/components/sections/BuiltFor.tsx`
- Create: `src/components/sections/Benefits.tsx`

- [ ] **Step 1: Write `src/components/sections/BuiltFor.tsx`**

```tsx
import { motion } from "framer-motion";
import { Briefcase, HardHat, TrendingUp } from "lucide-react";
import { useLocale } from "../../context/LocaleContext";
import { Container } from "../ui/Container";
import { Card } from "../ui/Card";
import { fadeUp, staggerChildren } from "../../lib/motion";

const AUDIENCE_ICONS = [Briefcase, HardHat, TrendingUp];

export function BuiltFor() {
  const { t } = useLocale();

  return (
    <section id="built-for" className="bg-surface py-20 sm:py-28">
      <Container>
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={fadeUp}
          className="max-w-2xl font-heading text-3xl font-bold text-ink sm:text-4xl"
        >
          {t.builtFor.title}
        </motion.h2>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={staggerChildren}
          className="mt-12 grid gap-6 md:grid-cols-3"
        >
          {t.builtFor.audiences.map((audience, index) => {
            const Icon = AUDIENCE_ICONS[index];
            return (
              <motion.div key={audience.title} variants={fadeUp}>
                <Card className="h-full">
                  <Icon className="h-8 w-8 text-primary" aria-hidden="true" />
                  <h3 className="mt-4 font-heading text-lg font-semibold text-ink">{audience.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-sec">{audience.description}</p>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      </Container>
    </section>
  );
}
```

- [ ] **Step 2: Write `src/components/sections/Benefits.tsx`**

```tsx
import { motion } from "framer-motion";
import { Zap, CreditCard, ClipboardCheck, Moon } from "lucide-react";
import { useLocale } from "../../context/LocaleContext";
import { Container } from "../ui/Container";
import { Card } from "../ui/Card";
import { fadeUp, staggerChildren } from "../../lib/motion";

const BENEFIT_ICONS = [Zap, CreditCard, ClipboardCheck, Moon];

export function Benefits() {
  const { t } = useLocale();

  return (
    <section id="benefits" className="bg-surface py-20 sm:py-28">
      <Container>
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={fadeUp}
          className="max-w-2xl font-heading text-3xl font-bold text-ink sm:text-4xl"
        >
          {t.benefits.title}
        </motion.h2>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={staggerChildren}
          className="mt-12 grid gap-6 sm:grid-cols-2"
        >
          {t.benefits.items.map((item, index) => {
            const Icon = BENEFIT_ICONS[index];
            return (
              <motion.div key={item.title} variants={fadeUp}>
                <Card className="h-full border-l-4 border-l-primary">
                  <Icon className="h-7 w-7 text-primary" aria-hidden="true" />
                  <h3 className="mt-4 font-heading text-lg font-semibold text-ink">{item.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-sec">{item.description}</p>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      </Container>
    </section>
  );
}
```

- [ ] **Step 3: Verify the build**

Run: `npm run build`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/components/sections/BuiltFor.tsx src/components/sections/Benefits.tsx
git commit -m "feat: add Built For and Benefits sections"
```

---

## Task 19: Security and Comparison sections

**Files:**
- Create: `src/components/sections/Security.tsx`
- Create: `src/components/sections/Comparison.tsx`

- [ ] **Step 1: Write `src/components/sections/Security.tsx`**

```tsx
import { motion } from "framer-motion";
import { ShieldCheck, RefreshCcw, CreditCard } from "lucide-react";
import { useLocale } from "../../context/LocaleContext";
import { Container } from "../ui/Container";
import { fadeUp, staggerChildren } from "../../lib/motion";

const SECURITY_ICONS = [ShieldCheck, RefreshCcw, CreditCard];

export function Security() {
  const { t } = useLocale();

  return (
    <section id="security" className="bg-surface-deep py-20 sm:py-28">
      <Container className="max-w-4xl">
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={fadeUp}
          className="font-heading text-3xl font-bold text-surface sm:text-4xl"
        >
          {t.security.title}
        </motion.h2>
        <motion.p
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={fadeUp}
          className="mt-6 max-w-2xl text-base leading-relaxed text-surface/75"
        >
          {t.security.body}
        </motion.p>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={staggerChildren}
          className="mt-10 grid gap-4 sm:grid-cols-3"
        >
          {t.security.items.map((item, index) => {
            const Icon = SECURITY_ICONS[index];
            return (
              <motion.div
                key={item}
                variants={fadeUp}
                className="flex items-center gap-3 rounded-card border border-surface/10 p-4 transition-colors duration-200 hover:border-primary/40"
              >
                <Icon className="h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
                <span className="text-sm font-medium text-surface/90">{item}</span>
              </motion.div>
            );
          })}
        </motion.div>
      </Container>
    </section>
  );
}
```

- [ ] **Step 2: Write `src/components/sections/Comparison.tsx`**

```tsx
import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { useLocale } from "../../context/LocaleContext";
import { Container } from "../ui/Container";
import { fadeUp } from "../../lib/motion";

export function Comparison() {
  const { t } = useLocale();

  return (
    <section id="comparison" className="bg-surface py-20 sm:py-28">
      <Container>
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={fadeUp}
          className="max-w-2xl font-heading text-3xl font-bold text-ink sm:text-4xl"
        >
          {t.comparison.title}
        </motion.h2>

        <div className="mt-10 hidden overflow-hidden rounded-card border border-border md:block">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-ink text-surface">
                <th className="px-6 py-4 font-heading text-sm font-semibold" scope="col" />
                <th className="px-6 py-4 font-heading text-sm font-semibold" scope="col">
                  {t.comparison.oldWayLabel}
                </th>
                <th className="px-6 py-4 font-heading text-sm font-semibold text-primary" scope="col">
                  {t.comparison.buildWiseProLabel}
                </th>
              </tr>
            </thead>
            <tbody>
              {t.comparison.rows.map((row, index) => (
                <tr key={row.label} className={index % 2 === 0 ? "bg-white" : "bg-surface"}>
                  <th scope="row" className="px-6 py-4 text-sm font-semibold text-ink">
                    {row.label}
                  </th>
                  <td className="px-6 py-4 text-sm text-ink-sec">
                    <span className="flex items-center gap-2">
                      <X className="h-4 w-4 shrink-0 text-ink-sec/50" aria-hidden="true" />
                      {row.oldWay}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-ink">
                    <span className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      {row.buildWisePro}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-10 space-y-4 md:hidden">
          {t.comparison.rows.map((row) => (
            <div key={row.label} className="rounded-card border border-border bg-white p-5">
              <p className="font-heading text-sm font-semibold text-ink">{row.label}</p>
              <p className="mt-3 flex items-start gap-2 text-sm text-ink-sec">
                <X className="mt-0.5 h-4 w-4 shrink-0 text-ink-sec/50" aria-hidden="true" />
                {row.oldWay}
              </p>
              <p className="mt-2 flex items-start gap-2 text-sm font-medium text-ink">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                {row.buildWisePro}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
```

- [ ] **Step 3: Verify the build**

Run: `npm run build`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/components/sections/Security.tsx src/components/sections/Comparison.tsx
git commit -m "feat: add Security and Comparison sections"
```

---

## Task 20: Pricing and FAQ sections

**Files:**
- Create: `src/components/sections/Pricing.tsx`
- Create: `src/components/sections/Faq.tsx`

- [ ] **Step 1: Write `src/components/sections/Pricing.tsx`**

```tsx
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { useLocale } from "../../context/LocaleContext";
import { Container } from "../ui/Container";
import { Button } from "../ui/Button";
import { fadeUp } from "../../lib/motion";

export function Pricing() {
  const { t } = useLocale();

  return (
    <section id="pricing" className="bg-ink py-20 sm:py-28">
      <Container className="flex flex-col items-center">
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={fadeUp}
          className="text-center font-heading text-3xl font-bold text-surface sm:text-4xl"
        >
          {t.pricing.title}
        </motion.h2>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeUp}
          className="relative mt-12 w-full max-w-md"
        >
          <div aria-hidden="true" className="absolute -inset-1 rounded-card bg-primary/30 blur-2xl" />
          <div className="relative rounded-card border border-primary/40 bg-surface-deep p-8">
            <p className="font-heading text-sm font-semibold uppercase tracking-wide text-primary">
              {t.pricing.planName}
            </p>
            <p className="mt-4 flex items-baseline gap-2">
              <span className="font-heading text-4xl font-extrabold text-surface">{t.pricing.price}</span>
              <span className="text-sm text-surface/60">{t.pricing.billingUnit}</span>
            </p>
            <ul className="mt-8 space-y-3">
              {t.pricing.features.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm text-surface/85">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {feature}
                </li>
              ))}
            </ul>
            <Button variant="primary" className="mt-8 w-full">
              {t.pricing.cta}
            </Button>
            <p className="mt-4 text-center text-xs text-surface/50">{t.pricing.microcopy}</p>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}
```

- [ ] **Step 2: Write `src/components/sections/Faq.tsx`**

```tsx
import { motion } from "framer-motion";
import { useLocale } from "../../context/LocaleContext";
import { Container } from "../ui/Container";
import { Button } from "../ui/Button";
import { Accordion } from "../ui/Accordion";
import { fadeUp } from "../../lib/motion";

export function Faq() {
  const { t } = useLocale();

  return (
    <section id="faq" className="bg-surface py-20 sm:py-28">
      <Container className="max-w-3xl">
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={fadeUp}
          className="font-heading text-3xl font-bold text-ink sm:text-4xl"
        >
          {t.faq.title}
        </motion.h2>
        <div className="mt-10 rounded-card border border-border bg-white px-6">
          <Accordion items={t.faq.items} />
        </div>
        <div className="mt-12 flex justify-center">
          <Button variant="primary">{t.faq.secondaryCta}</Button>
        </div>
      </Container>
    </section>
  );
}
```

- [ ] **Step 3: Verify the build**

Run: `npm run build`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/components/sections/Pricing.tsx src/components/sections/Faq.tsx
git commit -m "feat: add Pricing and FAQ sections"
```

---

## Task 21: Final CTA section

**Files:**
- Create: `src/components/sections/FinalCta.tsx`

- [ ] **Step 1: Write the file**

```tsx
import { motion } from "framer-motion";
import { useLocale } from "../../context/LocaleContext";
import { Container } from "../ui/Container";
import { Button } from "../ui/Button";
import { fadeUp } from "../../lib/motion";

export function FinalCta() {
  const { t } = useLocale();

  return (
    <section className="relative overflow-hidden bg-ink py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/20 blur-3xl motion-safe:animate-float"
      />
      <Container className="relative flex flex-col items-center text-center">
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={fadeUp}
          className="max-w-2xl font-heading text-3xl font-bold text-surface sm:text-4xl"
        >
          {t.finalCta.title}
        </motion.h2>
        <motion.p
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={fadeUp}
          className="mt-6 max-w-2xl text-base leading-relaxed text-surface/75"
        >
          {t.finalCta.body}
        </motion.p>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={fadeUp}
          className="mt-8 flex flex-col items-center gap-3"
        >
          <Button variant="primary">{t.finalCta.cta}</Button>
          <p className="text-xs text-surface/60">{t.finalCta.microcopy}</p>
        </motion.div>
        <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2">
          {t.finalCta.trustItems.map((item) => (
            <li key={item} className="flex items-center gap-2 text-sm text-surface/70">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
```

- [ ] **Step 2: Verify the build**

Run: `npm run build`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/sections/FinalCta.tsx
git commit -m "feat: add Final CTA section"
```

---

## Task 22: Assemble App.tsx and wire up main.tsx

**Files:**
- Create: `src/App.tsx`
- Modify: `src/main.tsx` (replace the Task 1 placeholder)

- [ ] **Step 1: Write `src/App.tsx`**

Section order and background rhythm: Hero(dark) → Problem(light) → Solution(dark) → HowItWorks(light) → BuiltFor(light) → Benefits(light) → Security(deep dark) → Comparison(light) → Pricing(dark) → FAQ(light) → FinalCta(dark). Social Proof is not rendered (no real content exists per the design spec), so there's no gap or orphaned CTA to account for — this list is the complete, final section order.

```tsx
import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { Header } from "./components/layout/Header";
import { Footer } from "./components/layout/Footer";
import { Hero } from "./components/sections/Hero";
import { Problem } from "./components/sections/Problem";
import { Solution } from "./components/sections/Solution";
import { HowItWorks } from "./components/sections/HowItWorks";
import { BuiltFor } from "./components/sections/BuiltFor";
import { Benefits } from "./components/sections/Benefits";
import { Security } from "./components/sections/Security";
import { Comparison } from "./components/sections/Comparison";
import { Pricing } from "./components/sections/Pricing";
import { Faq } from "./components/sections/Faq";
import { FinalCta } from "./components/sections/FinalCta";
import { useLocale } from "./context/LocaleContext";

export function App() {
  const { t, locale } = useLocale();

  useEffect(() => {
    document.title = t.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", t.meta.description);
  }, [t, locale]);

  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <main>
        <Hero />
        <Problem />
        <Solution />
        <HowItWorks />
        <BuiltFor />
        <Benefits />
        <Security />
        <Comparison />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </MotionConfig>
  );
}
```

- [ ] **Step 2: Replace `src/main.tsx`**

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { LocaleProvider } from "./context/LocaleContext";
import { App } from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LocaleProvider>
      <App />
    </LocaleProvider>
  </StrictMode>
);
```

- [ ] **Step 3: Verify the full build**

Run: `npm run build`
Expected: `tsc -b` passes and Vite prints `✓ built in ...` with no warnings about unused exports/imports.

- [ ] **Step 4: Run the full test suite**

Run: `npm test`
Expected: all 9 tests pass (4 from `shouldRenderSection.test.ts`, 5 from `LocaleContext.test.tsx`).

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx src/main.tsx
git commit -m "feat: assemble full landing page in App.tsx"
```

---

## Task 23: Manual verification pass

This task has no new files — it's the checklist from the design spec's §10, run against the real dev server.

- [ ] **Step 1: Start the dev server and open it in the browser**

Run: `npm run dev` (leave it running), then open the printed local URL (typically `http://localhost:5173`) in the browser tool.

- [ ] **Step 2: Verify en-US renders correctly**

Confirm the page loads in English by default (assuming a non-Portuguese browser locale), all 11 sections appear in order, no `[PLACEHOLDER]` text or empty gaps appear anywhere (especially where Social Proof was removed — Benefits should flow directly into Security with no dead space or orphaned CTA).

- [ ] **Step 3: Verify pt-BR switching**

Click the language switcher (header and footer). Confirm every section's text updates to Portuguese, `<html lang>` changes to `pt-BR` (inspect via devtools), and reloading the page keeps the chosen language (localStorage persistence).

- [ ] **Step 4: Verify responsiveness**

Resize to mobile (375px), tablet (768px), and desktop (1280px+) widths. Confirm: the header collapses to the hamburger menu below `md`, the comparison table becomes stacked cards below `md`, no horizontal scrollbar appears at any width, and CTA buttons remain full-width and tappable on mobile.

- [ ] **Step 5: Verify keyboard navigation**

Tab through the header nav, language switcher, hero CTA, FAQ accordion triggers, and footer links. Confirm a visible focus ring appears on every stop and the FAQ accordion opens/closes with Enter/Space.

- [ ] **Step 6: Verify reduced motion**

Enable "reduce motion" in the OS/browser settings, reload the page, and confirm the hero's floating blobs, scroll-triggered reveals, and accordion expand/collapse no longer animate (content still appears, just without motion).

- [ ] **Step 7: Stop the dev server**

Once verification is complete, stop the `npm run dev` process.

- [ ] **Step 8: Final commit (only if any fixes were made during verification)**

If Step 2–6 surfaced any issues and you fixed them, commit those fixes with a message describing what was wrong, e.g.:

```bash
git add -A
git commit -m "fix: correct mobile menu focus state found during manual QA"
```

If no issues were found, skip this step — there's nothing to commit.

---

## Known follow-up (not part of this plan)

Every CTA button in this build (`Comece Grátis por 14 Dias` / `Start Your Free 14-Day Trial`) is a `<button>` with no navigation wired up, because the real trial-signup destination URL doesn't exist yet. Before this page goes live, the user needs to supply that URL so the buttons can be turned into real links (or wired to whatever signup flow they use).
