export type Locale = "en-US" | "pt-BR";
export type Item = { title: string; description: string };
export type Step = Item & { number: string; imageAlt: string };
export type FaqItem = { question: string; answer: string };

export interface LandingPageContent {
  meta: { title: string; description: string };
  chrome: { nav: { label: string; href: string }[]; languageSwitcherLabel: string; footerTagline: string; footerRights: string };
  hero: Item & { cta: string; microcopy: string; trustItems: string[] };
  problem: { eyebrow: string; title: string; body: string[]; tools: string[]; prompt: string };
  solution: { eyebrow: string; title: string; body: string[] };
  howItWorks: { title: string; steps: Step[]; cta: string };
  builtFor: { title: string; items: Item[] };
  benefits: { title: string; items: Item[] };
  security: { title: string; body: string; items: string[] };
  comparison: { title: string; oldWay: string; buildWisePro: string; rows: { label: string; old: string; new: string }[] };
  pricing: { title: string; plan: string; price: string; unit: string; features: string[]; cta: string; microcopy: string };
  faq: { title: string; items: FaqItem[]; cta: string };
  finalCta: Item & { cta: string; microcopy: string; trustItems: string[] };
}
