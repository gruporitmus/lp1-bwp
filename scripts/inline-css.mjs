import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const outputDirectory = resolve("dist");
const htmlPath = resolve(outputDirectory, "index.html");
const html = await readFile(htmlPath, "utf8");
const stylesheet = html.match(/<link rel="stylesheet" crossorigin href="([^"]+)">/);

if (!stylesheet) {
  throw new Error("Expected the Vite stylesheet link in dist/index.html.");
}

const css = await readFile(resolve(outputDirectory, stylesheet[1].replace(/^\//, "")), "utf8");
await writeFile(htmlPath, html.replace(stylesheet[0], `<style>${css}</style>`));
