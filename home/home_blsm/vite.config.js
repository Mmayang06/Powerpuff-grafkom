const fs = require('node:fs');
const path = require('node:path');

const rootDir = path.resolve(process.cwd(), '../..');
const homeDir = path.resolve(process.cwd(), '..');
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
      name: 'serve-home-assets',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (!req.url) return next();

          if (req.url === '/home_blsm' || req.url.startsWith('/home_blsm/')) {
            req.url = req.url.slice('/home_blsm'.length) || '/';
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
