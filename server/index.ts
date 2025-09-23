import "dotenv/config";
import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";

const app = express();

// Fix browser session cookie conflicts BEFORE any other middleware
app.use((req, res, next) => {
  // Handle conflicting session cookies from browser
  if (
    req.headers.cookie &&
    req.headers.cookie.includes("connect.sid") &&
    req.headers.cookie.includes("foxybd.sid")
  ) {
    const cookies = req.headers.cookie.split(";");
    const foxybdCookie = cookies.find((c) =>
      c.trim().startsWith("foxybd.sid=")
    );
    if (foxybdCookie) {
      // Replace entire cookie header with only foxybd session cookie
      req.headers.cookie = foxybdCookie.trim();
      console.log(
        "[SESSION FIX] Browser cookie conflict resolved at entry point"
      );
    }
  }
  next();
});

// CORS configuration for cross-origin requests
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization, Cookie"
  );
  res.header("Access-Control-Allow-Credentials", "true");

  // Handle preflight requests
  if (req.method === "OPTIONS") {
    res.sendStatus(200);
    return;
  }

  next();
});

// PERMANENT CACHE BUSTING - Force browser to always fetch fresh data
app.use((req, res, next) => {
  // Add aggressive cache-busting headers
  res.header(
    "Cache-Control",
    "no-store, no-cache, must-revalidate, proxy-revalidate"
  );
  res.header("Pragma", "no-cache");
  res.header("Expires", "0");
  res.header("Surrogate-Control", "no-store");
  res.header("ETag", `"${Date.now()}-${Math.random()}"`);
  res.header("Last-Modified", new Date().toUTCString());

  // Force revalidation for images and API responses
  if (
    req.path.includes("/api/") ||
    req.path.includes("image") ||
    req.path.includes(".jpg") ||
    req.path.includes(".png") ||
    req.path.includes(".svg")
  ) {
    res.header(
      "Cache-Control",
      "no-cache, no-store, must-revalidate, max-age=0"
    );
    res.header("Vary", "Accept-Encoding, User-Agent");
  }

  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

// Add global anti-cache headers for all images
app.use((req, res, next) => {
  if (
    req.url.includes(".jpg") ||
    req.url.includes(".jpeg") ||
    req.url.includes(".png") ||
    req.url.includes(".gif") ||
    req.url.includes(".webp")
  ) {
    res.setHeader(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0, s-maxage=0"
    );
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    res.setHeader("ETag", "no-cache-" + Date.now());
  }
  next();
});

// Removed conflicting orders router - using main routes.ts for all API endpoints

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on port 5000
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  
const port = Number(process.env.PORT) || 5000;
const host = "0.0.0.0";
// const host = "127.0.0.1";
server.listen(port, host, () => {
  log(`serving on http://${host}:${port}`);
});
  // const port = 5000;
  // server.listen(
  //   {
  //     port,
  //     host: "0.0.0.0",
  //     reusePort: true,
  //   },
  //   () => {
  //     log(`serving on port ${port}`);
  //   }
  // );
})();
