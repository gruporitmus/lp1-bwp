import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { LocaleProvider, useLocale } from "./LocaleContext";

function Probe() {
  const { locale, setLocale, t } = useLocale();
  return <><span data-testid="locale">{locale}</span><span data-testid="headline">{t.hero.title}</span><button onClick={() => setLocale("pt-BR")}>switch</button></>;
}

describe("LocaleProvider", () => {
  beforeEach(() => window.localStorage.clear());
  it("uses browser Portuguese on a first visit", () => {
    vi.spyOn(window.navigator, "language", "get").mockReturnValue("pt-BR");
    render(<LocaleProvider><Probe /></LocaleProvider>);
    expect(screen.getByTestId("locale")).toHaveTextContent("pt-BR");
  });
  it("persists an explicit language change and updates the document language", () => {
    render(<LocaleProvider><Probe /></LocaleProvider>);
    fireEvent.click(screen.getByText("switch"));
    expect(document.documentElement.lang).toBe("pt-BR");
    expect(window.localStorage.getItem("bwp-locale")).toBe("pt-BR");
  });
});
