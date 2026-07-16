export function shouldRenderSection(section: unknown, requiredFields: string[]): boolean {
  if (!section || typeof section !== "object") return false;

  return requiredFields.every((field) => {
    const value = (section as Record<string, unknown>)[field];
    return Array.isArray(value)
      ? value.length > 0
      : typeof value === "string" && value.trim().length > 0;
  });
}
