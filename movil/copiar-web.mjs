// Copia la web (raíz del repositorio) a movil/www para empaquetarla dentro de las apps.
// Así la app funciona con los mismos archivos que GitHub Pages, sin reescribir nada.
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, '..');
const www = join(aqui, 'www');
const archivos = ['index.html', 'app.js', 'catalogo.js', 'data.js', 'extra.css', 'movil.js', 'privacidad.html', 'vendor'];

rmSync(www, { recursive: true, force: true });
mkdirSync(www, { recursive: true });
for (const f of archivos) cpSync(join(raiz, f), join(www, f), { recursive: true });

// Dentro de la app no hace falta romper caché con ?v=N.
const idx = join(www, 'index.html');
writeFileSync(idx, readFileSync(idx, 'utf8').replace(/\?v=\d+/g, ''));
console.log('Web copiada a', www);
