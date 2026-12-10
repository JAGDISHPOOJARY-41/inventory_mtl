/**
 * MTL Inventory Management System - Zero-Dependency Windows Desktop Launcher
 * Serves MTL-Inventory-System on http://127.0.0.1:18080 (preserving localStorage)
 * and opens it in a standalone native Windows App Window (no browser tabs/URL bar).
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PORT = 18080;
const ROOT_DIR = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8'
};

function findBrowserExecutable() {
  const candidates = [
    path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Microsoft\\Edge\\Application\\msedge.exe'),
    path.join(process.env['ProgramFiles'] || 'C:\\Program Files', 'Microsoft\\Edge\\Application\\msedge.exe'),
    path.join(process.env['ProgramFiles'] || 'C:\\Program Files', 'Google\\Chrome\\Application\\chrome.exe'),
    path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Google\\Chrome\\Application\\chrome.exe'),
    path.join(process.env['LocalAppData'] || '', 'Google\\Chrome\\Application\\chrome.exe')
  ];
  return candidates.find(p => p && fs.existsSync(p)) || null;
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const safePath = path.normalize(urlPath === '/' ? '/login.html' : urlPath).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(ROOT_DIR, safePath);

  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'login.html');
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  const appUrl = `http://127.0.0.1:${PORT}/login.html`;
  const browser = findBrowserExecutable();

  if (!browser) {
    console.log(`MTL Inventory Management System is running at ${appUrl}`);
    return;
  }

  const profileDir = path.join(os.homedir(), 'AppData', 'Local', 'MTL-IMS-DesktopProfile');
  const args = [
    `--app=${appUrl}`,
    `--user-data-dir=${profileDir}`,
    '--window-size=1380,860',
    '--new-window'
  ];

  const child = spawn(browser, args, { stdio: 'ignore' });
  child.on('exit', () => {
    server.close(() => process.exit(0));
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    // Another instance is already serving on PORT; open app window directly
    const browser = findBrowserExecutable();
    if (browser) {
      const profileDir = path.join(os.homedir(), 'AppData', 'Local', 'MTL-IMS-DesktopProfile');
      spawn(browser, [
        `--app=http://127.0.0.1:${PORT}/login.html`,
        `--user-data-dir=${profileDir}`,
        '--window-size=1380,860',
        '--new-window'
      ], { detached: true, stdio: 'ignore' }).unref();
    }
    process.exit(0);
  }
  console.error('Desktop server error:', err);
  process.exit(1);
});
