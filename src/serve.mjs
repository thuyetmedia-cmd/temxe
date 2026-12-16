import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, resolve, sep } from "node:path";

const root = resolve("dist");
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp",
  ".svg": "image/svg+xml", ".xml": "application/xml; charset=utf-8", ".txt": "text/plain; charset=utf-8" };

createServer((request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    const target = resolve(root, "." + path);
    if (target !== root && !target.startsWith(root + sep)) throw new Error("Invalid path");
    const files = [target, target + ".html", resolve(target, "index.html")];
    const file = files.find((candidate) => existsSync(candidate) && statSync(candidate).isFile());
    if (!file) { response.writeHead(404); response.end("Not found"); return; }
    response.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream" });
    createReadStream(file).pipe(response);
  } catch {
    response.writeHead(400);
    response.end("Bad request");
  }
}).listen(8000, "127.0.0.1", () => console.log("http://localhost:8000"));
