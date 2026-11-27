// Serves docs/ on localhost the way GitHub Pages does: under the base path, and with
// /pricing answering from pricing.html. Run with `node serve.mjs` after `node build.mjs`.
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const docs = join(root, "docs");
const { base } = JSON.parse(await readFile(join(root, "site.config.json"), "utf8"));
const port = Number(process.argv[process.argv.indexOf("--port") + 1]) || 4200;

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8" };

async function find(path) {
  const clean = normalize(path).replace(/^([/\\]|\.\.)+/, "");
  const tries = extname(clean) ? [clean] : [`${clean || "index"}.html`, join(clean, "index.html")];
  for (const name of tries) {
    try {
      return { body: await readFile(join(docs, name)), type: TYPES[extname(name)] ?? "text/plain" };
    } catch {
      // Try the next spelling.
    }
  }
  return null;
}

createServer(async (request, response) => {
  const { pathname } = new URL(request.url ?? "/", `http://localhost:${port}`);
  if (base && !pathname.startsWith(base)) {
    response.writeHead(302, { location: `${base}/` });
    response.end();
    return;
  }
  const found = await find(pathname.slice(base.length).replace(/\/+$/, ""));
  if (found) {
    response.writeHead(200, { "content-type": found.type, "cache-control": "no-store" });
    response.end(found.body);
    return;
  }
  response.writeHead(404, { "content-type": TYPES[".html"] });
  response.end(await readFile(join(docs, "404.html")));
}).listen(port, () => console.log(`Demo site on http://localhost:${port}${base}/`));
