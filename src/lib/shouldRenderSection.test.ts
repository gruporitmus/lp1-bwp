import { describe, expect, it } from "vitest";
import { shouldRenderSection } from "./shouldRenderSection";

describe("shouldRenderSection", () => {
  it("rejects absent and empty required fields", () => {
    expect(shouldRenderSection(null, ["title"])).toBe(false);
    expect(shouldRenderSection({ title: " " }, ["title"])).toBe(false);
    expect(shouldRenderSection({ items: [] }, ["items"])).toBe(false);
  });
  it("accepts populated string and array fields", () => {
    expect(shouldRenderSection({ title: "Ready", items: ["one"] }, ["title", "items"])).toBe(true);
  });
});
