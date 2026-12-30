// O servidor do Mopalu: responde em /saude e, com banco, cuida da parte online (online.mjs) e da cópia diária do banco (copia.mjs);
// /copia responde se ela está em dia. O jogo não sai daqui: ele só existe dentro do aplicativo (DEC-043). De página, só a de privacidade,
// lida e comprimida uma vez, ao ligar: nenhum arquivo é lido a pedido de alguém, e só existe o que está na lista.
// Uso: node servidor/servidor.mjs
//   PORT          a porta (o padrão é 3000)
//   DATABASE_URL  o Postgres; sem ela, a parte online fica desligada
//   DONO          o nome de jogador de quem é a cobertura do prédio (docs/dokploy.md)
//   DONO_BICHO    o nome do bichinho dele, reservado; vazia, ele escolhe como todos
//   COPIAS        a pasta das cópias do banco; o padrão é o volume ligado em /copias
//   CHAT_LIVRE    "nao" desliga a conversa escrita entre amigos com 18 anos ou mais; na rua, sempre só frases prontas
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import {abrirBanco} from './banco.mjs';
import {criarOnline} from './online.mjs';
import {criarCopias, pastaDasCopias} from './copia.mjs';
import {nomeNao} from './regras.mjs';

const RAIZ = path.resolve(import.meta.dirname, '..', 'jogo');
const PORTA = Number(process.env.PORT ?? 3000);
const TIPOS = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8'};
/** A página de privacidade e tudo o que ela carrega, com a licença das letras. O Dockerfile leva os mesmos arquivos. */
const PAGINA = ['privacidade.html', 'privacidade.js', 'textos.js', 'lingua.js', 'fontes/fontes.css', 'fontes/OFL-figtree.txt', 'fontes/OFL-grandstander.txt',
  'fontes/figtree-latin-wght-normal.woff2', 'fontes/figtree-latin-ext-wght-normal.woff2', ...['', '-ext'].flatMap(e => [700, 800].map(p => `fontes/grandstander-latin${e}-${p}-normal.woff2`))];

const arquivos = new Map();
for (const nome of PAGINA) {
  const tipo = TIPOS[path.extname(nome)], corpo = fs.readFileSync(path.join(RAIZ, nome)), texto = !tipo.startsWith('font/');
  arquivos.set(`/${nome}`, {tipo, corpo, etag: `"${crypto.createHash('sha256').update(corpo).digest('base64url').slice(0, 22)}"`,
    br: texto ? zlib.brotliCompressSync(corpo, {params: {[zlib.constants.BROTLI_PARAM_QUALITY]: 9}}) : null, gzip: texto ? zlib.gzipSync(corpo) : null});
}

/** O DONO escrito de qualquer jeito vira o nome como o jogo guarda (jogo/nome.js): sem acento, sem espaço, em maiúsculas. */
const nomeDoJogo = s => s.normalize('NFD').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);

/** O nome do bichinho do dono, se der para usar: um nome que o jogo recusaria é ignorado, e o log avisa. */
function bichoDoDono() { const n = nomeDoJogo(process.env.DONO_BICHO ?? ''); if (!n) return ''; if (nomeNao(n)) { console.error('DONO_BICHO não serve: de 3 a 10 letras e números, sem palavra feia.'); return ''; } return n; }

// O banco pode demorar mais que o servidor para ligar: o servidor entra no ar na hora, e o online assim que o banco responder.
let online = null, banco = null, copias = null, fechando = false;
const PASTA = pastaDasCopias();
async function ligarOnline(espera = 1000) {
  if (!process.env.DATABASE_URL || fechando) return;
  try {
    banco = await abrirBanco(process.env.DATABASE_URL); if (PASTA) copias = criarCopias({url: process.env.DATABASE_URL, pasta: PASTA});
    await copias?.tira(banco.q);                                    // quem apagou a conta não volta com o banco que acabou de entrar
    online = criarOnline(banco, {aoApagar: id => copias?.apagou(id), chat: process.env.CHAT_LIVRE !== 'nao', dono: nomeDoJogo(process.env.DONO ?? ''), bicho: bichoDoDono()}); console.log('Parte online ligada.');
    if (copias) copias.comeca(banco.q, {gente: () => online?.gente ?? 0}); else console.error('Sem a cópia diária do banco: falta o volume em /copias (docs/dokploy.md).');
  }
  catch (e) { console.error('Parte online esperando o banco:', e.message); banco?.fim().catch(() => {}); banco = null; setTimeout(ligarOnline, espera, Math.min(espera * 2, 60_000)).unref(); }
}

const SEGURANCA = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Strict-Transport-Security': 'max-age=31536000',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()', 'X-Robots-Tag': 'noindex'};

const servidor = http.createServer((pedido, resposta) => {
  const fim = (codigo, cab, corpo) => { resposta.writeHead(codigo, {...SEGURANCA, ...cab}); resposta.end(pedido.method === 'HEAD' ? undefined : corpo); };
  const simples = (codigo, corpo) => fim(codigo, {'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': Buffer.byteLength(corpo)}, corpo);
  if (pedido.url.startsWith('/api/')) {
    if (online) return void online.api(pedido).then(([st, cab, corpo]) => { if (!resposta.destroyed) fim(st, cab, corpo); });
    return fim(200, {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'}, '{"online":false}');
  }
  if (pedido.method !== 'GET' && pedido.method !== 'HEAD') return simples(405, 'Método não aceito');
  const nome = pedido.url.split('?')[0];
  if (nome === '/saude') return simples(200, 'ok');
  if (nome === '/copia') { const [bem, frase] = copias?.estado() ?? [false, 'sem cópia nova']; return simples(bem ? 200 : 503, frase); }
  const a = arquivos.get(nome);
  if (!a) return simples(404, 'Não encontrado');
  // O navegador sempre pergunta se mudou: o texto novo chega na próxima abertura, sem trocar o nome dos arquivos.
  const cab = {'Content-Type': a.tipo, ETag: a.etag, 'Cache-Control': nome.startsWith('/fontes/') ? 'public, max-age=604800' : 'no-cache', Vary: 'Accept-Encoding'};
  if ((pedido.headers['if-none-match'] ?? '').split(',').some(e => e.trim().replace(/^W\//, '') === a.etag)) return fim(304, cab);
  const aceita = (pedido.headers['accept-encoding'] ?? '').split(',').map(p => p.trim()).filter(p => !/;\s*q=0(\.0*)?$/.test(p)).map(p => p.split(';')[0]);
  const cod = a.br && aceita.includes('br') ? 'br' : a.gzip && aceita.includes('gzip') ? 'gzip' : null;
  const corpo = cod ? a[cod] : a.corpo;
  if (cod) cab['Content-Encoding'] = cod;
  fim(200, {...cab, 'Content-Length': corpo.length}, corpo);
});
servidor.requestTimeout = 15_000;
servidor.on('upgrade', (p, s, c) => { s.on('error', () => {}); if (online) online.sobe(p, s, c); else s.end('HTTP/1.1 503 Service Unavailable\r\nConnection: close\r\n\r\n'); });
servidor.listen(PORTA, () => console.log(`Mopalu no ar na porta ${servidor.address().port}, com a página de privacidade`));
// O Dokploy pede para parar a cada versão nova: termina o que está respondendo e sai.
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => {
  fechando = true; online?.fim();
  servidor.close(() => { Promise.resolve(banco?.fim()).finally(() => process.exit(0)); });
  servidor.closeIdleConnections(); setTimeout(() => process.exit(0), 5000).unref();
});
await ligarOnline();
