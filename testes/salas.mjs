// As salas (docs/fluxo/salas.md) no jogo de verdade: toda porta abre uma sala, tudo nela fica ao alcance de quem anda, sair volta à frente do
// lugar, e a compra de um bicho e de um móvel vale depois de salvar e recarregar. Uso: node testes/salas.mjs   (SO, NAVEGADOR e CAPTURAS: testes/apoio.mjs)
import assert from 'node:assert/strict';
import {abrir, navegador} from './apoio.mjs';
import {servirJogo} from './arquivos.mjs';

// Dentro da página: as portas, e a caminhada por dentro (a mesma colisão do jogo) até a coisa de nome `v`; devolve o que ele não alcança.
const POR = `window.__portas = P => [...PracaMapa.O, ...P.MUNDO.T.O].filter(o => o.door && P.SALAS.chave(o));
window.__anda = (T, v) => { const s = T.scene, m = s.mapa, q = [[s.me.x, s.me.y]], ja = new Set(), ok = new Map(); while (q.length) { const [x, y] = q.shift(), p = m.perto({x, y}); if (p && !ok.has(p)) ok.set(p, [x, y]); if (p && p.v === v) { [s.me.x, s.me.y] = [x, y]; return true; } for (const [a, b] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) { const X = x + a, Y = y + b, k = X + ',' + Y; if (X < 2 || X > m.W - 18 || Y < 50 || Y > 150 || ja.has(k) || m.hit(X, Y)) continue; ja.add(k); q.push([X, Y]); } } const tem = new Set([...ok.keys()].map(p => p.v)); return v ? false : m.ac.filter(p => !tem.has(p.v)).map(p => p.v); };`;
const casos = {
  async 'toda porta abre uma sala, com tudo ao alcance, e sair volta à frente dela'({abre}) {
    const j = await abre(); await j.cidade(); await j.pg.evaluate(POR);
    const r = await j.jogo(({P, T, S}) => {
      const ruins = [], nomes = [], corre = s => { for (let i = 0; i < s * 20; i++) T.tick(.05); };
      for (const o of window.__portas(P)) {
        P.lab.h = o.id === 'caverna' ? 20 : 14; T.scene = null; T.shut(); T.place(T.my, ...o.door); T.my.dir = [0, -1]; P.key('A'); const s = T.scene; nomes.push(o.id);
        if (!s?.sala || T.menu || s.lug) { ruins.push([o.id, 'não entrou', T.menu?.title]); continue; }
        corre(.2); P.frame?.(.05); const falta = window.__anda(T); if (falta.length) ruins.push([o.id, falta]);
        if (s.mapa.hit(s.mapa.px, 142)) ruins.push([o.id, 'porta tapada']);
        s.me.x = s.mapa.px; s.me.y = 146; P.setPad([0, 1]); corre(.5); P.setPad(null); if (T.scene || T.my.x !== o.door[0] || T.my.y !== o.door[1]) ruins.push([o.id, 'não saiu']);
        corre(.3); if (T.scene) ruins.push([o.id, 'voltou sozinho']);
      }
      P.lab.h = 14; return {ruins, n: nomes.length};
    });
    assert.deepEqual(r, {ruins: [], n: 34}); return j;
  },
  async 'comprar um bicho e um móvel por dentro, salvar e recarregar'({abre}) {
    const j = await abre(), A = async () => { await j.pg.keyboard.press('a'); await j.pg.waitForTimeout(150); }, menu = () => j.jogo(({T}) => T.menu && [T.menu.title, ...T.menu.opts.map(o => o[0])]), sala = () => j.jogo(({T}) => T.scene?.sala || null);
    await j.cidade(); await j.pg.evaluate(POR); await j.jogo(({P, S}) => { S.pz.ps = Object.fromEntries(P.LAR.PASS.map(q => [q.id, 1])); S.pz.jb = 1; S.pts = 3000; /* o prêmio do passo "casa" pode ter caído antes desta linha */ });
    await j.jogo(({T}) => { T.place(T.my, 24, 42); }); await A(); assert.equal(await sala(), 'bichos'); assert.equal(await menu(), null, 'nenhum menu na porta');
    // Andando de verdade, com a seta: o bichinho sai do lugar.
    const x0 = await j.jogo(({T}) => T.scene.me.x); await j.pg.keyboard.down('ArrowRight'); await j.pg.waitForFunction(x => __mopalu.PZ.T.scene.me.x > x + 15, x0); await j.pg.keyboard.up('ArrowRight');
    assert.ok(await j.jogo(({T}) => window.__anda(T, 'Coelho'))); await j.foto('sala-bichos'); await A();
    assert.deepEqual(await menu(), ['Coelho', 'Levar para casa', 'Outra cor', 'Voltar']); await j.foto('sala-bichos-coelho');
    await j.jogo(({P, T}) => { T.menu.cur = 1; P.key('A'); T.menu.cur = 0; P.key('A'); });
    await j.pg.fill('#ty', 'PIPOCA'); await j.pg.keyboard.press('Enter'); await j.pg.waitForFunction(() => __mopalu.PZ.T.menu?.title === 'Bem-vindo!'); await A();
    assert.deepEqual(await j.jogo(({S}) => [S.pz.bichos.map(b => [b.k, b.c, b.n]), S.pts]), [[['coelho', 1, 'PIPOCA']], 2300]); assert.equal(await sala(), 'bichos', 'continua lá dentro');
    // A loja: cada prateleira, só o assunto dela.
    await j.jogo(({T}) => { T.scene = null; T.shut(); T.place(T.my, 6, 20); }); await j.pg.waitForTimeout(80); await A(); assert.equal(await sala(), 'loja');
    const abre1 = async v => { assert.ok(await j.jogo(({T}, v) => { T.shut(); return window.__anda(T, v); }, v), v); await A(); return menu(); };
    assert.equal((await abre1('Comidas')).length, 5, 'as três comidas de hoje'); assert.equal((await abre1('Itens')).length, 3); assert.equal((await abre1('Roupas'))[0], 'Roupas'); assert.equal((await abre1('Fundos da tela'))[0], 'Fundos da tela');
    assert.deepEqual((await abre1('Balcão')).slice(0, 5), ['Loja', 'Comidas e itens', 'Roupas', 'Móveis', 'Fundos da tela']);
    assert.equal((await abre1('Jardim e varanda'))[0], 'Jardim e varanda'); await j.foto('sala-loja-jardim');
    await j.jogo(({P, T}) => { T.menu.opts.find(o => o[0] === 'Cacto')[1](); T.menu.opts[0][1](); T.menu.opts.find(o => o[0] === 'Guardar')[1](); });
    assert.deepEqual(await j.jogo(({S, T}) => [S.pz.fur.cacto0, S.pts, T.menu]), [1, 2240, null]); assert.equal(await sala(), 'loja');
    await j.jogo(({T}) => { const s = T.scene; s.me.x = s.mapa.px; s.me.y = 140; }); await A(); assert.equal(await sala(), null, 'o A na porta sai');
    await j.pg.reload(); await j.pg.waitForFunction(() => window.__mopalu?.S.pz?.bichos?.length === 1); assert.deepEqual(await j.jogo(({S}) => [S.pz.bichos[0].n, S.pz.fur.cacto0, S.pts]), ['PIPOCA', 1, 2240]);
    return j;
  },
  async 'fechada de noite; o jogo e a luneta voltam para a sala; a casa, a soneca e a rua não'({abre}) {
    const j = await abre(); await j.cidade(); await j.pg.evaluate(POR);
    assert.deepEqual(await j.jogo(({P, T, S}) => {
      const r = {}, corre = s => { for (let i = 0; i < s * 20; i++) T.tick(.05); }, porta = id => { T.scene = null; T.shut(); P.SALAS.enter(); const o = window.__portas(P).find(o => o.id === id); T.place(T.my, ...o.door); T.my.dir = [0, -1]; P.key('A'); corre(.1); }, vai = v => { if (!window.__anda(T, v)) throw new Error(v); corre(.1); P.key('A'); }, on = () => T.scene?.sala || null;
      P.lab.h = 22; porta('loja'); r.fechada = [on(), T.menu?.lines[0]]; P.lab.h = 12; porta('caverna'); r.pedras = [on(), T.menu?.title]; P.lab.h = 14;
      porta('jogos'); vai('Corrida a dois'); r.jogo = T.scene.jogo; const x = P.SALAS && T.scene.pad; corre(4); P.key('B'); corre(.2); r.depois = [on(), !!T.menu]; T.shut(); corre(.2);
      vai('Corrida dos quatro'); r.corrida = [on(), typeof T.scene.key]; corre(.2); P.key('B'); corre(.2); r.corrida2 = on(); vai('Volta de bicicleta'); corre(.3); r.volta = [on(), T.my.bike, T.my.x]; P.MAIS.stop(); T.my.bike = false;
      porta('farol'); vai('Subir até o topo'); r.luneta = on(); P.key('B'); corre(.2); r.farol = on(); T.shut();
      porta('correio'); vai('Trabalhar'); T.menu.opts.find(o => o[0] === 'Ir trabalhar')[1](); r.turno = T.scene.emp; P.key('B'); corre(.2); r.correio = on(); T.shut();
      P.LAR.visit(); corre(.2); r.casa = !!T.scene.own; T.scene = null; corre(.2); r.naoVolta = on();
      porta('cine'); vai('Ver o filme'); r.filme = [!!T.scene.me.sit, S.pz.visit.cine > 0]; corre(.2); P.key('B'); r.levantou = !!T.scene.me.sit; P.key('C'); T.menu.opts.find(o => o[0] === 'Ir para a rua')[1](); corre(.3); r.rua = on();
      porta('hotel'); T.shut(); P.LAR.guia([24, 42]); corre(.2); r.guia = on(); T.my.path = []; return r;
    }), {fechada: [null, 'Fechada. Abre das 8 às 21 h.'], pedras: [null, 'Caverna'], jogo: 'sprint', depois: ['jogos', true], corrida: [null, 'function'], corrida2: 'jogos', volta: [null, true, 22], luneta: null, farol: 'farol', turno: 'carta', correio: 'correio', casa: true, naoVolta: null, filme: [true, true], levantou: false, rua: null, guia: null});
    return j;
  },
  async 'nada nasce na soleira, e a porta vem antes do que está no chão'({abre}) {
    const j = await abre(); await j.cidade();
    assert.deepEqual(await j.jogo(({P, T, S}) => {
      const sol = new Set(PracaMapa.O.filter(o => o.door).map(o => o.door.join())), r = {ruins: 0, n: 0}; for (let i = 0; i < 400; i++) { S.pz.dig.d = 0; P.MAIS.tick(0); r.n += S.pz.dig.l.length > 5; r.ruins += S.pz.dig.l.filter(q => sol.has(q[0] + ',' + q[1])).length; }
      T.place(T.my, 24, 42); S.pz.dig.l = [[24, 42, 0]]; P.key('A'); r.sala = T.scene?.sala; return r;
    }), {ruins: 0, n: 400, sala: 'bichos'}); return j;
  },
  async 'quem atende fala o idioma de quem joga'({abre}) {
    const j = await abre(); await j.cidade(); await j.pg.evaluate(POR);
    // Em quadros de verdade: o que a tela escreve, e não o que a tradução devolve.
    await j.pg.evaluate(() => { const pr = CanvasRenderingContext2D.prototype, ft = pr.fillText; window.__escrito = []; pr.fillText = function (s, ...a) { window.__escrito.push(String(s)); return ft.call(this, s, ...a); }; });
    for (const [l, fala] of [['pt', 'Entre, está quentinho!'], ['de', 'Komm rein, hier ist es warm!'], ['pl', 'Wejdź, tu jest ciepło!']]) {
      await j.jogo(({P, T}, l) => { MopaluLang.set(l); T.scene = null; T.shut(); P.SALAS.entra(window.__portas(P).find(o => o.id === 'cafe')); window.__escrito = []; }, l);
      await j.pg.waitForFunction(s => window.__escrito.join(' ').includes(s), fala, {timeout: 2500});
    }
    return j;
  },
  async 'o bebê não entra no parque nem pelo caminho guiado, e às 21 h a loja se despede'({abre}) {
    const j = await abre(); await j.cidade(); await j.pg.evaluate(POR);
    assert.deepEqual(await j.jogo(({D, P, T, S}) => {
      const r = {}, corre = s => { for (let i = 0; i < s * 20; i++) T.tick(.05); }, on = () => T.scene?.sala || null, p = S.P;
      S.P = D.born('bbM', {name: 'NENE', hu: 4, ha: 4}); T.place(T.my, 36, 27); T.my.dir = [0, -1]; P.key('A'); r.mao = on(); P.LAR.guia([36, 27]); corre(1); r.guia = [on(), T.my.x, T.my.y]; T.place(T.my, 6, 20); P.LAR.guia([6, 20]); corre(1); r.loja = on(); S.P = p;
      const s = T.scene; window.__anda(T, 'Roupas'); P.key('A'); r.menu = T.menu?.title; P.lab.h = 21.1; corre(.2); r.fechou = [on(), T.menu, T.my.x, T.my.y]; corre(1); r.fica = on(); P.lab.h = 14; return r;
    }), {mao: null, guia: [null, 36, 27], loja: 'loja', menu: 'Roupas', fechou: [null, null, 6, 20], fica: null}); return j;
  },
  async 'às 21 h a loja fecha só o que é dela: o convite do online continua na tela'({abre}) {
    const j = await abre(); await j.cidade(); await j.pg.evaluate(POR);
    assert.deepEqual(await j.jogo(({P, T}) => {
      const corre = s => { for (let i = 0; i < s * 20; i++) T.tick(.05); }, loja = () => { P.lab.h = 14; T.scene = null; T.shut(); T.place(T.my, 6, 20); T.my.dir = [0, -1]; P.key('A'); corre(.1); }, r = {};
      loja(); T.open('Convite', ['Vem?'], [['Agora não', T.shut]]); P.lab.h = 21.1; corre(.2); r.convite = [T.scene, T.menu?.title];
      loja(); window.__anda(T, 'Balcão'); P.key('A'); P.key('A'); r.dentro = T.menu?.title; P.lab.h = 21.1; corre(.2); r.loja = [T.scene, T.menu]; return r;
    }), {convite: [null, 'Convite'], dentro: 'Comidas e itens', loja: [null, null]}); return j;
  },
  async 'o nome de cada coisa cabe na tela nos 8 idiomas'({abre}) {
    const j = await abre(); await j.cidade(); await j.pg.evaluate(POR);
    assert.deepEqual(await j.jogo(({P, T}) => { const l = new Set(['Pode olhar à vontade!', 'Chegue perto das coisas e aperte A. A porta fica embaixo.']), c = document.createElement('canvas').getContext('2d'), r = []; for (const o of window.__portas(P)) { P.SALAS.entra(o); l.add(T.scene.nome); for (const p of T.scene.mapa.ac) l.add(p.v); } T.scene = null; P.SALAS.enter(); c.font = '600 32px "Jersey 15"'; for (const k of ['pt', 'en', 'es', 'fr', 'de', 'it', 'nl', 'pl']) { MopaluLang.set(k); for (const s of l) if (!s.includes('.') && c.measureText(MopaluTr(s)).width > 560) r.push([k, s]); } MopaluLang.set('pt'); return r; }), []);
    return j;
  },
};
const so = process.env.SO, s = await servirJogo(), nav = await navegador(); let ruins = 0;
for (const [nome, caso] of Object.entries(casos)) {
  if (so && !nome.includes(so)) continue;
  const t = Date.now(); let j;
  try { await caso({abre: async op => (j = await abrir(nav, s.url, op))}); assert.deepEqual(j.erros, [], 'erros na página'); console.log(`ok   ${nome} (${((Date.now() - t) / 1000).toFixed(1)} s)`); }
  catch (e) { ruins++; console.error(`RUIM ${nome}: ${e.message}`, j?.erros); await j?.foto('erro').catch(() => {}); }
  await j?.fechar();
}
await nav.close(); await s.parar(); process.exit(ruins ? 1 : 0);
