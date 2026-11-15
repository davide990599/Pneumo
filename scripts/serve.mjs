import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, normalize, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
const port = Number(process.env.PORT || 3000);
const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8"
};
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    let p = decodeURIComponent(url.pathname);
    if (p.endsWith("/")) p += "index.html";
    const file = normalize(join(root, p));
    if (!file.startsWith(root)) { res.writeHead(403).end("Forbidden"); return; }
    let data, status = 200;
    try { data = await readFile(file); } catch { status = 404; data = await readFile(join(root, "404.html")); }
    const ext = extname(file).toLowerCase();
    const headers = {
      "Content-Type": MIME[ext] || "application/octet-stream", "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Cache-Control": [".png", ".svg"].includes(ext) ? "public, max-age=31536000, immutable" : "no-cache"
    };
    if (file.endsWith("sw.js")) headers["Service-Worker-Allowed"] = "/";
    res.writeHead(status, headers); res.end(data);
  } catch { res.writeHead(500).end("Errore interno"); }
}).listen(port, () => console.log("EmoGas Lab → http://localhost:" + port));
