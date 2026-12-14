import { cp, mkdir } from "node:fs/promises";

await mkdir("dist", { recursive: true });
for (const file of ["manifest.webmanifest", "icon.svg", "sw.js", "MCP_SETUP.md"]) {
  try {
    await cp(file, `dist/${file}`);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}
