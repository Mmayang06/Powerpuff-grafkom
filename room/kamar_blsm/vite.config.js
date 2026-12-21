const fs = require('node:fs');
const path = require('node:path');

const roomDir = path.resolve(process.cwd(), '..');
const currentDir = process.cwd();

const MIME_TYPES = {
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

          const parentFile = path.resolve(roomDir, urlPath);
          if (
            parentFile.startsWith(roomDir + path.sep) &&
            fs.existsSync(parentFile) &&
            fs.statSync(parentFile).isFile()
          ) {
            const ext = path.extname(parentFile).toLowerCase();
            if (MIME_TYPES[ext]) {
              res.setHeader('Content-Type', MIME_TYPES[ext]);
            }
            fs.createReadStream(parentFile).pipe(res);
            return;
          }

          next();
        });
      },
    },
  ],
};
