const fs = require('node:fs');
const path = require('node:path');

const rootDir = path.resolve(process.cwd(), '../..');
const homeDir = path.resolve(process.cwd(), '..');
const currentDir = process.cwd();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.obj': 'text/plain',
  '.mtl': 'text/plain',
};

module.exports = {
  plugins: [
    {
      name: 'serve-map-assets',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (!req.url) return next();

          if (req.url === '/map' || req.url.startsWith('/map/')) {
            req.url = req.url.slice('/map'.length) || '/';
          }

          const rawPath = req.url.split('?')[0];
          const urlPath = decodeURIComponent(rawPath).replace(/^\/+/, '');
          if (!urlPath) return next();

          const localFile = path.resolve(currentDir, urlPath);
          if (fs.existsSync(localFile)) return next();

          for (const baseDir of [homeDir, rootDir]) {
            const candidate = path.resolve(baseDir, urlPath);
            if (
              candidate.startsWith(baseDir + path.sep) &&
              fs.existsSync(candidate) &&
              fs.statSync(candidate).isFile()
            ) {
              const ext = path.extname(candidate).toLowerCase();
              if (MIME_TYPES[ext]) {
                res.setHeader('Content-Type', MIME_TYPES[ext]);
              }
              res.setHeader('Cache-Control', 'no-store');
              fs.createReadStream(candidate).pipe(res);
              return;
            }
          }

          next();
        });
      },
    },
  ],
};

