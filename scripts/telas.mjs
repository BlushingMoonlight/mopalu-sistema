// As telas da página da loja, em 1080 x 1920: `node scripts/telas.mjs`. Saem em docs/loja/telas, uma pasta por idioma.
import fs from 'node:fs';
import path from 'node:path';
import {navegador} from '../testes/apoio.mjs';
import {servirJogo} from '../testes/arquivos.mjs';

const s = await servirJogo(), nav = await navegador(true), PASTA = path.join(import.meta.dirname, '../docs/loja/telas');
for (const l of ['en', 'pt']) {
  const ctx = await nav.newContext({viewport: {width: 360, height: 640}, deviceScaleFactor: 3, isMobile: true, hasTouch: true}), pg = await ctx.newPage(); let n = 0;
  const foto = async (nome, ms = 900) => { await pg.waitForTimeout(ms); await pg.evaluate(() => { if (__mopalu.ui.mode === 'praca') for (let i = 0; i < 160; i++) __mopalu.PZ.T.tick(.05); }); await pg.waitForTimeout(400); await pg.screenshot({path: path.join(PASTA, l, `${++n}-${nome}.jpg`), type: 'jpeg', quality: 92}); };
  const jogo = f => pg.evaluate(`(()=>{const P=__mopalu.PZ,T=P.T,S=__mopalu.S,z=S.pz;T.shut();T.scene=null;(${f})({P,T,S,z});P.lab.h=14})()`);
  fs.mkdirSync(path.join(PASTA, l), {recursive: true});
  await pg.goto(s.url + '/#lab'); await pg.waitForFunction(() => window.__mopalu);
  await pg.evaluate(l => { MopaluLang.set(l); [...document.querySelectorAll('#cast button')].find(b => b.textContent === 'Astro').click(); __mopalu.S.t = Date.UTC(2026, 11, 22, 14); __mopalu.S.P.name = 'NINO'; }, l);
  await foto('aparelho', 2500);
  await pg.click('#out'); await pg.waitForFunction(() => __mopalu.ui.mode === 'praca'); await pg.waitForTimeout(1500);
  await jogo(({P, S, z}) => { z.wel = z.paisP = z.psH = z.vu = 1; z.lar = {t: 'ap', n: 2, i: 3}; P.lab.h = 14; P.lab.rain = false; P.lab.sea = 0; z.bichos = [{id: 1, k: 'gato', c: 0, n: 'MIA', fo: 90, ca: 90, ac: 0, ga: 0}, {id: 2, k: 'cao', c: 1, n: 'BOB', fo: 90, ca: 90, ac: 0, ga: 0}]; });
  await pg.waitForTimeout(6500);
  await jogo(({T}) => T.place(T.my, 22, 24)); await foto('praca');
  await jogo(({P, z}) => { z.obras = {jogos: 1, estufa: 1}; P.CASA.meus(); P.LAR.visit(); }); await foto('casa', 1400);
  await jogo(({P}) => { const o = P.MUNDO, r = window.Terras?.MARCOS; if (r) o.leva(r[1][2], r[1][3] + 1); }); await foto('leste', 1600);
  for (const [i, nome] of [[2, 'ilha'], [5, 'ilhas']]) { await jogo(`({P})=>{const q=window.Historias.ILHAS[${i}];P.MUNDO.leva(q.p[0],q.p[1])}`); await foto(nome, 1600); }
  await jogo(({P}) => P.NOV.lista()); await foto('lista');
  await jogo(({P}) => P.PREDIO.ride(0, 99)); await pg.waitForFunction(() => __mopalu.PZ.T.scene?.lug === 'terraco', null, {timeout: 90_000}); await foto('terraco');
  await ctx.close();
}
await nav.close(); await s.parar(); process.exit();
