// Tiny static server for local preview: npm run dev → http://localhost:4173
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" };
createServer(async (req, res) => {
  const path = normalize(join("src", req.url === "/" ? "index.html" : req.url));
  try {
    const body = await readFile(path);
    res.writeHead(200, { "content-type": types[extname(path)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404); res.end("not found");
  }
}).listen(4173, () => console.log("http://localhost:4173"));
