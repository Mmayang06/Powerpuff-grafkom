const fs = require('node:fs');
const path = require('node:path');

const roomDir = process.cwd();
const rootDir = path.resolve(roomDir, '..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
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
  server: {
    fs: {
      allow: [rootDir],
    },
  },
  plugins: [
    {
      name: 'serve-root-assets-for-room',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (!req.url) return next();

          const rawPath = req.url.split('?')[0];
          const urlPath = decodeURIComponent(rawPath).replace(/^\/+/, '');
          if (!urlPath) return next();

          const localFile = path.resolve(roomDir, urlPath);
          if (fs.existsSync(localFile)) return next();

          const candidate = path.resolve(rootDir, urlPath);
          if (
            candidate.startsWith(rootDir + path.sep) &&
            fs.existsSync(candidate) &&
            fs.statSync(candidate).isFile()
          ) {
            const ext = path.extname(candidate).toLowerCase();
            if (MIME_TYPES[ext]) {
              res.setHeader('Content-Type', MIME_TYPES[ext]);
            }
            fs.createReadStream(candidate).pipe(res);
            return;
          }

          next();
        });
      },
    },
  ],
};
