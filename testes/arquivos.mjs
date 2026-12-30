// O jogo aberto num navegador, só para os testes, as fotografias e o vídeo: o servidor de verdade não o entrega (DEC-043).
// `servirJogo` põe a pasta jogo/ numa porta livre deste computador; `comoNoAplicativo` a põe no endereço de dentro do aplicativo, para o online.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
const JOGO = path.resolve(import.meta.dirname, '../jogo');
export const APP = 'https://appassets.androidplatform.net';
const TIPOS = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8'};
/** O arquivo e os cabeçalhos do aplicativo (CABECALHOS do Tela.kt), ou null se não existe. */
function ler(nome, servidor = '') {
  const f = path.join(JOGO, nome === '/' ? 'index.html' : path.normalize(nome));
  if (!fs.statSync(f, {throwIfNoEntry: false})?.isFile()) return null;
  return {body: fs.readFileSync(f), headers: {'Content-Type': TIPOS[path.extname(f)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' ${servidor} ${servidor.replace(/^http/, 'ws')}; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`}};
}
export async function servirJogo() {
  const h = http.createServer((p, r) => { const a = ler(new URL(p.url, 'http://x').pathname); r.writeHead(a ? 200 : 404, a?.headers); r.end(a?.body); });
  await new Promise(ok => h.listen(0, '127.0.0.1', ok));
  return {url: `http://127.0.0.1:${h.address().port}`, parar: () => new Promise(ok => { h.close(ok); h.closeAllConnections(); })};
}
export async function comoNoAplicativo(pg, servidor) {
  await pg.route(`${APP}/**`, r => { const a = ler(new URL(r.request().url()).pathname.replace(/^\/jogo/, ''), servidor); return r.fulfill(a ?? {status: 404}); });
  await pg.addInitScript(([u, casa]) => { if (location.origin === casa) window.MOPALU_SERVIDOR = u; }, [servidor, APP]);
}
