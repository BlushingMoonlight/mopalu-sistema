// O jogo no Chromium do Playwright, com o servidor de verdade: abre sem pedir nada de fora, fala os 8 idiomas, os seis jogos e os
// três da montanha vão até o fim, o ciclo de vida acontece na cidade e um jogo salvo antigo continua abrindo.
// Uso: node testes/jogo.mjs   (SO=<parte do nome> roda só esses casos; CAPTURAS e NAVEGADOR: testes/apoio.mjs)
import assert from 'node:assert/strict';
import {abrir, navegador} from './apoio.mjs';
import {servirJogo} from './arquivos.mjs';

const casos = {
  async 'abre limpo e guarda no aparelho'({abre}) {
    const j = await abre();
    assert.equal(await j.pg.title(), 'Mopalu, bichinho que conecta');
    await j.cidade();
    await j.jogo(({T}) => { for (let i = 0; i < 100; i++) T.tick(.05); });
    await j.foto('cidade');
    await j.pg.waitForFunction(() => ['Jersey 15', 'Figtree', 'Grandstander'].every(n => [...document.fonts].some(f => f.family.includes(n) && f.status === 'loaded')));
    await j.pg.reload();
    await j.pg.waitForFunction(() => window.__mopalu?.S.pts >= 3000);
    return j;
  },
  async 'quem joga não vê a bancada'({abre}) {
    const j = await abre({lab: false});
    assert.deepEqual(await j.pg.evaluate(() => [typeof window.__mopalu, document.querySelector('#bench').hidden, [...document.querySelectorAll('#cast button')].every(b => b.disabled)]), ['undefined', true, true]);
    return j;
  },
  async 'o aparelho 3D abre'({abre3D}) {
    const j = await abre3D();
    await j.pg.waitForFunction(() => window.__mopalu.D3 && document.querySelector('#stage canvas'), null, {timeout: 20000});
    await j.foto('aparelho-3d');
    return j;
  },
  async 'o menu do aparelho: idioma, som, pausa e fundo'({abre}) {
    const j = await abre(), q = (f, a) => j.pg.evaluate(f, a);
    await q(() => [...document.querySelectorAll('#cast button')].find(b => b.textContent === 'Astro').click());
    await j.jogo(({S}) => { S.pts = 800; });
    await j.pg.click('#mn'); await j.pg.click('#snd'); await j.pg.click('#pau');
    assert.deepEqual(await j.jogo(({S}) => [S.sound, S.paused]), [false, true]);
    await j.pg.click('#pau'); await j.pg.click('[data-p=idioma]'); await j.pg.click('#idiomas button:nth-child(2)');
    assert.equal(await q(() => document.documentElement.lang + document.querySelector('#ft').textContent), 'enLanguage');
    await q(() => MopaluLang.set('pt')); await j.pg.click('#fv'); await j.pg.click('[data-p=fundos]');
    const toca = n => j.pg.click(`#fundos button:nth-child(${n})`);
    await toca(2); assert.equal(await j.jogo(({S}) => S.pts), 800, 'o primeiro toque só pergunta');
    await toca(2); assert.deepEqual(await j.jogo(({S}) => [S.pts, S.pz.fu, S.pz.fus]), [500, 'menta', ['ceu', 'menta']]);
    await toca(12); await toca(12); assert.equal(await j.jogo(({S}) => S.pts), 500, 'sem pontos não compra');
    await toca(1); await j.pg.waitForTimeout(100); assert.equal(await j.jogo(({S}) => S.pz.fu), 'ceu');
    await j.foto('fundos'); await j.pg.click('#fx'); assert.equal(await q(() => document.querySelector('#folha').open), false);
    return j;
  },
  async 'a hora de dormir à escolha'({abre}) {
    const j = await abre(); await j.cidade();
    // Cada fase, nas três horas: quando dorme e quando acorda, minuto a minuto por dois dias, sem ninguém cuidar da luz.
    const horas = await j.jogo(({D}) => { const r = {}, base = JSON.stringify(D.S), h = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
      for (const [f, n] of [['k1', 'crianca'], ['oF', 'idosa'], ...['serio', 'normal', 'travesso', 'fragil', 'teimoso'].map(g => [Object.values(D.C).find(c => c.st === 'adult' && c.grp === g).id, g])]) for (const q of [0, 1, 2]) {
        const o = JSON.parse(base); Object.assign(o, {dorme: q, mm: 0, t: Date.UTC(2026, 11, 22, 14), at: Date.now(), fam: null}); Object.assign(o.P, {f, m: -9999, sleep: false, light: true, early: 0, sick: 0, ph: 0, me: 0, call: {}}); D.adopt(o); D.bulk(true); const v = [];
        for (let i = 0, a = false; i < 2880; i++) { const S = D.S; S.t += 60000; Object.assign(S.P, {hu: 4, ha: 4, pre: 0, poop: 0, sick: 0, trT: 999, fT: 99, gT: 99, ills: 0}); S.mm = 0; D.minute(); if (S.P.sleep !== a) { a = S.P.sleep; v.push(h(new Date(S.t).getUTCHours() * 60 + new Date(S.t).getUTCMinutes())); } }
        if (v[0] !== v[2] || v[1] !== v[3]) throw Error(n + q + v); (r[n] ??= []).push(v[0] + '-' + v[1] + (D.S.P.me ? ' descuido' : '')); }
      D.bulk(false); D.adopt(JSON.parse(base)); return r; });
    assert.deepEqual(horas, {crianca: ['20:00-08:00 descuido', '23:00-10:00', '01:00-12:00'], idosa: ['20:00-07:00 descuido', '23:00-10:00', '01:00-12:00'], serio: ['21:00-08:00 descuido', '23:00-10:00', '01:00-12:00'],
      normal: ['22:00-09:00', '23:00-10:00', '01:00-12:00'], travesso: ['22:00-08:00', '23:00-09:00', '01:00-11:00'], fragil: ['21:00-09:00 descuido', '23:00-10:00', '01:00-12:00'], teimoso: ['22:15-10:00', '23:00-10:00', '01:00-12:00']});
    // A noite sem resposta, das 22h às 8h, em que o celular não avisa: nenhum descuido, em nenhuma fase nem hora. De dia, o chamado sem resposta conta.
    const noites = await j.jogo(({D}) => { const base = JSON.stringify(D.S), r = {}; for (const f of ['k1', 'oF', ...['serio', 'normal', 'travesso', 'fragil', 'teimoso'].map(g => Object.values(D.C).find(c => c.st === 'adult' && c.grp === g).id)]) for (const q of [0, 1, 2]) {
      const o = JSON.parse(base); Object.assign(o, {dorme: q, mm: 0, t: Date.UTC(2026, 11, 22, 21, 59), at: Date.now(), fam: null}); Object.assign(o.P, {f, m: -9999, sleep: q === 0, light: false, early: 0, sick: 0, ph: 0, me: 0, hu: 1, ha: 1, pre: 0, poop: 0, trT: 30, call: {}}); D.adopt(o); D.bulk(true); let n = 0;
      for (let i = 0; i < 601; i++) { D.S.t += 60000; D.S.mm = 0; D.minute(); n += Object.keys(D.S.P.call).length; } const p = D.S.P; if (p.ph + p.me) throw Error(f + q + ': ' + p.ph + ' ' + p.me); if (q === 2 && !n) throw Error('não chamou');
      if (f === 'oF' && q === 1) { Object.assign(p, {sleep: false, sick: 0, call: {hu: 0}}); D.S.t = Date.UTC(2026, 11, 23, 15); for (let i = 0; i < 16; i++) { D.S.t += 60000; D.minute(); } r.dia = D.S.P.ph; } }
      D.bulk(false); D.adopt(JSON.parse(base)); return r; });
    assert.ok(noites.dia >= 1);
    // Quem já jogava: tudo fica, quem dormia continua dormindo até a manhã, e a novidade aparece uma vez só.
    const velho = await j.jogo(({D, S}) => { D.clearQ(); const o = JSON.parse(JSON.stringify(S)); delete o.dorme; o.t = Date.UTC(2026, 11, 22, 21); o.at = Date.now(); o.fam = null; Object.assign(o.P, {f: 'k1', m: -999, sleep: true, light: false, call: {}, early: 0});
      D.adopt(o); const r = [D.S.dorme, D.S.dormeN], a = JSON.parse(JSON.stringify(D.S)); for (const k of ['dorme', 'dormeN', 'at', 't', 'ms']) { delete a[k]; delete o[k]; } delete a.P.early; delete o.P.early; r.push(JSON.stringify(a) === JSON.stringify(o));
      for (let i = 0; i < 12 * 60; i++) { D.S.t += 60000; D.minute(); } r.push(D.S.P.sleep); for (let i = 0; i < 61; i++) { D.S.t += 60000; D.minute(); } r.push(D.S.P.sleep); return r; });
    assert.deepEqual(velho, [1, 1, true, true, false]);
    await j.pg.waitForFunction(() => document.querySelector('main').textContent.includes('agora ele dorme às 23:00') || document.querySelector('main').textContent.includes('agora ela dorme às 23:00'));
    assert.equal(await j.jogo(({S}) => S.dormeN), undefined);
    // A folha: escolher uma hora em que ele estaria acordado levanta na hora; a dica diz até quando ele dorme.
    await j.jogo(({D, S}) => { D.clearQ(); S.dorme = 0; S.t = Date.UTC(2026, 11, 22, 21); S.P.sleep = true; S.P.light = false; S.P.early = 0; });
    await j.pg.click('#mn'); await j.pg.click('#dormir'); await j.foto('hora-de-dormir');
    assert.deepEqual(await j.pg.evaluate(() => [...document.querySelectorAll('#camas .linha')].map(b => b.textContent)), ['Cedo20:00 – 08:00', 'Normal23:00 – 10:00', 'Tarde01:00 – 12:00']);
    await j.pg.click('#camas button:nth-child(3)'); assert.deepEqual(await j.jogo(({S}) => [S.dorme, S.P.sleep, S.P.light]), [2, false, true]);
    await j.pg.click('#fx');
    // Dormindo em casa, a dica não manda andar.
    await j.jogo(({S}) => { S.P.f = 's1'; S.P.sleep = false; }); await j.cidade();
    assert.match(await j.jogo(({P, T, S}) => { S.dorme = 1; P.LAR.visit(); S.P.sleep = true; for (let i = 0; i < 3; i++) T.tick(.05); const d = T.scene.tip; S.P.sleep = false; T.tick(.05); return d; }), /^Dormindo até as \d\d:00\. A hora de dormir muda no Menu\.$/);
    return j;
  },
  async 'o bichinho é ele ou ela, nos 8 idiomas, sem nada cortado'({abre}) {
    const j = await abre(); await j.cidade();
    // Na tela: a mesma frase muda com o sexo, também a da página, e a de outra pessoa segue o bichinho dela.
    const diz = (l, g) => j.pg.evaluate(async ([l, g]) => { MopaluLang.set(l); __mopalu.S.P.g = g; await new Promise(ok => setTimeout(ok, 150)); return [MopaluTr('Tudo bem com ele.'), MopaluTr('Desceu do cavalo.'), MopaluTr(MopaluDe(g === 'F' ? 'M' : 'F', 'Onde ele está?')), MopaluTr('Obrigado!')]; }, [l, g]);
    assert.deepEqual([await diz('pt', 'M'), await diz('pt', 'F')], [['Tudo bem com ele.', 'Desceu do cavalo.', 'Onde ela está?', 'Obrigado!'], ['Tudo bem com ela.', 'Desceu do cavalo.', 'Onde ele está?', 'Obrigado!']]);
    assert.deepEqual([await diz('en', 'M'), await diz('en', 'F')], [["He's doing fine.", 'He got off the horse.', 'Where is she?', 'Thank you!'], ["She's doing fine.", 'She got off the horse.', 'Where is he?', 'Thank you!']]);
    assert.deepEqual([(await diz('de', 'F'))[0], (await diz('pl', 'F'))[1], (await diz('fr', 'F'))[1], (await diz('it', 'F'))[1]], ['Es geht ihr gut.', 'Zsiadła z konia.', 'Elle est descendue de cheval.', 'È scesa da cavallo.']);
    const pagina = g => j.pg.evaluate(async g => { MopaluLang.set('pt'); __mopalu.S.P.g = g; await new Promise(ok => setTimeout(ok, 150)); return document.querySelector('main').textContent.includes('Abre a ficha dela'); }, g); assert.deepEqual([await pagina('F'), await pagina('M'), await pagina('F')], [true, false, true]);
    // O diário guarda o sexo de quem viveu aquilo: a geração seguinte não muda o passado.
    assert.deepEqual(await j.jogo(({S}) => { S.pz.di = ['22/12 14h ' + MopaluDe('F', 'virou adulto'), '22/12 15h virou adulto']; S.P.g = 'M'; const r = S.pz.di.map(MopaluTr); S.P.g = 'F'; return [...r, MopaluTr(S.pz.di[1])]; }), ['22/12 14h virou adulta', '22/12 15h virou adulto', '22/12 15h virou adulta']);
    // A largura: com a letra da faixa de aviso (a F(30) do praca.js), a frase dela cabe onde a dele cabe (30 px, e até 22 px antes de quebrar em duas linhas).
    await j.pg.evaluate(() => document.fonts.load('400 35px "Jersey 15"')); const largas = await j.jogo(() => { const c = document.createElement('canvas').getContext('2d'), r = []; c.font = '400 35px "Jersey 15"'; for (const l in MopaluEla) for (const i in MopaluEla[l]) { const m = c.measureText(l === 'pt' ? MopaluKeys[i] : MopaluDict[l][i]).width, f = c.measureText(MopaluEla[l][i]).width; if (m <= 780 && f > 780) r.push([l, MopaluEla[l][i]]); } return r; }); assert.deepEqual(largas, []);
    for (const g of ['F', 'M']) for (const w of [360, 412]) for (const l of ['pt', 'en', 'es', 'fr', 'de', 'it', 'nl', 'pl']) {
      await j.pg.setViewportSize({width: w, height: w === 360 ? 740 : 870}); await j.jogo(({S}, g) => { S.P.g = g; }, g); await j.pg.evaluate(l => MopaluLang.set(l), l);
      for (const [n, f] of [['ficha', ({P}) => P.PAINEL.ficha()], ['cuidar', ({P}) => P.CUI.menu()], ['sobre', ({P, T}) => { T.shut(); T.toast?.('Ele não aguenta muito mais. Um teto, rápido!', 9000); }]]) { await j.jogo(({T}) => T.shut()); await j.jogo(f); await j.pg.waitForTimeout(90); await j.foto(`sexo-${n}-${l}-${g}-${w}`); }
      assert.equal(await j.pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, l + w);
    }
    await j.pg.evaluate(() => MopaluLang.set('pt')); await j.jogo(({T}) => T.shut()); return j;
  },
  async 'as ondas e o botão Cidade fazem a mesma coisa, dormindo, no escuro, bebê e em pausa'({abre}) {
    const j = await abre(); await j.cidade(); await j.jogo(({P}) => P.leave()); await j.jogo(({D}) => { D.go('main'); });
    const vai = (quem, como) => j.pg.evaluate(async ([quem, como]) => { const D = __mopalu, S = D.S, p = S.P; D.clearQ(); Object.assign(p, {sleep: false, light: true, f: 's1'}); S.paused = false; S.pz.lar = {t: 'ap', n: 2, i: 3};
      if (como === 'dorme') p.sleep = true; if (como === 'escuro') p.light = false; if (como === 'bebe') p.f = 'bbM'; if (como === 'sem casa') { S.pz.lar = null; p.sleep = true; }
      await new Promise(ok => setTimeout(ok, 60)); quem === 'ondas' ? D.openIcon(5) : document.querySelector('#out').click(); await new Promise(ok => setTimeout(ok, 120)); const r = D.ui.mode + '|' + (D.ui.mode === 'praca' ? '' : document.querySelector('#hint').textContent); if (D.ui.mode === 'praca') D.go('main'); return r; }, [quem, como]);
    for (const [como, onde] of [['bem', 'praca'], ['dorme', 'praca'], ['escuro', 'praca'], ['bebe', 'praca'], ['sem casa', 'main']]) { const a = await vai('ondas', como), b = await vai('botao', como); assert.equal(a, b, como); assert.equal(a.split('|')[0], onde, como); }
    return j;
  },
  async 'Select, Start e a ficha dele'({abre}) {
    const j = await abre(); await j.cidade();
    await j.pg.click('#bsel'); assert.equal(await j.jogo(({T}) => T.menu?.title), 'Cuidar dele'); await j.pg.click('#bsel'); assert.equal(await j.jogo(({T}) => T.menu), null);
    await j.jogo(({P}) => P.PAINEL.ficha());
    for (let i = 0; i < 4; i++) { await j.jogo(({P}) => P.nav([1, 0])); await j.pg.waitForTimeout(60); }
    await j.foto('ficha'); await j.pg.click('#bsel'); assert.equal(await j.jogo(({T}) => T.menu), null);
    await j.pg.click('#bbag'); assert.ok(await j.jogo(({T}) => T.menu.title === 'Menu' && T.menu.opts.every(o => o[4])), 'todo item do Menu tem desenho');
    // as setas passam por todos os quadros, para qualquer lado, sem sair da lista
    assert.deepEqual(await j.jogo(({P, T}) => { const v = new Set(), n = T.menu.opts.length; for (const d of [[1, 0], [0, 1], [0, -1], [-1, 0]]) for (let i = 0; i < 30; i++) { P.nav(d); v.add(T.menu.cur); } return [v.size === n, Math.max(...v) < n]; }), [true, true]);
    await j.pg.click('#bbag'); await j.pg.click('#bsay'); assert.equal(await j.jogo(({T}) => T.menu.opts[0][0]), 'Escrever');
    await j.jogo(({P}) => P.key('A')); assert.ok(await j.pg.locator('#ty').isVisible());
    await j.pg.click('#tyx'); assert.equal(await j.jogo(({P, T}) => { T.shut(); T.scene = {walking: true, draw() {}, key() {}}; P.select(); const m = T.menu; T.scene = null; return m; }), null, 'no meio de um jogo o Select não abre');
    return j;
  },
  async 'som, cuidados à mão, teletransporte e a lista de amigos'({abre}) {
    const j = await abre(); await j.cidade();
    // Cada lugar com as suas camadas, a música de cada um e o volume zero calando.
    const v = await j.jogo(({P, T, S}) => {
      const som = P.SOM, r = {ruins: []}, corre = n => { for (let i = 0; i < n; i++) T.tick(.05); };
      for (const k of new Set([...Object.keys(som.TE), ...Object.keys(som.LU).filter(l => l !== 'jogo').flatMap(l => [som.musica(l), som.musica(l, true)])])) { const c = som.compoe(k); if (!(c.len > 20 && c.len < 90 && c.n.every(q => q[0] > 40 && q[0] < 2200))) r.ruins.push(k); }
      T.place(T.my, 20, 58); r.praia = som.lugar(); corre(12); r.onda = som.estado.camadas.includes('onda');
      T.place(T.my, 24, 90); r.neve = som.lugar(); som.agora(); corre(12); r.tema = som.estado.tema;
      // Escurecer não corta a que está tocando; a próxima vem na versão da noite, com metade da melodia e mais lenta.
      P.lab.h = 23; corre(12); r.segue = som.estado.tema; som.para(); T.tick(.05); som.agora(); corre(12); r.noite = som.estado.tema; P.lab.h = 14;
      const [dia, noi] = ['neve', 'neve*'].map(k => som.compoe(k)); r.lenta = noi.len / dia.len > 1.3 && noi.n.length < dia.n.length; r.iguais = ['praca', 'rua', 'lago', 'estrela'].every(l => som.musica(l, true) === 'noite'); r.temas = new Set(['costa', 'coco', 'pirata', 'vento', 'flor', 'canion', 'vulcao', 'porto'].map(l => som.musica(l))).size;
      S.pz.vo = [0, 0, 0]; r.zero = [som.nivel('mus'), som.nivel('nat'), som.nivel('efe')]; S.pz.vo = [3, 3, 3]; som.para(); r.fim = som.estado; T.place(T.my, 22, 24); return r;
    });
    assert.deepEqual(v, {ruins: [], praia: 'praia', onda: true, neve: 'neve', tema: 'neve', segue: 'neve', noite: 'neve*', lenta: true, iguais: true, temas: 8, zero: [0, 0, 0], fim: {tema: null, camadas: []}});
    // Com fome e nada por perto, o A já oferece a comida.
    assert.deepEqual(await j.jogo(({P, T, S}) => { T.place(T.my, 22, 30); T.pets.length = 0; S.pz.dig.l = []; S.P.hu = 0; S.P.call.hu = 0; /* um bichinho que passe voando por ali leva o primeiro A */for (let i = 0; i < 5 && !T.menu; i++) P.key('A'); const m = T.menu; T.shut(); S.P.hu = 4; delete S.P.call.hu; return [m?.title, m?.opts[m.cur][0]]; }), ['Cuidar dele', 'Comer']);
    // O teletransporte leva para casa e não deixa ele preso se a pessoa sair no meio.
    assert.equal(await j.jogo(({P, T}) => { P.LAR.quantico(); for (let i = 0; i < 40; i++) T.tick(.05); const o = !!T.scene?.own; T.scene = null; P.LAR.quantico(); T.tick(.05); P.LAR.enter(); T.tick(1); return o && !T.scene && !P.LAR.indo(); }), true);
    // Cresceu e foi dormir de uma vez: a cena de crescer espera o teletransporte e não some.
    assert.equal(await j.jogo(({D, P, T, S}) => { T.scene = null; const f0 = S.P.f; P.LAR.quantico(); P.vida('evo', f0); for (let i = 0; i < 24; i++) T.tick(.05); const c = T.scene; return !!c && !c.own; }), true);
    await j.jogo(({T}) => { T.scene = null; T.shut(); T.place(T.my, 22, 24); });
    // As falas não se repetem até acabar, respeitam a amizade e a hora, e as histórias vão na ordem.
    const f = await j.jogo(({P, T, S}) => {
      const r = P.AMI.POR.momo, z = S.pz, ruins = []; z.fr.momo = {p: 5, n: 1}; const F = window.MopaluFalas;
      for (const id in P.AMI.POR) { const n = F[id] && Object.values(F[id]).flat().length; if (n !== (window.Historias.NOVOS.some(q => q.id === id) ? 19 : 40)) ruins.push(id + n); }
      if (new Set(Object.values(P.AMI.POR).map(q => q.n)).size !== Object.keys(P.AMI.POR).length || Object.keys(P.AMI.POR).length !== 45) ruins.push('nome repetido');
      const vistas = Array.from({length: 14}, () => P.AMI.escolhe(r)); if (new Set(vistas).size !== 14) ruins.push('repetiu');
      if (vistas.some(s => F.momo.amigo.includes(s) || F.momo.melhor.includes(s) || F.momo.noite.includes(s))) ruins.push('fora de hora');
      z.fr.momo.p = 90; const m = []; for (let i = 0; i < 300; i++) { const s = P.AMI.escolhe(r); if (F.momo.melhor.includes(s) && !m.includes(s)) m.push(s); }
      if (m.join() !== F.momo.melhor.join()) ruins.push('ordem'); return ruins;
    });
    assert.deepEqual(f, []);
    // A lista: moradores e jogadores, e o aparelho com os mesmos moradores.
    await j.jogo(({P, T, S}) => { T.shut(); for (const k of ['nico', 'olaf', 'alma', 'bia', 'leo', 'tess', 'yuna', 'kai', 'zuzu']) S.pz.fr[k] = {p: 30, n: 2}; S.friends = {abc1: {fr: 40, n: 'PALU', f: 'n1', g: 'M'}}; P.AMI.lista(); });
    await j.jogo(({P}) => { for (let i = 0; i < 9; i++) P.nav([0, 1]); }); await j.foto('amigos');
    assert.deepEqual(await j.jogo(({P, T}) => { P.key('A'); const a = T.menu.title; P.AMI.lista(); P.nav([1, 0]); P.key('A'); const b = T.menu.title; T.shut(); return [!!P.AMI.POR && a.length > 1, b, P.AMI.doBolso().length]; }), [true, 'PALU', 10]);
    return j;
  },
  async 'casa: bichos, horta na parede, país, porta, passaporte e festas'({abre}) {
    const j = await abre(); await j.cidade();
    const v = await j.jogo(({P, T, S}) => {
      const B = P.BIC, D = P.DAT, z = S.pz, r = {}, dia = () => Math.floor(S.t / 864e5), corre = s => { for (let i = 0; i < s * 20; i++) T.tick(.05); };
      T.shut(); z.lar ??= {}; S.pts = 5000;
      z.bichos = Object.keys(B.KI).map((k, i) => ({id: i + 1, k, c: 0, n: 'B' + i, fo: dia(), ca: dia(), ac: 0, ga: dia()}));
      r.feliz = z.bichos.every(B.feliz); S.t += 10 * 864e5; r.fora = z.bichos.every(B.fora3) && z.bichos.length === 6;
      const m = S.pts; B.lista(T.shut); T.menu.cur = 6; P.key('A'); r.cuidou = [z.bichos.every(B.feliz), m - S.pts >= 60]; T.shut();
      // O cachorro acha no máximo três coisas por dia; o cavalo só anda ao ar livre no leste.
      z.sai = 2; for (let i = 0; i < 900; i++) { T.my.px += i % 2 ? 1 : -1; B.tick(.05); } r.cao = z.far.n;
      T.scene = null; T.place(T.my, 21, 26); B.monta(z.bichos[5]); r.cavNao = !T.my.cav; T.place(T.my, 70, 36); B.monta(z.bichos[5]); r.cav = !!T.my.cav; B.desce(); r.desceu = !T.my.cav; T.shut();
      // País, porta e passaporte.
      z.pais = 'fi'; z.dec = {b: 1, c: 2, g: 3, a: [4, 5]}; r.cod = D.cod(); D.carimba('br'); D.carimba('br'); D.carimba('xx'); r.pas = Object.keys(z.car0 ?? {}).length || (z.car0 ?? []).length;
      D.passaporte(T.shut); corre(.2); T.shut(); D.calendario(T.shut); T.shut();
      // Cada festa: os seis achados na rua, uma vez por dia.
      r.festas = D.FE.map(f => { for (let d = dia(); d < dia() + 400; d++) { D.lab = d; if (D.festa()?.id === f.id) break; } T.scene = null; const n = D.seis().length; for (const q of D.seis()) { T.place(T.my, q[0], q[1]); D.tick(.05); corre(.1); T.shut(); } return D.festa()?.id === f.id && n === 6 && z.fes.a?.length === 6; });
      D.lab = null; return r;
    });
    assert.deepEqual(v, {feliz: true, fora: true, cuidou: [true, true], cao: 3, cavNao: true, cav: true, desceu: true, cod: '12345', pas: 1, festas: [true, true, true, true, true]});
    return j;
  },
  async 'as doze festas do mês: dá para chegar, fazer e guardar a lembrança, e o relógio não paga duas vezes'({abre}) {
    const j = await abre(); await j.cidade();
    const v = await j.jogo(({P, T, S}) => {
      const F = P.FES, M = window.PracaMapa, z = S.pz, ruins = [], LADO = [[0, 1], [0, -1], [1, 0], [-1, 0]], dia = (y, m, d) => Date.UTC(y, m, d) / 864e5, anda = () => { T.tick(.05); T.tick(.05); };
      const vai = (x, y) => T.my.x === x && T.my.y === y || T.route(T.my.x, T.my.y, x, y).length > 0, sai = () => { T.shut(); T.scene = null; P.TEMPO.cancela(); };
      // Fora da janela não há festa; de 1 a 5, sempre uma, a do mês.
      for (let m = 0; m < 12; m++) for (const [d, tem] of [[1, 1], [5, 1], [6, 0], [28, 0]]) if (!!F.festa(dia(2027, m, d)) !== !!tem || tem && F.festa(dia(2027, m, d)).id !== F.FM[m].id) ruins.push(`janela ${m + 1}/${d}`);
      const faz = f => { for (let i = 0; i < 5; i++) { const [x, y] = f.p[i]; sai();
        if (!f.v) { if (!vai(x, y)) ruins.push(`${f.id} ${i}: não chega`); T.place(T.my, x, y); anda(); continue; }
        const lado = LADO.map(([a, b]) => [a, b, x + a, y + b]).filter(q => M.free(q[2], q[3]) && vai(q[2], q[3])); if (!lado.length) { ruins.push(`${f.id} ${i}: não chega`); continue; }
        // Uma concha no mesmo lugar pega o primeiro A; o seguinte é da festa.
        T.place(T.my, lado[0][2], lado[0][3]); T.my.dir = [-lado[0][0], -lado[0][1]]; for (let n = 0; n < 8 && !z.fm.a.includes(i); n++) { P.key('A'); if (!z.fm.a.includes(i)) sai(); T.pets.length = 0; } } };
      for (let m = 0; m < 12; m++) {
        const f = F.FM[m]; F.lab = dia(2027, m, 2); sai(); T.place(T.my, ...F.chega(f)); F.enter(); anda();
        if (!T.pets.some(p => p.r?.id === f.r && p.x === f.h[0] && p.y === f.h[1])) ruins.push(`${f.id}: ninguém recebe ${JSON.stringify([T.my.x, T.my.y, T.pets.filter(p => p.r?.id === f.r).map(p => [p.x, p.y, p.path.length, !!p.mv])])}`);
        if (!window.PracaMapa.free(...f.h) || M.free(...f.b)) ruins.push(`${f.id}: a barraca`);
        faz(f); if (z.fm.a.length !== 5 || z.fm.g[f.id] !== 2027 || z.fur[f.mv] !== 1) ruins.push(`${f.id}: não acabou ${JSON.stringify(z.fm)}`);
        if (!T.menu?.lines.some(s => s.startsWith('Lembrança'))) ruins.push(`${f.id}: sem lembrança`);
        F.lab = dia(2027, m, 6); sai(); anda(); if (!M.free(...f.b) || F.act) ruins.push(`${f.id}: ficou montada`);
      }
      // No ano seguinte, moedas no lugar da segunda lembrança; voltar o relógio e refazer não paga nem dá outra.
      const f = F.FM[2], paga = y => { F.lab = dia(y, 2, 3); sai(); F.enter(); anda(); const a = S.pts; faz(f); const r = [z.fur[f.mv], !!T.menu?.lines.includes('+60 moedas')]; F.lab = dia(y, 3, 9); sai(); anda(); return r; };
      const r = {ano: paga(2028), volta: paga(2027), refaz: paga(2028)};
      // O calendário tem as doze, e nada do dia nasce no lugar de uma festa.
      F.lab = dia(2027, 0, 20); r.ano12 = F.ano(dia(2027, 0, 20)).length; r.livre = P.NOV.tres().every(q => !F.ocupa(...q)); F.lab = null; sai();
      return {ruins, ...r};
    });
    assert.deepEqual(v, {ruins: [], ano: [1, true], volta: [1, false], refaz: [1, false], ano12: 12, livre: true});
    // O que a festa escreve cabe na janela, nos 8 idiomas.
    for (const l of ['pt', 'en', 'es', 'fr', 'de', 'it', 'nl', 'pl']) for (const m of [0, 7, 9]) {
      await j.pg.evaluate(l => MopaluLang.set(l), l); await j.jogo(({P, T}, m) => { P.FES.lab = Date.UTC(2027, m, 2) / 864e5; T.shut(); T.tick(.05); P.FES.info(); }, m); await j.pg.waitForTimeout(90);
      assert.ok(await j.jogo(({T}) => T.menu.box >= 8 && T.menu.fim <= 704), `${l} ${m}`); await j.foto(`festa-${m + 1}-${l}`);
    }
    await j.pg.evaluate(() => MopaluLang.set('pt')); await j.jogo(({P, T}) => { P.FES.lab = null; T.shut(); });
    return j;
  },
  async 'as festas do mês e o botão A: quem está na frente vem primeiro, o "Ir até lá" termina no morador, e nada tampa a mesa do sábado'({abre}) {
    const j = await abre(); await j.cidade();
    const v = await j.jogo(({P, T, S}) => {
      const F = P.FES, M = window.PracaMapa, ruins = [], my = T.my, LADO = [[0, 1], [0, -1], [1, 0], [-1, 0]], perto0 = P.REDE.perto, poe = (x, y, d) => { T.shut(); T.scene = null; P.TEMPO.cancela(); T.place(my, x, y); my.dir = d; };
      const so = f => { T.pets.splice(0, 99, ...T.pets.filter(p => p.r?.id === f.r)); };
      for (let m = 0; m < 12; m++) {
        const f = F.FM[m], c = F.chega(f), nome = T.RES.find(r => r.id === f.r).n; F.lab = Date.UTC(2027, m, 2) / 864e5; F.enter();
        // Nada da festa atrás de um telhado, nem a barraca em cima ou logo na frente da mesa do evento, em [25,27], de três quadros.
        for (const p of [f.b, [f.b[0] + 1, f.b[1]], f.h, c, ...f.p]) if (F.telhado(...p)) ruins.push(`${f.id}: ${p} atrás do telhado`);
        for (const p of [f.h, c, ...f.p, f.b, [f.b[0] + 1, f.b[1]]]) if (p[1] === 27 && p[0] >= 24 && p[0] <= 28) ruins.push(`${f.id}: ${p} na mesa`);
        if (f.b[0] <= 27 && f.b[0] + 1 >= 25 && f.b[1] > 27 && f.b[1] <= 29) ruins.push(`${f.id}: a barraca tampa a mesa`);
        // O caminho de verdade, do menu até o morador, chegando de dois lados: o A fala com ele.
        for (const d of [[3, 0], [-3, 0], [0, -3]]) { const s = [c[0] + d[0], c[1] + d[1]]; if (!M.free(...s) || !T.route(...s, ...c).length) continue; poe(...s, [0, 1]); for (let i = 0; i < 3; i++) T.tick(.05); so(f); F.info(); T.menu.opts[0][1](); for (let i = 0; i < 160; i++) { T.tick(.05); so(f); }
          T.shut(); if (my.x !== c[0] || my.y !== c[1]) { ruins.push(`${f.id}: não chegou de ${d}`); continue; } const q = F.reach(); if (q?.[0] !== nome) ruins.push(`${f.id}: de ${d}, o A é ${q?.[0]}`); }
        if (!f.v) { F.lab = null; T.tick(.05); continue; }
        // Feita, a coisa só responde de frente. Por fazer, também do lado, menos com um amigo ali.
        const z = S.pz, i = f.p.findIndex(p => LADO.some(([a, b]) => M.free(p[0] + a, p[1] + b) && !LADO.some(([k, l]) => f.h[0] === p[0] + a + k && f.h[1] === p[1] + b + l))), [a, b] = LADO.find(([a, b]) => M.free(f.p[i][0] + a, f.p[i][1] + b)), x = f.p[i][0] + a, y = f.p[i][1] + b;
        const r = []; for (const [feita, frente, amigo] of [[0, 1, 1], [0, 0, 0], [0, 0, 1], [1, 1, 1], [1, 0, 0]]) { z.fm.a = feita ? [0, 1, 2, 3, 4] : []; P.REDE.perto = () => amigo ? ['ANA', () => {}] : null; const livre = LADO.find(([k, l]) => (k !== -a || l !== -b) && M.free(x + k, y + l)) || [a, b]; poe(x, y, frente ? [-a, -b] : livre); r.push(F.reach()?.[0] === f.v ? 1 : 0); }
        P.REDE.perto = perto0; if (r.join('') !== '11010') ruins.push(`${f.id}: ${r}`); z.fm.a = []; F.lab = null; T.shut(); T.tick(.05);
      }
      return ruins;
    });
    assert.deepEqual(v, []); return j;
  },
  async 'o paredão da montanha barra, a escada passa, e ninguém fica preso nele'({abre}) {
    const j = await abre(); await j.cidade();
    const v = await j.jogo(({P, T}) => {
      const M = window.PracaMapa, N = M.N, MT = M.MT, r = {livres: 0, sem: [], preso: []}, visto = new Set([(MT + 59) * N + 21]), fila = [[21, MT + 59]];
      while (fila.length) { const [x, y] = fila.pop(); for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const k = (y + b) * N + x + a; if (x + a < 44 && y + b >= MT && M.free(x + a, y + b) && !visto.has(k)) { visto.add(k); fila.push([x + a, y + b]); } } }
      // Tudo o que era alcançável fora do paredão na 1.4.0, quadro a quadro, continua.
      r.alcance = visto.size;
      for (let y = MT; y < MT + 64; y++) for (let x = 0; x < 44; x++) { const k = y * N + x; if (M.at(x, y) === 14) { if (M.free(x, y)) r.livres++; } else if (M.free(x, y) && !visto.has(k)) r.sem.push([x, y - MT]); }
      // Se alguma coisa o puser em cima da pedra, ele sai andando; e o amigo da 1.4.0 que anda por cima dela aparece ao lado, num quadro livre, e segue.
      T.shut(); for (const [x, y] of [[5, MT + 10], [30, MT + 25], [30, MT + 26], [3, MT + 41]]) { T.place(T.my, x, y); const p = T.route(x, y, 26, MT + 24); if (String(p.at(-1)) !== String([26, MT + 24])) r.preso.push([x, y - MT]); }
      const A = P.REDE._.R; A.entra(['ANT', {f: T.my.f, n: 'ANA', g: 'F', w: {}, st: 'adult'}, 30, MT + 27, 0]); const e = () => P.REDE._.gente.get('ANT');
      for (const y of [26, 25, 24, 23]) { A.anda([['ANT', 30, MT + y, 0]]); for (let i = 0; i < 60; i++) T.tick(.05); }
      r.amigo = e() && [e().x, e().y - MT]; return r;
    });
    assert.deepEqual(v, {livres: 0, sem: [], preso: [], alcance: 2009, amigo: [30, 23]}); return j;
  },
  async 'a economia: tarefas, nível, insígnias, empregos, conta e pó'({abre}) {
    const j = await abre(); await j.cidade();
    const v = await j.jogo(({P, T, S}) => {
      const e = P.ECO, z = S.pz, r = {}, corre = (s) => { for (let i = 0; i < s * 20; i++) T.tick(.05); };
      T.shut(); corre(2); r.tres = z.eco.t.length; for (const t of z.eco.t) t.q = -99; const m = S.pts; corre(4); r.fechou = z.eco.fe; r.ganhou = S.pts - m >= 180; const m2 = S.pts; corre(3); r.umaVez = S.pts === m2;
      // O dia seguinte traz outras três, e faltar não tira nada.
      S.t += 5 * 864e5; const x = z.eco.xp; corre(2); r.outro = [z.eco.t.length, z.eco.fe, z.eco.xp >= x, z.eco.dias];
      r.nivel = [e.nivel(0), e.nivel(200), e.nivel(100000) > 25]; r.casa = z.ins.includes('casa');
      // A conta: vence, a luz enfraquece, paga e volta; ausência longa não acumula.
      z.eco.cv = 100; z.eco.cd = Math.floor(S.t / 864e5) - 1; r.luz = e.semLuz(); S.pts = 500; e.pagar(); P.key('A'); r.paga = [e.semLuz(), S.pts]; T.shut();
      z.eco.cv = 0; const w = z.eco.w; S.t += 60 * 864e5; corre(2); r.uma = z.eco.cv > 0 && z.eco.cv <= 320 && z.eco.w > w; r.po = z.po > 0 && z.po <= 96;
      const a = z.po; e.varre(); r.varre = z.po < a && z.limN === 1; T.shut(); return r;
    });
    assert.deepEqual(v, {tres: 3, fechou: 1, ganhou: true, umaVez: true, outro: [3, 0, true, 1], nivel: [1, 2, true], casa: true, luz: true, paga: [false, 400], uma: true, po: true, varre: true});
    // Os seis turnos até o fim, com quem joga bem; o terceiro do dia não abre.
    for (const id of ['bar', 'peixe', 'flor', 'carta', 'porta', 'museu']) {
      const q = await j.jogo(({P, T, S}, id) => {
        const z = S.pz; T.shut(); T.scene = null; z.tur = {d: 0, n: 0}; z.car[id] = 2; P.EMP.comeca(P.EMP.EI[id]); const c = T.scene, jo = c.j, SE = [[0, -1], [1, 0], [0, 1], [-1, 0]]; 
        for (let i = 0; i < 1300 && T.scene === c; i++) { T.tick(.05); c.draw(); c.over(); if (i % 5) continue;
          if (jo.f?.[0] && jo.f[0].x <= 70) c.nav(...SE[jo.f[0].q]); else if (Array.isArray(jo.l) && id === 'peixe') { if (jo.l.some(p => !p.k && Math.abs(p.x - 80) < 13) && !jo.l.some(p => p.k && Math.abs(p.x - 80) < 16)) c.key('A'); }
          else if (jo.q) { const k = [...jo.q.keys()][0]; if (k) { jo.p = k.split(',').map(Number); c.key('A'); } } else if (id === 'porta' && jo.vez?.()) { for (const s of [...jo.l]) c.nav(...SE[s]); } else if (id === 'museu' && jo.alvo >= 0) { jo.c = jo.alvo; c.key('A'); } }
        const r = [T.menu?.title, z.tur.n, z.car[id], z.cl.length > 0]; T.shut(); return r;
      }, id);
      assert.deepEqual(q, ['Turno perfeito!', 1, 3, true], id); await j.foto(`turno-${id}`);
    }
    assert.equal(await j.jogo(({P, T, S}) => { S.pz.tur.n = 2; P.EMP.comeca(P.EMP.EM[0]); return T.scene; }), null);
    await j.jogo(({P}) => P.ECO.hoje()); await j.foto('hoje'); await j.jogo(({P}) => P.ECO.insignias()); await j.foto('insignias');
    return j;
  },
  async 'o catálogo de móveis: olhar, experimentar, comprar e usar'({abre}) {
    const j = await abre(); await j.cidade();
    const r = await j.jogo(({P, T, S}) => {
      P.CASA.meus(); S.pts = 99999; const I = P.MAIS.I, M = I.MOV, ruins = [], c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 120; c.height = 100;
      for (const f of M.FU) { x.clearRect(0, 0, 120, 100); for (const e of [0, 1, 3]) I.drawF(x, f.id, 20, 62, e); if (!x.getImageData(0, 0, 120, 100).data.some(v => v)) ruins.push(f.id); if (f.id.length > 12) ruins.push('nome ' + f.id); if (f.u && !I.USE[f.id]) ruins.push('uso ' + f.id); }
      // experimentar não cobra; desistir devolve tudo como estava
      P.CASA.room(); const sc = T.scene, n = () => Object.values(S.pz.cs).reduce((a, q) => a + q.rm.length, 0), antes = [S.pts, n()];
      let voltou = 0; sc.prova('mopufe3', () => { voltou = 1; }); sc.key('B'); const desistiu = [S.pts === antes[0], n() === antes[1], voltou];
      sc.prova('mopufe3', () => {}); sc.key('A'); P.key('A'); const comprou = [S.pts < antes[0], n() - antes[1], S.pz.fur.mopufe3];
      // dormir no meio da prova não deixa rastro: o que já é dele nunca é cobrado de novo
      sc.prova('mopufe3', () => {}); S.P.sleep = true; sc.tick(.05); S.P.sleep = false; sc.tick(.05); S.pz.fur.mopufe3++; const p0 = S.pts, n0 = n(); sc.take('mopufe3'); sc.key('A'); comprou.push(S.pts === p0, n() - n0);
      return {total: M.FU.length, modelos: new Set(M.FU.map(f => f.b)).size, ruins, desistiu, comprou};
    });
    assert.deepEqual(r.ruins, []); assert.ok(r.total > 1500 && r.modelos > 190); assert.deepEqual(r.desistiu, [true, true, 1]); assert.deepEqual(r.comprou, [true, 1, 1, true, 1]);
    assert.deepEqual(await j.pg.evaluate(() => { const l = __mopalu.PZ.MAIS.I.MOV.FU.map(f => f.n).filter(n => n.includes(' · ')), r = []; for (const q of ['en', 'es', 'fr', 'de', 'it', 'nl', 'pl']) { MopaluLang.set(q); for (const n of l) { const [a, b] = n.split(' · '); if (MopaluTr(n) !== `${MopaluTr(a)} · ${MopaluTr(b)}` || q !== 'es' && MopaluTr(a) === a && / de /.test(a)) r.push(q + n); } } MopaluLang.set('pt'); return r; }), []);
    // cada peça que se usa é usada de verdade: ele chega perto e aperta A
    const usos = await j.jogo(({P, T, S}) => {
      const I = P.MAIS.I, z = S.pz, vistos = {}, falhas = [];
      for (const f of I.MOV.FU.filter(f => f.u && !f.c)) {
        if (vistos[f.u + f.k]) continue; vistos[f.u + f.k] = 1; T.shut(); z.cs.sala.rm = [{i: f.id, x: 5, y: f.l === 1 ? -1 : 1}]; z.fur[f.id] = 1; T.scene = null; P.CASA.room(); const s = T.scene, me = s.me;
        me.x += 28 + f.w * 10 - 8; me.y = f.l === 1 ? 50 : f.l === 2 ? 80 : 90; me.dir = [0, -1]; const k = s.look();
        if (!k || k[0] !== I.USE[f.id]) { falhas.push(`${f.id}: ${k?.[0]}`); continue; } try { k[2](); s.tick(.05); s.draw(); s.over(); } catch (e) { falhas.push(`${f.id}: ${e.message}`); }
        T.shut();
      }
      return {n: Object.keys(vistos).length, falhas, apagada: Object.values(z.off).includes(2)};
    });
    assert.deepEqual(usos.falhas, []); assert.ok(usos.n > 55); assert.ok(usos.apagada, 'a luz desce um nível por toque');
    await j.jogo(({P, T}) => { T.scene = null; T.shut(); P.MAIS.furni(); T.menu.opts[3][1](); }); await j.pg.waitForTimeout(150); await j.foto('catalogo');
    await j.jogo(({T, P}) => { P.key('A'); P.nav([1, 0]); P.nav([0, 1]); }); await j.pg.waitForTimeout(150); await j.foto('catalogo-peca');
    return j;
  },
  async 'na compra, nenhuma peça do catálogo tapa o texto nem sai da área dela'({abre}) {
    const j = await abre(); await j.cidade();
    const r = await j.jogo(({P, T, S}) => {
      S.pz.lar = {t: 'ap', n: 2, i: 3}; P.CASA.meus(); T.shut(); T.scene = null; const pr = CanvasRenderingContext2D.prototype, ft = pr.fillText; let g; pr.fillText = function () { g = this; }; P.PAINEL.letra('x', 9, 9); pr.fillText = ft; const out = g.canvas, ruins = []; let n = 0;
      // O desenho sozinho, numa folha limpa, a 200 do alto: tem de ficar entre o fim do texto e o primeiro botão, e dentro da janela.
      const mede = nome => { const m = T.menu; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, out.width, out.height); m.art(200); const d = new Uint32Array(g.getImageData(0, 0, out.width, out.height).data.buffer); let a = 1e9, b = -1, e = 1e9, c = -1; for (let i = 0; i < d.length; i++) if (d[i] >>> 24 > 40) { const y = i / out.width | 0, x = i % out.width; if (a > y) a = y; b = y; if (x < e) e = x; if (x > c) c = x; } n++; if (b < 0 || a < 200 || b >= 200 + m.ah || e < 36 || c > 604) ruins.push(`${nome}: ${a - 200} a ${b - 200} de ${m.ah}, ${e} a ${c}`); };
      P.MAIS.furni(); const cats = T.menu.opts.length;
      for (let k = 0; k < cats; k++) { T.shut(); P.MAIS.furni(); T.menu.opts[k][1](); const pecas = T.menu.opts.length - 1; for (let i = 0; i < pecas; i++) for (let e = 0; e < 4; e++) { T.shut(); S.pts = 99999; P.MAIS.furni(); T.menu.opts[k][1](); const nome = T.menu.opts[i][0]; T.menu.opts[i][1](); for (let q = 0; q < e; q++) T.menu.nav([0, 1]); P.key('A'); mede(`${nome} (${e})`); if (!e) { T.menu.opts[0][1](); if (T.menu.title !== 'Comprou!') ruins.push(nome + ' não comprou'); else mede(nome + ', comprada'); } } }
      return {n, ruins};
    });
    assert.deepEqual(r.ruins, []); assert.ok(r.n > 1000, `mediu ${r.n}`);
    // A janela inteira cabe na tela, nos 8 idiomas: a posição dela só encosta em 8 quando não cabe.
    const alto = await j.pg.evaluate(async () => { const quadro = () => new Promise(ok => setTimeout(ok, 150)), D = __mopalu, P = D.PZ, T = P.T, l = []; for (const q of ['pt', 'en', 'es', 'fr', 'de', 'it', 'nl', 'pl']) { MopaluLang.set(q); T.shut(); D.S.pts = 99999; P.MAIS.furni(); T.menu.opts.at(-1)[1](); T.menu.opts[1][1](); P.key('A'); await quadro(); if (!(T.menu.box > 8)) l.push(q); T.menu.opts[0][1](); await quadro(); if (!(T.menu.box > 8)) l.push(q + ' comprou'); } MopaluLang.set('pt'); return l; });
    assert.deepEqual(alto, []); return j;
  },
  async 'os 8 idiomas'({abre}) {
    const j = await abre();
    await j.cidade();
    for (const l of ['pt', 'en', 'es', 'fr', 'de', 'it', 'nl', 'pl']) {
      await j.pg.evaluate(q => { MopaluLang.set(q); window.__miss = new Set(); }, l);
      // As telas com mais texto da cidade: cada uma é desenhada e todo texto que passou sem tradução aparece aqui.
      for (const tela of ['P.mainMenu()', 'P.JOG.menu()', 'P.CUI.menu()', 'P.CUI.brincar()', 'P.LAR.passos()', 'M.album()', 'M.clothes()', 'M.furni()', 'M.kitchen()', 'T.map()', 'T.A.loja()', 'T.A.agencia()', 'P.MONTE.cafe()', 'P.VIDA.casamenteira()']) {
        await j.pg.evaluate(`(()=>{const P=__mopalu.PZ,T=P.T,M=P.MAIS;T.scene=null;T.shut();${tela}})()`);
        await j.pg.waitForTimeout(60);
      }
      const [lang, falta] = await j.pg.evaluate(l => [document.documentElement.lang, [...__miss].filter(s => /[a-zà-ú]{3}/.test(s) && !__mopalu.PZ.T.RES.some(r => r.n === s) && !MopaluDict[l]?.some(v => v.toLowerCase().includes(s.toLowerCase().slice(0, 14))))], l);
      assert.equal(lang, l === 'pt' ? 'pt-BR' : l);
      assert.deepEqual(falta, [], `sem tradução em ${l}`);
      await j.foto(`idioma-${l}`);
    }
    return j;
  },
  async 'os seis jogos até o fim'({abre}) {
    const j = await abre();
    await j.cidade();
    for (const k of ['get', 'bump', 'flag', 'head', 'mem', 'sprint']) {
      // Um jogador que lê o estado e aperta na hora certa: o jogo tem que terminar e pagar.
      const r = await j.jogo(({P, T, S}, k) => {
        T.shut(); S.P.wt = 60; S.P.ha = 3; S.P.call = {}; S.P.sick = S.P.tooth = S.P.pre = 0;
        const antes = S.pts, t0 = T.now(); let lp = -9;
        P.JOG.joga(k);
        for (let i = 0; i < 60000 && T.scene; i++) {
          T.tick(.02); const s = T.scene; if (!s?.est) break; if (T.now() - t0 < 3.1) continue;
          const e = s.est(), t = T.now(), vai = d => { s.pad = d; s.pad = null; }, lado = {L: [-1, 0], R: [1, 0], U: [0, -1]};
          if (k === 'get') { const w = e.kind === 'sujo' ? (e.c === 1 ? 0 : 1) : e.c; if (w < e.col) vai([-1, 0]); if (w > e.col) vai([1, 0]); }
          if (k === 'bump' && e.f === 2 && e.v >= Math.min(.93, e.need + .04)) s.key('A');
          if (k === 'flag' && e.o && e.o.k !== 'N') vai(lado[e.o.k]);
          if (k === 'head') { if (e.c < e.x) vai([-1, 0]); else if (e.c > e.x) vai([1, 0]); if (!e.sobe && e.q > .7 && e.x === e.c) s.key('A'); }
          if (k === 'mem' && e.vez && !e.fim) vai(lado[e.l[e.you.length]]);
          if (k === 'sprint' && e.f === 2 && t - lp > 1 / 9) { lp = t; s.key('A'); }
        }
        const fim = {menu: !!T.menu, preso: !!T.scene, ganho: S.pts - antes, peso: S.P.wt}; T.shut(); return fim;
      }, k);
      assert.ok(r.menu && !r.preso, `${k} não terminou`); assert.ok(r.ganho > 0, `${k} não pagou`); assert.ok(r.peso < 60, `${k} não gastou peso`);
    }
    return j;
  },
  async 'a montanha: a escalada, a caminhada guiada e a mina'({abre}) {
    const j = await abre();
    await j.cidade();
    const topo = await j.jogo(({P, T, S}) => {
      T.place(T.my, 20, 100); const t0 = T.now(), antes = S.pts; let lp = 0; P.MONTE.escala();
      for (let i = 0; i < 9000 && T.scene; i++) { T.tick(.02); const s = T.scene; if (!s?.est) break; if (T.now() - t0 > 3.1 && T.now() - lp > .3) { lp = T.now(); s.pad = {L: [-1, 0], R: [1, 0], U: [0, -1]}[s.est()]; s.pad = null; } }
      const r = [!!T.menu, !!T.scene, S.pts - antes]; T.shut(); return r;
    });
    assert.deepEqual(topo.slice(0, 2), [true, false]); assert.ok(topo[2] > 0);
    // Da praça à mina, com o Menu aberto no meio do caminho.
    await j.jogo(({P, T}) => { T.scene = null; T.shut(); T.place(T.my, 22, 24); P.LAR.guia([34, 114]); for (let i = 0; i < 40; i++) T.tick(.05); P.mainMenu(); for (let i = 0; i < 20; i++) T.tick(.05); P.key('B'); });
    await j.pg.evaluate(() => { window.__i = setInterval(() => { for (let i = 0; i < 12; i++) if (__mopalu.PZ.T.scene?.nome !== 'Mina') __mopalu.PZ.T.tick(.05); }, 5); });
    await j.pg.waitForFunction(() => __mopalu.PZ.T.scene?.nome === 'Mina', null, {timeout: 40000});
    await j.foto('mina');
    return j;
  },
  async 'o ciclo de vida na cidade'({abre}) {
    const j = await abre(), A = async () => { await j.pg.keyboard.press('a'); await j.pg.waitForTimeout(250); };
    await j.cidade();
    await j.jogo(({D, P, T, S}) => { S.P = D.born('bbM', {name: 'TICO', hu: 4, ha: 4}); S.g = 'M'; S.grp = 'first'; S.P.m = 59; T.place(T.my, 22, 25); D.minute(); });
    await j.pg.waitForTimeout(5800); await A();
    assert.notEqual(await j.jogo(({S}) => S.P.f), 'bbM', 'o bebê tem que crescer');
    await j.jogo(({D, P, T, S}) => { T.scene = null; T.shut(); S.P = D.born('oM', {name: 'VOVO', hu: 3, ha: 3}); P.VIDA.casar({f: 'oF', n: 'BELA', luck: 3, ad: 'normal'}); });
    await j.pg.waitForTimeout(10800); await A(); await A();
    assert.equal(await j.jogo(({S}) => !!S.fam), true, 'o casamento tem que dar um bebê');
    await j.foto('familia');
    await j.jogo(({D, S}) => { S.fam.m = 1500; S.t = S.t - S.t % 864e5 + 864e5; D.minute(); });
    await j.pg.waitForTimeout(5200); await A();
    assert.equal(await j.jogo(({S}) => S.gen), 2, 'a despedida passa para a geração seguinte');
    assert.equal(await j.jogo(({S}) => S.st), 'name');
    await j.pg.waitForSelector('#nome[open]'); assert.equal(await j.pg.isDisabled('#nmo'), true); await j.pg.fill('#nmi', 'zé 2'); assert.equal(await j.pg.inputValue('#nmi'), 'ZE2'); await j.foto('nome'); await j.pg.keyboard.press('Enter');
    await j.pg.waitForFunction(() => __mopalu.S.st === 'on'); assert.deepEqual(await j.jogo(({S}) => [S.P.name, S.gen]), ['ZE2', 2]);
    return j;
  },
  async 'os primeiros minutos'({abre}) {
    const j = await abre(), tecla = async k => { await j.pg.keyboard.press(k); await j.pg.waitForTimeout(130); }, dica = t => j.pg.waitForFunction(t => document.querySelector('#hint').textContent.includes(t), t);
    // A data e a hora são as do celular: do primeiro B já se vai ao nome. O ovo responde ao toque e nasce em segundos, só nesta vez.
    await dica('Aperte B para começar.'); await tecla('b'); await j.pg.waitForSelector('#nome[open]'); await j.pg.fill('#nmi', 'JANA'); await j.pg.click('#nmo'); await dica('o ovo se mexe');
    const a = await j.jogo(({S}) => [S.ovo > 10, S.bd, Math.abs(S.t - (Date.now() - new Date().getTimezoneOffset() * 6e4)) < 61e3]); assert.deepEqual(a, [true, [0, 0], true]);
    const t0 = Date.now(); for (let i = 0; i < 8; i++) await tecla('b'); await j.pg.waitForFunction(() => __mopalu.S.st === 'name', null, {timeout: 9000}); assert.ok(Date.now() - t0 < 12000);
    await j.pg.waitForSelector('#nome[open]', {timeout: 15000}); await j.pg.fill('#nmi', 'PIPO'); await j.pg.click('#nmo');
    // A primeira fome diz o caminho, e o B que levava ao relógio espera.
    await dica('Aperte A até a tigela e depois B.'); await tecla('b'); assert.equal(await j.jogo(({D}) => D.ui.mode), 'main');
    await tecla('a'); await dica('Aperte A até a tigela'); await tecla('a'); await dica('Comida: aperte B para abrir.'); await tecla('b'); await tecla('b'); await tecla('b'); await j.pg.waitForFunction(() => __mopalu.S.P.hu > 0, null, {timeout: 9000});
    assert.equal(await j.jogo(({S}) => S.ens), undefined);
    // O aniversário vem quando ele já cresceu, uma vez só, e dá para deixar para depois.
    assert.equal(await j.pg.evaluate(() => document.querySelector('#folha').open), false);
    await j.jogo(({D, S}) => { D.clearQ(); Object.assign(S.P, {f: 'k1', hu: 4, ha: 4, sick: 0, sleep: false, call: {}}); S.t = Date.UTC(2026, 11, 22, 14); });
    await j.pg.waitForSelector('#folha[open] #anok'); await j.foto('aniversario'); await j.pg.click('#anao'); await j.pg.waitForTimeout(2000); assert.equal(await j.pg.evaluate(() => document.querySelector('#folha').open), false); assert.deepEqual(await j.jogo(({S}) => S.bd), [0, 0]);
    await j.pg.click('#mn'); await j.pg.click('#nomes'); await j.pg.click('[data-p=aniv]'); await j.pg.selectOption('#andia', '31'); await j.pg.selectOption('#anmes', '4'); await j.pg.click('#anok'); assert.deepEqual(await j.jogo(({S}) => S.bd), [4, 30]);
    // Até ele ter casa, só o pedido que já dá para entregar aparece em cima do morador; quem já jogava não passa por nada disto.
    assert.deepEqual(await j.jogo(({D, S}) => { const o = JSON.parse(JSON.stringify(S)); delete o.ens; delete o.bdP; delete o.ovo; o.bd = [1, 1]; o.at = Date.now(); D.adopt(o); return [D.S.ens, D.S.bdP, D.S.bd]; }), [null, null, [1, 1]].map(x => x ?? undefined));
    return j;
  },
  async 'os nomes no começo e na folha'({abre}) {
    const j = await abre(); assert.equal(await j.jogo(({S}) => S.st), 'off');
    await j.pg.keyboard.press('b'); await j.pg.waitForSelector('#nome[open]');
    assert.equal(await j.pg.textContent('#nmt'), 'Seu nome de jogador'); await j.pg.fill('#nmi', 'Jô 27'); await j.pg.click('#nmo'); await j.pg.waitForFunction(() => __mopalu.S.st === 'egg'); assert.equal(await j.jogo(({S}) => S.owner), 'JO27');
    await j.jogo(({D}) => { for (let i = 0; i < 3; i++) D.minute(); }); await j.pg.waitForFunction(() => document.querySelector('#nome').open, null, {timeout: 20000}); assert.equal(await j.pg.textContent('#nmt'), 'Nome do bichinho');
    await j.pg.fill('#nmi', 'CAPITAO77'); await j.pg.click('#nmo'); await j.pg.waitForFunction(() => __mopalu.S.st === 'on'); assert.equal(await j.jogo(({S}) => S.P.name), 'CAPITAO77');
    // Quem acabou de nascer está com fome, e a dica diz isso, com ou sem o chamado; de barriga cheia, diz que está triste; depois, tudo bem.
    for (const [hu, ha, diz, g] of [[0, 0, 'Está com fome. Aperte A até a tigela e depois B.', 'M'], [4, 0, 'Está triste. Dê um lanche ou jogue.', 'M'], [4, 4, 'Tudo bem com ele. A escolhe um ícone.', 'M'], [4, 4, 'Tudo bem com ela. A escolhe um ícone.', 'F']]) { await j.jogo(({S}, [a, b, g]) => { S.P.hu = a; S.P.ha = b; S.P.g = g; /* o sexo nasce sorteado */ S.P.call = {}; }, [hu, ha, g]); await j.pg.waitForFunction(q => document.querySelector('#hint').textContent === q, diz); }
    await j.pg.click('#mn'); await j.pg.click('#nomes'); await j.foto('nomes'); await j.pg.click('#njb'); await j.pg.fill('#nmi', 'rita'); await j.pg.click('#nmo'); assert.equal(await j.pg.textContent('#njv'), 'RITA');
    return j;
  },
  async 'a dica do relógio e o campo de opinião cabem numa linha nos 8 idiomas'({abre}) {
    const j = await abre(), ruins = [], linhas = () => j.pg.evaluate(() => { const r = document.createRange(), t = new Set(); for (const f of document.querySelectorAll('#hint span')) { r.selectNodeContents(f.firstChild); for (const q of r.getClientRects()) t.add(Math.round(q.top)); } return t.size; });
    const L = ['pt', 'en', 'es', 'fr', 'de', 'it', 'nl', 'pl'];
    for (const tela of ['antes', 'relogio']) { if (tela === 'relogio') await j.pg.evaluate(() => __mopalu.go('set', {fi: 0})); for (const w of [360, 412]) { await j.pg.setViewportSize({width: w, height: 760}); for (const l of L) { await j.pg.evaluate(q => MopaluLang.set(q), l); await j.pg.waitForTimeout(80); await j.foto(`dica-${tela}-${w}-${l}`); if (await linhas() !== 1) ruins.push(`${tela} ${w} ${l}`); } } }
    await j.pg.evaluate(() => MopaluLang.set('pt')); await j.pg.evaluate(() => __mopalu.clearQ()); await j.pg.keyboard.press('b'); await j.pg.waitForSelector('#nome[open]'); await j.pg.fill('#nmi', 'LOBO'); await j.pg.click('#nmo'); await j.cidade(); await j.pg.waitForFunction(() => document.body.classList.contains('pz'));
    for (const w of [360, 412]) { await j.pg.setViewportSize({width: w, height: 760}); for (const l of L) { await j.pg.evaluate(q => { MopaluLang.set(q); __mopalu.PZ.REDE.opina(); }, l); await j.pg.waitForFunction(() => document.body.classList.contains('typing')); await j.pg.waitForTimeout(80); await j.foto(`opiniao-${w}-${l}`);
      if (await j.pg.evaluate(() => { const e = document.querySelector('#ty'), c = getComputedStyle(e), h = document.createElement('canvas').getContext('2d'); h.font = c.font; return h.measureText(e.placeholder).width > e.getBoundingClientRect().width - ['paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth'].reduce((n, k) => n + parseFloat(c[k]), 0); })) ruins.push(`opinião ${w} ${l}`); await j.pg.click('#tyx'); } }
    assert.deepEqual(ruins, []); return j;
  },
  async 'o tempo bravo: aviso, abrigo, corações e o desmaio'({abre}) {
    const j = await abre(); await j.cidade();
    const r = await j.jogo(({P, T, S}) => {
      const t = P.TEMPO, v = {}, corre = (seg, f) => { for (let i = 0; i < seg * 20 && !f?.(); i++) T.tick(.05); }; S.pz.nov = 9;
      const fora = [22, 33];
      for (const k of Object.keys(t.TP)) { T.shut(); T.place(T.my, ...fora); if (!t.comeca(k)) { v[k] = 'não começou'; continue; } const c = t.rota(); corre(30); if (t.st !== 1 || t.coracoes !== 5) v[k] = 'machucou no aviso'; T.place(T.my, ...c.at(-1)); if (!t.seguro()) v[k] = 'o abrigo não vale'; T.my.path = []; corre(130, () => { T.my.path = []; T.my.x !== c.at(-1)[0] && T.place(T.my, ...c.at(-1)); return !t.st; }); if (t.st || S.P.sick) v[k] = 'não passou a salvo'; }
      // De todo canto da cidade e do leste, há um teto a menos de 60 passos, longe o bastante para caber no aviso.
      const M = P.MUNDO, N = M.T.M.N; let sem = 0, total = 0; for (let y = 2; y < 84; y += 7) for (let x = 2; x < N; x += 7) { const ok = x < 44 ? P.MAIS.X?.reachT?.(x, y) ?? M.T.M.free(x, y) : M.T.alcance[y * N + x]; if (!ok || !M.T.M.free(x, y)) continue; T.place(T.my, x, y); total++; if (!t.rota()) sem++; } v.sem = Math.round(sem / total * 100);
      // Ao relento o tempo todo: perde um coração por vez, demora mais de 25 segundos e acorda em casa, doente, vivo.
      // Com o mapa, um menu ou a folha à frente, a contagem espera.
      T.shut(); T.place(T.my, ...fora); t.comeca('chuva'); T.map(); corre(200); if (t.st !== 1) v.mapa = 'correu com o mapa'; T.scene = null; document.querySelector('#folha').showModal(); corre(200); if (t.st !== 1) v.folha = 'correu com a folha'; document.querySelector('#folha').close(); T.place(T.my, ...fora); const ab = t.rota().at(-1); corre(130, () => { T.my.path = []; T.place(T.my, ...ab); return !t.st; }); S.P.sick = 0;
      T.shut(); T.place(T.my, ...fora); t.comeca('furacao'); corre(46); const c0 = S.P.ills; let n = 0; while (t.st && n < 4000) { n++; T.tick(.05); if (t.st) T.place(T.my, ...fora); } v.seg = n / 20; v.fim = [S.P.sick, S.st, S.P.ills - c0, T.menu?.title]; return v;
    });
    assert.ok(r.seg > 25 && r.seg < 55, `aguentou ${r.seg} s`); assert.ok(r.sem <= 6, `${r.sem}% dos lugares sem abrigo perto`); delete r.seg; delete r.sem; assert.deepEqual(r, {fim: [2, 'on', 0, 'Ele desmaiou']});
    return j;
  },
  async 'a ponte com o aplicativo de Android'({abre}) {
    const j = await abre();
    assert.equal(await j.pg.evaluate(() => typeof window.MopaluAparelho + document.querySelector('#avisos').hidden + localStorage.getItem('mopalu-aparelho')), 'undefinedtruenull', 'fora do aplicativo não muda nada');
    // Um aplicativo de mentira, que anota os recados do jogo.
    await j.pg.addInitScript(() => { window.__rec = []; window.MopaluAndroid = {postMessage: m => __rec.push(JSON.parse(m))}; });
    await j.pg.reload();
    await j.pg.waitForFunction(() => window.__mopalu && __rec.some(r => r.t === 'oi'));
    await j.pg.evaluate(() => { MopaluAndroid.onmessage({data: '{"avisos":true,"perguntou":false}'}); });
    await j.pg.evaluate(() => [...document.querySelectorAll('#cast button')].find(b => b.textContent === 'Nino').click());
    await j.pg.waitForFunction(() => __rec.some(r => r.t === 'perguntar'), null, {timeout: 8000});
    // Meio-dia no jogo e no celular: a previsão não mexe no jogo e respeita o limite, a distância e o silêncio.
    for (const hora of [12, 21, 23]) {
      const r = await j.jogo(({S}, hora) => {
        const d = new Date(); d.setHours(hora, 0, 0, 0); const agora = Date.now, pausa = S.t, ms = S.ms; Date.now = () => +d;
        S.t = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), hora); S.ms = 0; const antes = JSON.stringify(S), l = MopaluAparelho.preve(), igual = antes === JSON.stringify(S);
        Date.now = agora; S.t = pausa; S.ms = ms; return {igual, agora: +d, l: l.map(a => ({...a, h: new Date(a.em).getHours()}))};
      }, hora);
      assert.ok(r.igual, 'a previsão mexeu no jogo'); assert.ok(r.l.length > 0 && r.l.length <= 3, `${hora}h: ${r.l.length} avisos`);
      r.l.forEach((a, i) => { assert.ok(a.h >= 8 && a.h < 22, `aviso às ${a.h}h`); assert.ok(a.em > (i ? r.l[i - 1].em + 44 * 6e4 : r.agora)); assert.ok(a.titulo && a.texto); });
      if (hora === 12) assert.ok(r.l.some(a => /^Está (com fome|triste)/.test(a.texto)));
    }
    // O Voltar: fecha o que está aberto e só avisa da saída quando não há mais nada.
    const voltar = () => j.pg.evaluate(() => MopaluAparelho.voltar()), SAIR = 'Aperte voltar de novo para sair.';
    await j.jogo(({D}) => { D.clearQ(); D.go('main'); }); assert.equal(await voltar(), SAIR);
    await j.jogo(({D}) => D.openIcon(8)); assert.equal(await voltar(), ''); assert.equal(await j.jogo(({D}) => D.ui.mode), 'main');
    await j.cidade(); assert.equal(await voltar(), SAIR);
    await j.jogo(({P}) => P.mainMenu()); assert.equal(await voltar(), ''); assert.equal(await j.jogo(({P}) => P.busy()), false);
    await j.pg.evaluate(() => { __rec.length = 0; dispatchEvent(new Event('pagehide')); });
    const recados = await j.pg.evaluate(() => __rec);
    assert.ok(Object.keys(recados.find(r => r.t === 'copia').d).includes('mopalu-v1-1')); assert.ok(recados.some(r => r.t === 'avisos'));
    // O segredo do volume: 14 toques, nada; 15 e uma pausa, 1000 pontos; 20 seguidos, tudo cheio e nenhum ponto.
    const toca = async n => { const p = await j.pg.evaluate(n => { const S = __mopalu.S; Object.assign(S.P, {hu: 1, ha: 1, tr: 1, sick: 2}); for (let i = 0; i < n; i++) MopaluAparelho.volume(); return S.pts; }, n); await j.pg.waitForTimeout(3000); return j.pg.evaluate(p => { const {S} = __mopalu; return [Math.floor((S.pts - p) / 1000) * 1000, S.P.hu, S.P.ha, S.P.tr, S.P.sick]; }, p); };
    assert.deepEqual([await toca(14), await toca(15), await toca(18), await toca(20)], [[0, 1, 1, 1, 2], [1000, 1, 1, 1, 2], [1000, 1, 1, 1, 2], [0, 6, 5, 10, 0]]);
    return j;
  },
  async 'o encontro na praça: a turma, a mesa, ir e voltar e quem recebe'({abre}) {
    const j = await abre(); await j.cidade();
    const r = await j.jogo(({P, T, S}) => {
      const E = P.ENC, v = {}, corre = s => { for (let i = 0; i < s * 20; i++) T.tick(.05); }, op = n => { const o = T.menu?.opts.find(q => q[0] === n); if (!o) throw Error(`sem "${n}": ${T.menu?.opts.map(q => q[0])}`); o[1](); };
      S.pz.eco.v = 1; S.pz.eco.xp = 1e7; S.pz.recD = P.Z().vir.d || 1; for (const q of P.LAR.PASS) S.pz.ps[q.id] = 1; /* um primeiro passo feito de passagem também paga */E.enter(); T.pets.length = 0; T.place(T.my, 22, 24);
      // Os horários: quatro por dia, na ordem.
      const h = P.T.evNext().at.getUTCHours(); v.hora = [7, 15, 19, 23].includes(h);
      // Os mesmos lugares para todos, e o que ele pegou não volta.
      P.lab.ev = 1; P.lab.evId = 4242; const a = E.lugares({k: 1, id: 4242}).map(q => [q.x, q.y].join()); S.pz.evt = {id: 0}; const b = E.lugares({k: 1, id: 4242}).map(q => [q.x, q.y].join()), c = E.lugares({k: 1, id: 4243}).map(q => [q.x, q.y].join());
      v.lugares = [a.length, a.join() === b.join(), a.join() === c.join(), a.every(q => P.T.route(22, 24, ...q.split(',').map(Number)).at(-1)?.join() === q)];
      corre(.1); const p0 = S.pts; for (let i = 0; i < 8; i++) { const q = T.picks[0]; T.place(T.my, q.x, q.y); T.tick(.01); }
      v.premio = S.pts - p0; v.resta = T.picks.length; T.place(T.my, 22, 24); for (let i = 0; i < 3; i++) { const q = T.picks[0]; T.place(T.my, q.x, q.y); T.tick(.01); } v.uma = S.pts - p0 - v.premio;
      // Cada dia ajuda do seu jeito: a rega repetida, o palco e a mesa. Sozinho, um morador ajuda.
      P.lab.ev = 3; P.lab.evId = 4300; T.A.arvore(); op('Regar'); T.A.arvore(); op('Regar'); v.rega = S.pz.evt.s; corre(4); T.A.arvore(); op('Regar'); v.rega2 = S.pz.evt.s; corre(82); v.morador = S.pz.evt.m;
      P.lab.ev = 5; P.lab.evId = 4400; T.A.palco(); op('Dançar aqui'); T.A.palco(); op('Dançar aqui'); v.palco = S.pz.evt.s; corre(1);
      // Depois de tanto tempo parado, ele passeia sozinho e sai da frente da mesa: uma seta devolve o comando. E nada para cavar debaixo dele.
      P.setPad([0, -1]); P.setPad(null); S.pz.dig.l = [];
      P.lab.ev = 6; P.lab.evId = 4500; T.place(T.my, 26, 28); corre(.2); T.my.dir = [0, -1]; S.pz.pan = {Amora: 1}; P.key('A'); v.mesa = T.menu?.title; op('Amora'); v.levou = [S.pz.evt.s, S.pz.pan.Amora || 0]; P.lab.ev = null; corre(.2); v.livre = window.PracaMapa.free(25, 27);
      // Do leste até o evento e de volta.
      P.lab.ev = 1; P.MUNDO.leva(100, 30); corre(.2); P.mainMenu(); op('Ir para o evento'); v.foi = [T.my.x, T.my.y]; P.mainMenu(); op('Voltar para onde estava'); v.voltou = [T.my.x, T.my.y]; P.mainMenu(); v.sem = T.menu.opts.some(q => q[0] === 'Voltar para onde estava'); T.shut();
      // Com o online, quem soma e paga é o servidor.
      const on = P.REDE.on, manda = P.REDE.manda, foi = []; P.REDE.on = () => true; P.REDE.manda = (...m) => foi.push(m); P.lab.ev = 4; P.lab.evId = 4600; E.ajuda(4); E.R.turma(4600, 5, 24, 0, 3); const q = E.turma({k: 4, id: 4600}), p1 = S.pts; E.R.festa(4600, 60); v.rede = [foi.filter(m => m[0] === 'ajuda')[0], q.soma, q.meta, S.pts - p1, S.pz.evt.g]; P.REDE.on = on; P.REDE.manda = manda; P.lab.ev = P.lab.evId = null;
      return v;
    });
    assert.deepEqual(r, {hora: true, lugares: [14, true, false, true], premio: 180, resta: 6, uma: 45, rega: 1, rega2: 2, morador: 2, palco: 1, mesa: 'Mesa da turma', levou: [2, 0], livre: true, foi: [22, 24], voltou: [100, 30], sem: false, rede: [['ajuda', 4600, 1], 5, 24, 0, 1]});
  },
  async 'o ícone das ondas leva à cidade, e o jogo salvo da 1.3.3 fica inteiro'({abre}) {
    const j = await abre(); await j.cidade(); const modo = () => j.jogo(({D}) => D.ui.mode), noAparelho = () => j.jogo(({D, P}) => { P.leave?.(); D.clearQ(); D.go('main', {ic: 0}); });
    // Pelos botões, como quem joga: cinco vezes o A, e o B.
    await noAparelho(); await j.jogo(({D}) => { for (const k of 'AAAAAB') D.press(k); }); assert.equal(await modo(), 'praca');
    // Em pausa, ele não sai pelo ícone: a dica diz por quê, e a tela não fica presa.
    await noAparelho(); await j.jogo(({D, S}) => { S.P.sleep = false; S.paused = true; D.openIcon(5); S.paused = false; }); assert.equal(await modo(), 'main');
    // O jogo salvo de antes trazia o número do aparelho, os amigos feitos por conexão e um presente embrulhado: abre, e o presente se desembrulha no caderno.
    await j.jogo(({D, S}) => { const o = JSON.parse(JSON.stringify(S)); Object.assign(o, {id: 'dvelho123', at: Date.now(), potion: true, gift: ['i', 'ball'], friends: {vizinho: {fr: 70, n: 'VIZI', g: 'F', f: 's2'}}}); delete o.items.ball; D.adopt(o); });
    await j.pg.reload(); await j.pg.waitForFunction(() => window.__mopalu?.S.friends.vizinho);
    assert.deepEqual(await j.jogo(({S}) => [S.gift, S.friends.vizinho.fr, S.potion, S.pts >= 3000]), [['i', 'ball'], 70, true, true]);
    await j.jogo(({D}) => { D.clearQ(); D.go('main', {ic: 0}); D.openIcon(9); for (const k of 'AB') D.press(k); }); await j.foto('desembrulhar'); await j.jogo(({D}) => { D.press('A'); D.press('B'); });
    assert.deepEqual(await j.jogo(({S}) => [S.gift, !!S.items.ball]), [null, true]);
    return j;
  },
  async 'jogo salvo antigo e campo que falta'({abre}) {
    const j = await abre();
    await j.cidade();
    const ruins = await j.jogo(({P, T, S}) => {
      const tudo = JSON.stringify(S.pz), ruins = {}, onde = {praia: [21, 46], lago: [14, 9], montanha: [21, 143], rua: [22, 37], termas: [8, 131]};
      for (const k of Object.keys(S.pz)) { if (['ok', 'seen'].includes(k)) continue; for (const f in onde) {
        S.pz = JSON.parse(tudo); delete S.pz[k];
        try { T.scene = null; T.shut(); T.place(T.my, ...onde[f]); for (let i = 0; i < 30; i++) T.tick(.05); } catch (e) { (ruins[k] ??= []).push(`${f}: ${e.message}`); } } }
      S.pz = JSON.parse(tudo); return ruins;
    });
    assert.deepEqual(ruins, {});
    // O caminho da praça para a praia, com o jogo salvo de antes de a praia existir.
    await j.jogo(({T, S}) => { for (const k of ['nota', 'shN', 'dvN', 'lar', 'ps', 'mt', 'six']) delete S.pz[k]; S.pz = JSON.parse(JSON.stringify(S.pz)); T.scene = null; T.shut(); T.place(T.my, 21, 39); });
    await j.pg.keyboard.down('ArrowDown');
    await j.pg.waitForFunction(() => __mopalu.PZ.T.my.y >= 50, null, {timeout: 15000});
    await j.pg.keyboard.up('ArrowDown');
    return j;
  },
};

const so = process.env.SO, s = await servirJogo(), nav = await navegador(), nav3 = await navegador(true);
let ruins = 0;
for (const [nome, caso] of Object.entries(casos)) {
  if (so && !nome.includes(so)) continue;
  const t = Date.now(); let j;
  try {
    await caso({abre: async op => (j = await abrir(nav, s.url, op)), abre3D: async () => (j = await abrir(nav3, s.url, {tresD: true}))});
    assert.deepEqual(j.erros, [], 'erros na página');
    console.log(`ok   ${nome} (${((Date.now() - t) / 1000).toFixed(1)} s)`);
  } catch (e) { ruins++; console.error(`RUIM ${nome}: ${e.message}`, j?.erros); await j?.foto('erro').catch(() => {}); }
  await j?.fechar();
}
await nav.close(); await nav3.close(); await s.parar();
process.exit(ruins ? 1 : 0);
