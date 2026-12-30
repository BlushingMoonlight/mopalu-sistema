// O servidor: a saúde, a página de privacidade, a compressão, o "não mudou", o jogo que ele não entrega e a parada limpa. Uso: node testes/servidor.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {ligar} from './apoio.mjs';
import {lerArquivo, macho, montar} from '../scripts/textos.mjs';
const s = await ligar(), pedir = (caminho, op = {}) => new Promise((ok, erro) => {
  http.request(s.url + '/', {path: caminho, ...op}, r => { const p = []; r.on('data', d => p.push(d)); r.on('end', () => ok({st: r.statusCode, cab: r.headers, corpo: Buffer.concat(p)})); }).on('error', erro).end();
});
try {
  const saude = await pedir('/saude');
  assert.equal(saude.st, 200); assert.equal(String(saude.corpo), 'ok');
  const pagina = await pedir('/privacidade.html');
  assert.equal(pagina.st, 200); assert.match(String(pagina.corpo), /<h2[^>]*>Regras e privacidade<\/h2>/);
  for (const [nome, valor] of Object.entries({'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'strict-transport-security': 'max-age=31536000',
    'content-security-policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"})) assert.equal(pagina.cab[nome], valor);
  assert.equal(pagina.cab['cache-control'], 'no-cache');
  const br = await pedir('/textos.js', {headers: {'accept-encoding': 'gzip, br'}}), cru = await pedir('/textos.js');
  assert.equal(br.cab['content-encoding'], 'br'); assert.equal(cru.cab['content-encoding'], undefined); assert.ok(br.corpo.length < cru.corpo.length / 2);
  for (const e of [br.cab.etag, `W/${br.cab.etag}`, `"outra", ${br.cab.etag}`]) assert.equal((await pedir('/textos.js', {headers: {'if-none-match': e}})).st, 304);
  assert.equal((await pedir('/textos.js', {headers: {'accept-encoding': 'br;q=0, gzip;q=0'}})).cab['content-encoding'], undefined);
  assert.equal((await pedir('/fontes/figtree-latin-wght-normal.woff2')).cab['content-type'], 'font/woff2');
  // Tudo o que a página pede está no ar, com as letras que ela usa; do resto da pasta jogo/, nada: nem a raiz, nem o jogo (DEC-043).
  const JOGO = path.join(import.meta.dirname, '../jogo'), css = fs.readFileSync(path.join(JOGO, 'fontes/fontes.css'), 'utf8'), pede = new Set(['privacidade.html', 'fontes/OFL-figtree.txt', 'fontes/OFL-grandstander.txt']);
  for (const [, u] of String(pagina.corpo).matchAll(/(?:src|href)="(?!data:)([^"]+)"/g)) pede.add(u);
  for (const [, u] of css.matchAll(/font-family:'(?:Figtree|Grandstander)'[^}]*url\(([^)]+)\)/g)) pede.add(`fontes/${u}`);
  assert.equal(pede.size, 13);
  for (const f of fs.readdirSync(JOGO, {recursive: true, withFileTypes: true}).filter(e => e.isFile()).map(e => path.relative(JOGO, path.join(e.parentPath, e.name)))) assert.equal((await pedir(`/${f}`)).st, pede.has(f) ? 200 : 404, f);
  const raiz = await pedir('/'); assert.deepEqual([raiz.st, String(raiz.corpo)], [404, 'Não encontrado']);
  assert.equal((await pedir('/privacidade.html', {method: 'HEAD'})).corpo.length, 0);
  for (const fora of ['/jogo/index.html', '/nada.js', '/../package.json', '/..%2fpackage.json', '/servidor/servidor.mjs', '/%', '//etc/passwd', '/__proto__']) assert.equal((await pedir(fora)).st, 404, fora);
  assert.equal((await pedir('/', {method: 'POST'})).st, 405);
  await s.parar();
  assert.equal(s.filho.exitCode, 0, 'a parada tem que ser limpa');
  // Os textos: a conferência acusa variante da fêmea que falta, colchete torto e "ele" novo sem variante.
  const estraga = (l, f) => montar(q => { const v = lerArquivo(q); if (q === l || l === '*') f(v, q); return v; }).erros, i = lerArquivo('pt').indexOf('Tudo bem com [ele|ela].');
  assert.deepEqual(estraga('nada', () => {}), []); for (const l of ['en', 'es', 'fr', 'de', 'it', 'nl', 'pl']) { const v = lerArquivo(l), k = v.findIndex(s => /\[(he|él|il|ihm|lui|hij|nim)\|/.test(s)); assert.ok(k >= 0, l); assert.ok(estraga(l, w => { w[k] = macho(w[k]); }).length, l); }
  assert.ok(estraga('en', v => { v[i] = "[He|She's doing fine."; }).some(e => e.includes('colchete'))); assert.ok(estraga('*', (v, l) => { v.push(l === 'pt' ? 'Ele está cansado de esperar.' : 'x'); }).some(e => e.includes('fala do bichinho')));
  console.log('Servidor: tudo certo.');
} finally { s.filho.kill('SIGKILL'); }
