const fs = require('node:fs');
const path = require('node:path');

const rootDir = path.resolve(process.cwd(), '../..');
const roomDir = path.resolve(process.cwd(), '..');
const currentDir = process.cwd();

const MIME_TYPES = {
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
      name: 'serve-room-assets',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (!req.url) return next();

          if (req.url === '/kamar_blsm' || req.url.startsWith('/kamar_blsm/')) {
            req.url = req.url.slice('/kamar_blsm'.length) || '/';
          }

          const rawPath = req.url.split('?')[0];
          const urlPath = decodeURIComponent(rawPath).replace(/^\/+/, '');
          if (!urlPath) return next();

          const localFile = path.resolve(currentDir, urlPath);
          if (fs.existsSync(localFile)) return next();

          for (const baseDir of [roomDir, rootDir]) {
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
