// Builds the static site into docs/, which GitHub Pages serves. Every page gets the shared
// layout and, in its head, the one script line from snippet.html, the way a customer pastes it
// into their site's shared layout. Run with `node build.mjs`.
import { createHash } from "node:crypto";
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const out = join(root, "docs");

const read = (name) => readFile(join(root, name), "utf8");

/** The address the site is served under, like "/guesswork-demo"; empty at a domain's root. */
const { base } = JSON.parse(await read("site.config.json"));

/** The pasted script line, or nothing when no line has been pasted yet. */
async function snippet() {
  try {
    const line = (await read("snippet.html")).trim();
    return line.includes("<script") ? line : "";
  } catch {
    return "";
  }
}

const line = await snippet();
const notice = line
  ? ""
  : '<p class="notice">No snippet yet. Paste the script line from the dashboard into <code>snippet.html</code> and build again.</p>';
// The stylesheet's address changes with its content, so a browser never pairs a new page with an old cached sheet.
const css = await read("src/site.css");
const cssVersion = createHash("sha256").update(css).digest("hex").slice(0, 10);
const layout = (await read("src/layout.html")).replace("/site.css", `/site.css?v=${cssVersion}`);

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const file of await readdir(join(root, "src/pages"))) {
  const body = await read(`src/pages/${file}`);
  const html = layout
    .replace("<!-- SNIPPET -->", line)
    .replace("<!-- NOTICE -->", notice)
    .replace("<!-- PAGE -->", body)
    .replaceAll("{{BASE}}", base);
  await writeFile(join(out, file), html);
}
await cp(join(root, "src/site.css"), join(out, "site.css"));
// Tells GitHub Pages to serve the files as they are.
await writeFile(join(out, ".nojekyll"), "");
console.log(`Built docs/ for ${base || "/"}${line ? "" : " (no snippet pasted yet)"}`);
