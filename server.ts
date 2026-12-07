import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import https from "https";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Proxy Google Drive audio to bypass restrictive iFrame and CORS blocks
  app.get("/api/audio/:id", (req, res) => {
    const fileId = req.params.id;
    const driveUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;
    
    res.setHeader('Content-Type', 'audio/wav');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Access-Control-Allow-Origin', '*');

    // Follow redirects manually if needed, or pipe directly
    const fetchStream = (url: string) => {
      https.get(url, (driveRes) => {
        if (driveRes.statusCode === 301 || driveRes.statusCode === 302 || driveRes.statusCode === 303) {
          if (driveRes.headers.location) {
            return fetchStream(driveRes.headers.location);
          }
        }
        driveRes.pipe(res);
      }).on('error', (err) => {
        console.error("Audio proxy error:", err);
        res.status(500).end();
      });
    };

    fetchStream(driveUrl);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
