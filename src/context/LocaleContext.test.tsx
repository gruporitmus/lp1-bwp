import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { LocaleProvider, useLocale } from "./LocaleContext";

function Probe() {
  const { locale, setLocale, t } = useLocale();
  return <><span data-testid="locale">{locale}</span><span data-testid="headline">{t.hero.title}</span><button onClick={() => setLocale("pt-BR")}>switch-pt</button><button onClick={() => setLocale("es")}>switch-es</button></>;
}

describe("LocaleProvider", () => {
  beforeEach(() => window.localStorage.clear());
  it("uses browser Portuguese on a first visit", () => {
    vi.spyOn(window.navigator, "language", "get").mockReturnValue("pt-BR");
    render(<LocaleProvider><Probe /></LocaleProvider>);
    expect(screen.getByTestId("locale").textContent).toBe("pt-BR");
  });
  it("uses browser Spanish on a first visit", () => {
    vi.spyOn(window.navigator, "language", "get").mockReturnValue("es-MX");
    render(<LocaleProvider><Probe /></LocaleProvider>);
    expect(screen.getByTestId("locale").textContent).toBe("es");
  });
  it("persists an explicit language change and updates the document language", () => {
    render(<LocaleProvider><Probe /></LocaleProvider>);
    fireEvent.click(screen.getByText("switch-es"));
    expect(document.documentElement.lang).toBe("es");
    expect(window.localStorage.getItem("bwp-locale")).toBe("es");
  });
});
