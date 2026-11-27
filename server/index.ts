import express from "express";
import fs from "fs";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";
import { rateLimit, securityHeaders } from "./security.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const server = createServer(app);

  // The published app runs behind one trusted reverse proxy; req.ip must not
  // be derived from an arbitrary client-supplied X-Forwarded-For value.
  app.set("trust proxy", 1);
  app.disable("x-powered-by");
  app.use(securityHeaders);
  app.use(rateLimit);
  app.use(express.json({ limit: "32kb" }));

  // Serve static files from dist/public in production
  const staticPath =
    process.env.NODE_ENV === "production"
      ? path.resolve(__dirname, "public")
      : path.resolve(__dirname, "..", "dist", "public");

  app.use(express.static(staticPath));

  // Serve the matching pre-rendered localized page for extensionless public URLs.
  app.get("/{*splat}", (req, res, next) => {
    const normalizedPath = req.path.replace(/\/+$/, "") || "/";
    const routeFile = normalizedPath === "/" ? "/index.html" : `${normalizedPath}.html`;
    const staticRoot = path.resolve(staticPath);
    const candidate = path.resolve(staticRoot, `.${routeFile}`);
    if (!candidate.startsWith(`${staticRoot}${path.sep}`) || !fs.existsSync(candidate)) {
      return next();
    }
    return res.sendFile(candidate);
  });

  // Handle unknown client-side routes with the application shell.
  app.get("/{*splat}", (_req, res) => {
    res.sendFile(path.join(staticPath, "index.html"));
  });

  const port = process.env.PORT || 3000;

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
