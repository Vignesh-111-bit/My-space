import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Notion OAuth Routes (Simulated for Provision)
  // In a real app, you would use NOTION_CLIENT_ID and NOTION_CLIENT_SECRET
  app.get("/api/notion/auth-url", (req, res) => {
    const clientId = process.env.NOTION_CLIENT_ID;
    const redirectUri = process.env.NOTION_REDIRECT_URI || "http://localhost:3000/auth/callback";
    
    if (!clientId) {
      // If no client ID, we provide a mock or explain
      return res.status(400).json({ error: "NOTION_CLIENT_ID not configured" });
    }

    const authUrl = `https://api.notion.com/v1/oauth/authorize?owner=user&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code`;
    res.json({ url: authUrl });
  });

  app.get("/api/notion/callback", async (req, res) => {
    const { code } = req.query;
    
    // In a real implementation:
    // 1. Exchange code for access_token with Notion API
    // 2. Store tokens securely
    // 3. Return success HTML to close popup
    
    res.send(`
      <html>
        <body style="background: #0f172a; color: white; display: flex; align-items: center; justify-content: center; height: 100vh; font-family: sans-serif;">
          <div style="text-align: center;">
            <h1 style="color: #6366f1;">AuraSync</h1>
            <p>Authentication successful! Synchronizing your Notion workspace...</p>
            <script>
              if (window.opener) {
                window.opener.postMessage({ type: 'NOTION_AUTH_SUCCESS' }, '*');
                setTimeout(() => window.close(), 1500);
              } else {
                window.location.href = '/';
              }
            </script>
          </div>
        </body>
      </html>
    `);
  });

  // API Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
