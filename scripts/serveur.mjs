// Petit serveur statique (sans dépendance) pour servir public/ en local et pendant les tests en CI.
// Usage : node scripts/serveur.mjs [port]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const port = Number(process.argv[2] ?? process.env.PORT ?? 4173);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };

createServer(async (req, res) => {
  const chemin = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
  const fichier = normalize(join(racine, chemin === '/' ? 'index.html' : chemin));
  if (!fichier.startsWith(racine)) {
    res.writeHead(403).end();
    return;
  }
  try {
    const contenu = await readFile(fichier);
    res.writeHead(200, { 'Content-Type': types[extname(fichier)] ?? 'application/octet-stream' }).end(contenu);
  } catch {
    res.writeHead(404).end('Introuvable');
  }
}).listen(port, '127.0.0.1', () => console.log(`Mes tâches : http://127.0.0.1:${port}`));
