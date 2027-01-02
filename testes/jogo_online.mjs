// O jogo de verdade em dois navegadores, com o servidor e um banco: um vê o outro, viram amigos, visitam, mandam carta, casam e doam a
// casa, e o código de recuperação traz o bichinho de volta. Uso: BANCO_TESTE=postgres://... node testes/jogo_online.mjs
import assert from 'node:assert/strict';
import {abrir, bancoVazio, ligar, navegador} from './apoio.mjs';
const banco = await bancoVazio(); if (!banco) { console.log('Sem BANCO_TESTE: não rodou.'); process.exit(process.env.CI ? 1 : 0); }
const s = await ligar({DATABASE_URL: banco.url, DONO: ' Ché fe '}), nav = await navegador();
// O jogo abre no endereço de dentro do aplicativo, com a mesma origem e a mesma política dele, e fala com o servidor de fora.
const abre = servidor => abrir(nav, null, {servidor});
const caso = async (n, f) => { const t = Date.now(); try { await f(); console.log(`ok   ${n} (${((Date.now() - t) / 1000).toFixed(1)} s)`); } catch (e) { process.exitCode = 1; console.error(`RUIM ${n}: ${e.message}`, A?.erros, B?.erros); await A?.foto('erro-a').catch(() => {}); await B?.foto('erro-b').catch(() => {}); } };
const ate = async (j, f, a, ms = 12000) => { const fim = Date.now() + ms; for (;;) { let r; try { r = await j.pg.evaluate(`(${f})(${JSON.stringify(a ?? null)})`); } catch {} if (r) return; if (Date.now() > fim) throw new Error(`não aconteceu: ${f} ${JSON.stringify(a) ?? ''}`); await j.pg.waitForTimeout(50); } };
// Escolhe no menu aberto, como o jogador: pelo nome da opção, sem a marca do sexo (jogo/lingua.js).
const toca = async (j, nome) => { await ate(j, `n=>__mopalu.PZ.T.menu?.opts.some(o=>o[0].replace(/^[\uE001\uE002]/,'')===n)`, nome); await j.jogo(({T, P}, n) => { T.menu.cur = T.menu.opts.findIndex(o => o[0].replace(/^[\uE001\uE002]/, '') === n); P.key('A'); }, nome); };
// A pergunta da primeira chegada, que aparece sozinha. Nada vem marcado: sem uma seta antes, o A não responde.
const PERG = '()=>__mopalu.PZ.T.menu?.fixo&&__mopalu.PZ.T.menu.title==="Qual é a sua idade?"';
const idade = async (j, qual) => { await ate(j, PERG); await toca(j, qual); };
const id = j => j.pg.evaluate(() => __mopalu.PZ.REDE._.conta.id);
async function novo(nome, sexo, dono = 'J' + nome, url = s.url) {
  const j = await abre(url); await j.cidade();
  await j.jogo(({S}, [n, g, d]) => { S.P.name = n; S.owner = d; S.P.g = g; S.P.m = 2000; S.P.f = 's1'; S.P.sleep = false; }, [nome, sexo, dono]);
  await idade(j, '18 anos ou mais'); await ate(j, '()=>__mopalu.PZ.REDE.on()'); await j.jogo(({T}) => T.shut()); return j;
}
let A, B, ida, idb;
await caso('os dois entram e se veem andar', async () => {
  A = await novo('ANA', 'F'); B = await novo('BETO', 'M'); [ida, idb] = [await id(A), await id(B)];
  await ate(A, 'i=>__mopalu.PZ.REDE._.gente.has(i)', idb); await B.jogo(({T}) => T.place(T.my, 22, 24)); await A.jogo(({T}) => T.place(T.my, 23, 24));
  await ate(A, 'i=>{const p=__mopalu.PZ.REDE._.gente.get(i);return p.x===22&&p.y===24}', idb); await B.pg.keyboard.down('ArrowDown'); await ate(B, '()=>__mopalu.PZ.T.my.y>=26'); await B.pg.keyboard.up('ArrowDown'); const y = await B.jogo(({T}) => T.my.y); await ate(A, '([i,y])=>__mopalu.PZ.REDE._.gente.get(i).y===y', [idb, y]);
  await B.jogo(({T}) => T.place(T.my, 22, 24)); await B.jogo(({P}) => P.phrases()); await toca(B, 'Vamos pescar?'); await ate(A, 'i=>__mopalu.PZ.REDE._.gente.get(i).sy==="Vamos pescar?"', idb); await A.foto('online-praca');
});
await caso('nome repetido: a tela pede outro e ele entra', async () => {
  const c = await abre(s.url); await c.cidade(); await c.jogo(({S}) => { S.P.name = 'ANA'; S.owner = 'JANA'; S.P.sleep = false; });
  await idade(c, '18 anos ou mais');
  for (const [velho, novo] of [['JANA', 'Clara 9'], ['ANA', 'nuvem']]) {
    await ate(c, `()=>document.querySelector('#nome').open&&document.querySelector('#nmi').value==='${velho}'&&document.querySelector('#nma').dataset.k==='dono'&&document.querySelector('#nmo').disabled`); await c.foto(`nome-${velho}`);
    await c.pg.fill('#nmi', velho === 'ANA' ? 'BETO' : 'JBETO'); await ate(c, "()=>document.querySelector('#nma').dataset.k==='dono'"); await c.pg.fill('#nmi', novo); await ate(c, "()=>document.querySelector('#nma').dataset.k==='livre'"); await c.pg.click('#nmo');
  }
  await ate(c, '()=>__mopalu.PZ.REDE.on()'); assert.deepEqual(await c.jogo(({S}) => [S.owner, S.P.name]), ['CLARA9', 'NUVEM']); assert.deepEqual(c.erros, []); await c.fechar(); await A.pg.waitForTimeout(300);
});
await caso('quem passou por aqui: a lista guarda quem saiu, e dá para denunciar', async () => {
  const c = await novo('CACO', 'M'), ic = await id(c); await c.jogo(({T}) => T.place(T.my, 24, 25)); await ate(A, 'i=>__mopalu.PZ.REDE.passaram().some(([q])=>q===i)', ic); await c.fechar(); await ate(A, 'i=>!__mopalu.PZ.REDE._.gente.has(i)', ic);
  await A.jogo(({P}) => P.REDE.passou()); await A.pg.waitForTimeout(80); await A.foto('online-passou'); assert.deepEqual(await A.jogo(({T}) => T.menu.opts.map(o => o[0]).slice(0, 2).sort()), ['BETO', 'CACO']);
  await toca(A, 'CACO'); assert.deepEqual(await A.jogo(({T}) => [T.menu.title, ['Onde ele está?', 'Pedir amizade', 'Bloquear', 'Denunciar'].map(n => T.menu.opts.some(o => o[0] === n))]), ['CACO', [false, false, true, true]]);
  await toca(A, 'Denunciar'); await A.jogo(({T, P}) => { T.menu.cur = 0; P.key('A'); }); for (let i = 0; i < 40; i++) { if ((await banco.q('SELECT 1 FROM denuncia WHERE contra = $1', [ic])).length) break; await A.pg.waitForTimeout(100); }
  assert.equal((await banco.q('SELECT 1 FROM denuncia WHERE contra = $1', [ic])).length, 1); assert.equal(await A.jogo(({P}, i) => P.REDE.passaram().some(([q]) => q === i), ic), false); await A.jogo(({T}) => T.shut());
});
await caso('bloqueado ou denunciado ainda por perto não volta à lista enquanto a resposta não chega', async () => {
  for (const [nome, bloqueia] of [['DUDU', true], ['EDU', false]]) {
    const c = await novo(nome, 'M'), ic = await id(c); await c.jogo(({T}) => T.place(T.my, 24, 25)); await ate(A, 'i=>__mopalu.PZ.REDE.passaram().some(([q])=>q===i)', ic);
    // Tudo no mesmo instante do navegador: a resposta do servidor ainda não entrou, a pessoa continua na praça e a lista olha de novo.
    const r = await A.jogo(({P, T}, [i, bloqueia]) => { const vai = n => { T.menu.cur = T.menu.opts.findIndex(o => o[0] === n); P.key('A'); }; P.REDE.perfil(i); vai(bloqueia ? 'Bloquear' : 'Denunciar'); if (bloqueia) vai('Bloquear'); else { T.menu.cur = 0; P.key('A'); }
      for (let k = 0; k < 60; k++) T.tick(.05); return [P.REDE._.gente.has(i), P.REDE.passaram().some(([q]) => q === i)]; }, [ic, bloqueia]);
    assert.deepEqual(r, [true, false], nome); await ate(A, 'i=>!__mopalu.PZ.REDE._.gente.has(i)', ic); await c.fechar();
  }
});
await caso('praça cheia: os nomes não se cobrem, e o de quem está mais perto aparece', async () => {
  const r = await A.jogo(({P, T}) => { const g = P.REDE._.gente, antes = new Set(g.keys()), b = [...g.values()][0]; for (let i = 0; i < 40; i++) { const id = 'zz' + i, p = {...b, id, eu: {...b.eu, n: 'PESSOA' + i}, px: T.my.px - 4 + i % 8, py: T.my.py - 2 + Math.floor(i / 8), esp: 'rua', syU: 0, rot: false}; g.set(id, p); }
    const todos = [...g.values()], d = p => Math.hypot(p.px - T.my.px, p.py - T.my.py), perto = todos.filter(p => p.esp === 'rua').sort((a, b) => d(a) - d(b))[0], l = P.REDE.rotulos(); let cobre = 0; for (const a of l) for (const c of l) if (a !== c && Math.abs(a[0] - c[0]) < (a[2] + c[2]) / 2 && Math.abs(a[1] - c[1]) < 26) cobre++;
    return {cobre, n: l.length, perto: !!perto.rot, antes: antes.size}; });
  await A.pg.waitForTimeout(120); await A.foto('online-praca-cheia'); await A.jogo(({P}) => { for (const k of [...P.REDE._.gente.keys()]) if (k.startsWith('zz')) P.REDE._.gente.delete(k); });
  assert.equal(r.cobre, 0); assert.ok(r.perto && r.n >= 6, JSON.stringify(r));
});
await caso('amizade pela tela', async () => {
  await ate(A, 'i=>{const p=__mopalu.PZ.REDE._.gente.get(i);return Math.hypot(p.px-23,p.py-24)<1.3}', idb); await A.jogo(({P}, i) => P.REDE.perfil(i), idb); await A.pg.waitForTimeout(80); await A.foto('online-perfil'); await toca(A, 'Pedir amizade');
  await ate(B, 'i=>__mopalu.PZ.REDE._.amigos.some(a=>a.id===i)', ida); await B.jogo(({P}, i) => P.REDE.perfil(i), ida); await toca(B, 'Aceitar amizade'); await ate(A, '()=>__mopalu.PZ.REDE._.amigos[0]?.ok');
});
await caso('visita: a campainha, a casa do outro e os dois se veem', async () => {
  await B.jogo(({P}, i) => P.REDE.perfil(i), ida); await toca(B, 'Tocar a campainha'); await ate(A, '()=>__mopalu.PZ.T.menu?.title==="Ding-dong!"'); await A.pg.waitForTimeout(80); await A.foto('online-campainha'); await toca(A, 'Deixar entrar'); await ate(B, '()=>__mopalu.PZ.T.scene?.room&&!__mopalu.PZ.T.scene.own');
  await ate(A, '()=>__mopalu.PZ.T.scene?.gs.some(g=>g.r.n==="BETO")'); assert.deepEqual(await B.jogo(({T}) => T.scene.KS), await A.jogo(({T}) => T.scene.KS));
  await A.jogo(({T}) => { T.scene.me.x -= 24; }); const x = await A.jogo(({T}) => Math.round(T.scene.me.x)); await ate(B, 'x=>Math.abs(__mopalu.PZ.T.scene.gs[0].x-x)<2', x); await B.foto('online-visita'); await A.jogo(({P}) => P.phrases()); await toca(A, 'Que fofo!'); await ate(B, '()=>__mopalu.PZ.T.scene.gs[0].sy==="Que fofo!"');
  await B.jogo(({P}) => P.key('C')); await toca(B, 'Ir embora'); await ate(A, '()=>!__mopalu.PZ.T.scene.gs.some(g=>g.r.j)'); await A.jogo(({T}) => { T.scene = null; }); assert.match(await B.jogo(({T}) => T.scene.lug), /^a\d+$/, 'sai no corredor da casa que visitou'); await B.jogo(({T}) => { T.scene = null; });
});
await caso('gostou da casa, convite aceito e conversa só entre maiores', async () => {
  // O voto só pesa com uns dias de conta (DEC-051).
  const idade = d => banco.q('UPDATE conta SET criada = now() - $2::interval WHERE id = $1', [idb, d]); await idade('4 days');
  await toca(B, 'Adorei!'); for (let k = 0; k < 20 && !(await banco.q("SELECT 1 FROM placar WHERE tipo = 'casa' AND conta = $1", [ida])).length; k++) await A.pg.waitForTimeout(100); assert.equal((await banco.q("SELECT pontos FROM placar WHERE tipo = 'casa' AND conta = $1", [ida])).length, 1); await idade('0 days');
  await A.jogo(({T}) => { T.shut(); T.scene = null; T.place(T.my, 14, 9); }); await A.pg.waitForTimeout(700); await A.jogo(({P}, i) => P.FEI.convida(i, () => {}), idb); await toca(A, 'Vamos pescar juntos?'); await ate(B, '()=>__mopalu.PZ.T.menu?.title==="ANA"'); await B.foto('feira-convite'); await toca(B, 'Tô indo!'); await ate(B, '()=>{const m=__mopalu.PZ.T.my;return !__mopalu.PZ.T.scene&&Math.abs(m.x-14)<4&&Math.abs(m.y-9)<4}');
  await B.jogo(({P, T}, i) => { T.shut(); P.REDE.perfil(i); }, ida); await toca(B, 'Escrever para ele'); await B.foto('feira-idade'); await toca(B, 'Tenho 18 anos ou mais'); await B.pg.waitForSelector('#ty', {state: 'visible'}); await B.pg.fill('#ty', 'oi'); await B.pg.press('#ty', 'Enter');
  assert.deepEqual((await banco.q('SELECT adulto FROM conta WHERE id = ANY($1) ORDER BY adulto', [[ida, idb]])).map(r => r.adulto), [false, true]); await B.jogo(({T}) => T.shut());
});
await caso('a feira: um vende, o outro compra, e a coisa muda de casa', async () => {
  for (const j of [A, B]) await j.jogo(({T, S}) => { T.shut(); T.scene = null; S.pts = 3000; S.pz.pan = {'Lambari': 4}; S.pz.fur.dado0 = 1; }); await ate(A, '()=>__mopalu.S.pz.cof.s===3000'); await ate(B, '()=>__mopalu.S.pz.cof.s===3000');
  await A.jogo(({P}) => P.FEI.menu()); await A.foto('feira-menu'); await toca(A, 'Vender'); await A.foto('feira-vender'); await toca(A, 'Dado gigante'); await A.pg.waitForTimeout(400); await A.foto('feira-preco'); await A.jogo(({P}) => P.key('A')); await ate(A, '()=>__mopalu.PZ.FEI&&!__mopalu.S.pz.fei.p'); assert.equal(await A.jogo(({S}) => S.pz.fur.dado0), undefined);
  const [n] = await banco.q("SELECT preco FROM negocio WHERE item = 'dado0'"); await B.jogo(({P}) => P.FEI.menu()); await toca(B, 'Ver o que tem'); await ate(B, '()=>__mopalu.PZ.T.menu?.title==="Feira dos jogadores"&&!!__mopalu.PZ.T.menu.tela'); await B.foto('feira-lista'); await toca(B, 'Dado gigante'); await B.pg.waitForTimeout(300); await B.foto('feira-oferta'); await toca(B, 'Comprar');
  await ate(B, '()=>__mopalu.S.pz.fur.dado0===2'); await ate(B, `()=>__mopalu.S.pts===${3000 - n.preco}`); await ate(A, `()=>__mopalu.S.pts===${3000 + n.preco - Math.floor(n.preco / 10)}`); await ate(B, '()=>true'); await B.pg.waitForTimeout(300); assert.equal((await banco.q("SELECT estado FROM negocio WHERE item = 'dado0'"))[0].estado, 'fim');
  // Pedido de ajuda: B pede peixe, A entrega da mochila.
  await B.jogo(({P, T}) => { T.shut(); P.FEI.menu(); }); await toca(B, 'Pedir ajuda'); await toca(B, 'Procuro uma coisa'); await toca(B, 'Lambari'); await toca(B, '3'); await B.foto('feira-pagar'); await B.jogo(({P}) => P.key('A')); await A.pg.waitForTimeout(900);
  await A.jogo(({P, T}) => { T.shut(); P.FEI.menu(); }); await toca(A, 'Ajudar alguém'); await ate(A, '()=>__mopalu.PZ.T.menu?.title==="Quem precisa de ajuda"'); await toca(A, 'Lambari'); await A.foto('feira-ajuda'); await toca(A, 'Ajudar'); await ate(A, '()=>__mopalu.S.pz.pan.Lambari===1&&!__mopalu.S.pz.fei.a'); await ate(B, '()=>__mopalu.S.pz.pan.Lambari===7');
});
await caso('peça rara em casa, campeões e tema da semana', async () => {
  await banco.q("INSERT INTO peca (item, num, achou, dono) VALUES ('dragaoj0', 1, $1, $1), ('raposa0', 17, $2, $1)", [ida, idb]); await A.jogo(({P}) => P.REDE.manda('vende', 9e8, 'raro', 9e8, 1)); await A.jogo(({P}) => P.FEI.R.raros([[1, 'dragaoj0', 1, 1, 'JANA', '25/12'], [2, 'raposa0', 17, 50, 'JBETO', '24/12']])); assert.deepEqual(await A.jogo(({S}) => [S.pz.fur.dragaoj0, S.pz.fur.raposa0]), [1, 1]);
  await A.jogo(({T, P}) => { T.shut(); P.FEI.menu(); }); await toca(A, 'Minhas peças raras'); await A.foto('feira-raras'); await A.jogo(({P}) => P.FEI.R.raros([])); assert.equal(await A.jogo(({S}) => S.pz.fur.dragaoj0), undefined, 'sem o servidor confirmar, não fica');
  await A.jogo(({P, T}) => { T.shut(); P.FEI.campeoes(); }); await ate(A, '()=>__mopalu.PZ.T.menu?.title==="Campeões do mês"'); await A.pg.waitForTimeout(400); await A.foto('feira-campeoes');
  await A.jogo(({P, T}) => { T.shut(); P.FEI.tema(); }); await toca(A, 'Inscrever a minha casa'); await ate(A, '()=>__mopalu.PZ.T.menu?.opts.some(o=>o[0]==="Atualizar a minha casa")'); await A.foto('feira-tema');
  await B.jogo(({P, T}) => { T.shut(); P.FEI.tema(); }); await toca(B, 'Ver as casas'); await toca(B, 'JANA'); await ate(B, '()=>__mopalu.PZ.T.scene?.room'); await B.pg.waitForTimeout(300); await B.foto('feira-vitrine'); await B.jogo(({P}) => P.key('C')); await toca(B, 'Ir embora'); await toca(B, 'Votar nela'); await ate(B, '()=>true'); await B.pg.waitForTimeout(300); assert.equal((await banco.q("SELECT 1 FROM voto WHERE chave LIKE 'tema:%' AND para = $1", [ida])).length, 1);
  await banco.q('DELETE FROM peca'); for (const j of [A, B]) await j.jogo(({T}) => { T.shut(); T.scene = null; });
});
await caso('o mesmo prédio para os dois: a porta, o corredor e o terraço', async () => {
  for (const j of [A, B]) await j.jogo(({S, P, T}, l) => { T.shut(); S.pz.lar = l; P.CASA.meus(); }, j === A ? {t: 'ap', n: 12, i: 5} : {t: 'ap', n: 12, i: 6});
  await ate(B, 'i=>__mopalu.PZ.PREDIO.porta(12,5).j?.id===i', ida); await ate(A, 'i=>__mopalu.PZ.PREDIO.porta(12,6).j?.id===i', idb);
  // A porta escolhida sem conexão já tinha dono: ganha outra, e o que pagou volta.
  await B.jogo(({S, P}) => { S.pts = 1000; P.LAR.flat(12, 4); }); await toca(B, 'Morar aqui'); await ate(B, '()=>__mopalu.S.pts===900'); await ate(A, 'i=>__mopalu.PZ.PREDIO.porta(12,4).j?.id===i', idb); await B.jogo(({T}) => T.shut());
  await B.jogo(({S}) => { S.pz.lar = {t: 'ap', n: 12, i: 5}; }); await ate(B, '()=>__mopalu.S.pz.lar.i===4'); assert.equal(await B.jogo(({S}) => S.pts), 900);
  // No corredor, os dois se veem andar e falar.
  await A.jogo(({P}) => P.PREDIO.hall(12)); await B.jogo(({P}) => P.PREDIO.hall(12, P.PREDIO.emFrente(4))); await ate(A, 'i=>__mopalu.PZ.REDE.dentro().some(p=>p.id===i)', idb); await ate(B, 'i=>__mopalu.PZ.REDE.dentro().some(p=>p.id===i)', ida); await A.jogo(({T, P}) => Object.assign(T.scene.me, P.PREDIO.emFrente(4), {x: P.PREDIO.emFrente(4).x + 24, y: 90}));
  await ate(B, 'i=>{const p=__mopalu.PZ.REDE.dentro().find(p=>p.id===i);return Math.abs(p.y-90)<2}', ida); await B.jogo(({P}) => P.phrases()); await toca(B, 'Que legal!'); await ate(A, 'i=>__mopalu.PZ.REDE.dentro().find(p=>p.id===i).sy==="Que legal!"', idb); await A.pg.waitForTimeout(200); await A.foto('predio-corredor');
  await A.jogo(({P}) => P.PREDIO.panel(12)); await toca(A, 'Procurar morador'); await A.pg.waitForTimeout(150); await A.pg.keyboard.type('jbeto'); await A.pg.keyboard.press('Enter'); await toca(A, 'Ir até lá'); await ate(A, '()=>__mopalu.PZ.T.scene?.lug==="a12"');
  // O terraço é de todos; quando o dono fecha, quem está lá desce.
  for (const j of [A, B]) await j.jogo(({P}) => P.TER.roof()); await ate(A, 'i=>__mopalu.PZ.REDE.dentro().some(p=>p.id===i)', idb); await A.pg.waitForTimeout(200); await A.foto('predio-terraco');
  await B.jogo(({T}) => { T.scene = null; T.place(T.my, 22, 24); }); await ate(A, '()=>__mopalu.PZ.REDE.dentro().length===0'); await A.jogo(({T}) => { T.scene = null; T.place(T.my, 23, 24); }); await ate(A, 'i=>__mopalu.PZ.REDE._.gente.has(i)', idb);
});
await caso('o dono da cobertura muda, abre o terraço e recebe visita no duplex', async () => {
  const c = await novo('REI', 'M', 'CHEFE'); await ate(c, '()=>__mopalu.PZ.REDE.dono&&__mopalu.S.pz.cobV===1'); await c.jogo(({P}) => P.LAR.oferta()); await c.pg.waitForTimeout(80); await c.foto('cobertura-sua'); await toca(c, 'Mudar para lá'); await toca(c, 'Ver a casa'); await ate(c, '()=>__mopalu.PZ.T.scene?.room'); assert.deepEqual(await c.jogo(({T}) => T.scene.KS), ['banho', 'estudio', 'escada', 'sala', 'fora']);
  await c.pg.waitForTimeout(200); await c.foto('cobertura-sala'); await c.jogo(({T}) => T.scene.troca()); assert.deepEqual(await c.jogo(({T}) => T.scene.KS), ['quarto2', 'banho2', 'escada2', 'quarto', 'fora2']); await c.pg.waitForTimeout(200); await c.foto('cobertura-em-cima');
  // O elevador particular sai no terraço; o dono fecha, e quem está lá desce.
  await c.jogo(({T, P}) => { T.scene.me.x += 44; T.scene.me.y = 70; P.key('A'); }); await ate(c, '()=>__mopalu.PZ.T.scene?.lug==="terraco"'); await B.jogo(({P}) => P.TER.roof()); await ate(c, 'i=>__mopalu.PZ.REDE.dentro().some(p=>p.id===i)', idb); await c.pg.waitForTimeout(200); await c.foto('cobertura-terraco');
  await c.jogo(({P}) => P.key('C')); await toca(c, 'Fechar o terraço'); await ate(B, '()=>__mopalu.PZ.T.scene?.lug==="saguao"'); assert.equal(await c.jogo(({T}) => T.scene.lug), 'terraco'); await B.jogo(({P}) => P.PREDIO.panel(0)); await B.pg.waitForTimeout(80); await B.foto('elevador'); await toca(B, 'Terraço'); await B.pg.waitForTimeout(300); assert.equal(await B.jogo(({T}) => T.scene.lug), 'saguao'); await c.jogo(({P}) => P.key('C')); await toca(c, 'Abrir o terraço');
  // Visita no duplex: os dois andares, com as mesmas peças, e um não vê o outro quando estão em andares diferentes.
  await banco.q('INSERT INTO amizade VALUES ($1, $2, true)', [idb, await id(c)]); for (const j of [c, B]) await j.jogo(({P, T}) => { T.shut(); T.scene = null; P.REDE.leave(); P.REDE.enter(); }); await ate(B, '()=>__mopalu.PZ.REDE._.amigos.some(a=>a.eu.j==="CHEFE"&&a.ok&&a.on)', null, 15000); await B.jogo(async ({P}, i) => P.REDE.perfil(i), await id(c)); await B.pg.waitForTimeout(80); await B.foto('cobertura-ficha'); await toca(B, 'Tocar a campainha'); await toca(c, 'Deixar entrar'); await ate(B, '()=>__mopalu.PZ.T.scene?.room&&!__mopalu.PZ.T.scene.own');
  assert.deepEqual(await B.jogo(({T}) => T.scene.KS), await c.jogo(({T}) => T.scene.KS)); await B.jogo(({T}) => T.scene.troca()); await ate(c, '()=>__mopalu.PZ.T.scene.gs.find(p=>p.r.j)?.an===1'); await B.pg.waitForTimeout(150); assert.deepEqual(c.erros, []); await B.jogo(({P}) => P.key('C')); await toca(B, 'Ir embora'); await ate(B, '()=>__mopalu.PZ.T.scene?.lug==="saguao"'); await B.jogo(({T}) => { T.scene = null; }); await c.fechar();
});
await caso('carta com presente', async () => {
  await A.jogo(({S}) => { S.pz.pan = {Tomate: 2}; }); await B.jogo(({S}) => { S.pz.pan = {}; }); await A.jogo(({P}, i) => P.REDE.perfil(i), idb); await toca(A, 'Mandar carta'); await toca(A, 'Adorei a sua visita!'); await toca(A, 'Tomate'); await ate(B, '()=>__mopalu.PZ.REDE._.cartas.length===1');
  await B.jogo(({P}) => P.REDE.menu()); await B.pg.waitForTimeout(80); await B.foto('online-menu'); await toca(B, 'Cartas'); await B.pg.waitForTimeout(80); await B.foto('online-carta'); await toca(B, 'Guardar'); assert.deepEqual(await B.jogo(({S}) => S.pz.pan), {Tomate: 1}); await ate(A, '()=>__mopalu.S.pz.pan.Tomate===1');
});
await caso('doar a casa e ela chegar mobiliada', async () => {
  const antes = await A.jogo(({S, P}) => { S.pz.casa = 1; S.pz.lar = {t: 'casa'}; P.CASA.meus(); return Object.values(S.pz.cs).reduce((n, c) => n + c.rm.length, 0); }); const tinha = await B.jogo(({S, P}) => { P.CASA.meus(); return Object.values(S.pz.fur).reduce((a, b) => a + b, 0); });
  await A.jogo(({P}, i) => P.REDE.perfil(i), idb); await toca(A, 'Doar a minha casa'); await toca(A, 'Doar de verdade'); await ate(A, '()=>__mopalu.PZ.T.menu?.title==="Casa doada!"'); assert.deepEqual(await A.jogo(({S}) => [S.pz.casa, S.pz.lar]), [0, null]); await A.jogo(({T}) => T.shut());
  await B.jogo(({T}) => T.shut()); await ate(B, '()=>__mopalu.PZ.REDE._.doa.length===1'); await B.jogo(({P}) => P.REDE.menu()); await toca(B, 'Uma casa de presente!'); await toca(B, 'Aceitar'); await ate(B, '()=>__mopalu.PZ.T.menu?.title==="Casa nova!"');
  const d = await B.jogo(({S}) => ({lar: S.pz.lar, casa: S.pz.casa, postos: Object.values(S.pz.cs).reduce((n, c) => n + c.rm.length, 0), fur: Object.values(S.pz.fur).reduce((a, b) => a + b, 0)})); assert.deepEqual(d.lar, {t: 'casa'}); assert.equal(d.postos, antes); assert.equal(d.fur, tinha + antes);
  await toca(B, 'Ver a casa'); await B.pg.waitForTimeout(300); await B.foto('online-casa'); await B.jogo(({T}) => { T.scene = null; }); await A.jogo(({S, P}) => { S.pz.lar = {t: 'ap', n: 2, i: 3}; P.CASA.meus(); });
});
await caso('a casa doada não se duplica se a conexão cai antes da resposta', async () => {
  const conta = async j => j.jogo(({S}) => Object.values(S.pz.fur).reduce((a, b) => a + b, 0)); await banco.q("UPDATE doacao SET criada = now() - interval '9 days', estado = 'fechada'");
  await A.jogo(({S, P}) => { S.pz.casa = 1; S.pz.lar = {t: 'casa'}; P.CASA.meus(); }); const tinha = await conta(A), postos = await A.jogo(({S}) => Object.values(S.pz.cs).reduce((n, c) => n + c.rm.length, 0));
  await A.jogo(({P}) => { P.REDE._.R.doou = () => {}; }); await A.jogo(({P}, i) => P.REDE.perfil(i), idb); await toca(A, 'Doar a minha casa'); await toca(A, 'Doar de verdade'); await ate(B, '()=>__mopalu.PZ.REDE._.doa.length===1'); assert.equal(await conta(A), tinha, 'a resposta se perdeu');
  await A.jogo(({P, T}) => { T.shut(); P.REDE.leave(); P.REDE.enter(); }); await ate(A, '()=>__mopalu.S.pz.lar===null'); assert.equal(await conta(A), tinha - postos); await B.jogo(({P}) => P.REDE.menu()); await toca(B, 'Uma casa de presente!'); await toca(B, 'Não, obrigado'); await ate(A, '()=>__mopalu.PZ.T.menu?.title==="A casa voltou!"'); assert.equal(await conta(A), tinha); await A.jogo(({T}) => T.shut()); await A.jogo(({S, P}) => { S.pz.lar = {t: 'ap', n: 2, i: 3}; P.CASA.meus(); });
});
await caso('uma venda com um acerto no ar não cria nem perde moeda', async () => {
  // O acerto 6 (-500) ainda voa quando chega a venda (+90) com o número 5; depois vem a resposta do 6.
  const r = await A.jogo(({P, S}) => { const R = P.REDE._.R, z = S.pz, antes = [S.pts, z.cof]; z.cof = {s: 3000, n: 5, p: {n: 6, d: -500}}; S.pts = 2500; R.cofre(3090, 5); const v = [S.pts, z.cof.p?.n]; R.cofre(2590, 6); v.push(S.pts, z.cof.p, z.cof.s); [S.pts, z.cof] = antes; return v; });
  assert.deepEqual(r, [2590, 6, 2590, null, 2590]);
});
await caso('casamento entre os dois', async () => {
  await B.pg.waitForTimeout(2300); await B.jogo(({P}, i) => P.REDE.perfil(i), ida); await toca(B, 'Pedir em casamento'); await toca(B, 'Fazer o pedido'); await toca(A, 'Sim, casar'); await ate(A, '()=>!!__mopalu.S.fam'); await ate(B, '()=>!!__mopalu.S.fam'); await A.pg.waitForTimeout(5000); await A.foto('online-casamento');
  assert.equal(await A.jogo(({S}) => S.par[0].mn), 'BETO'); assert.equal(await B.jogo(({S}) => S.par[0].mn), 'ANA'); await A.pg.waitForTimeout(6500); for (const j of [A, B]) { await j.pg.keyboard.press('a'); await j.pg.waitForTimeout(300); await j.jogo(({T}) => T.shut()); }
});
await caso('a conexão cai e volta sozinha', async () => { await B.pg.evaluate(() => { window.__w = WebSocket; }); await banco.q('SELECT 1'); await A.jogo(({P}) => P.REDE._.manda('nada')); await B.pg.context().setOffline(true); await B.jogo(({P}) => P.REDE.leave()); await B.jogo(({P}) => P.REDE.enter()); await B.pg.waitForTimeout(500); await B.pg.context().setOffline(false); await B.jogo(({P}) => P.REDE.liga()); await ate(B, '()=>__mopalu.PZ.REDE.on()', null, 30000); B.erros.length = 0; });
await caso('o código traz o bichinho para outro aparelho, e apagar apaga', async () => {
  await A.jogo(({P}) => P.REDE.menu()); await toca(A, 'Minha conta'); await toca(A, 'Ver o código'); await ate(A, '()=>__mopalu.PZ.T.menu?.title==="Código de recuperação"'); const cod = await A.jogo(({T}) => T.menu.cod); assert.match(cod, /^(\w{4}-){3}\w{4}$/); await A.foto('online-codigo'); await A.pg.waitForTimeout(500);
  const c = await abre(s.url); await c.cidade(); await c.jogo(({S}) => { S.owner = 'JCOD'; S.P.name = 'CODIGO'; }); await idade(c, '18 anos ou mais'); await ate(c, '()=>__mopalu.PZ.REDE.on()'); await c.jogo(({P}) => P.REDE.menu()); await toca(c, 'Minha conta'); await toca(c, 'Já tenho um código'); await c.pg.fill('#ty', cod.toLowerCase()); await c.foto('online-digitar'); await c.pg.press('#ty', 'Enter'); await ate(c, '()=>__mopalu.PZ.T.menu?.title==="Conta recuperada!"'); await toca(c, 'Ficar com o daqui'); await toca(c, 'Não'); await toca(c, 'Decidir depois'); await c.pg.waitForTimeout(2500); assert.match((await banco.q('SELECT jogo FROM conta WHERE id = $1', [ida]))[0].jogo, /"name":"ANA"/, 'decidir depois não apaga o guardado'); await c.jogo(({P}) => P.REDE.menu()); await toca(c, 'Minha conta'); await toca(c, 'Já tenho um código'); await c.pg.fill('#ty', cod); await c.pg.press('#ty', 'Enter'); await toca(c, 'Trazer o guardado');
  await ate(c, '()=>__mopalu.S.P.name==="ANA"&&__mopalu.ui.mode==="main"'); await ate(A, '()=>!__mopalu.PZ.REDE.on()'); await c.pg.click('#out'); await ate(c, '()=>__mopalu.PZ.REDE.on()'); await ate(c, '()=>__mopalu.PZ.REDE._.amigos[0]?.ok');
  await c.jogo(({P, T}) => { T.shut(); P.REDE.menu(); }); await toca(c, 'Minha conta'); await toca(c, 'Apagar minha conta'); await toca(c, 'Apagar'); await ate(c, '()=>!__mopalu.PZ.REDE._.conta'); assert.equal((await banco.q('SELECT 1 FROM conta WHERE id = $1', [ida])).length, 0); assert.equal(await c.jogo(({S}) => S.P.name), 'ANA', 'o bichinho fica'); assert.deepEqual(c.erros, []); await c.fechar();
});
await caso('um aplicativo só: as coisas de dono vêm da conta, em qualquer aparelho, e saem com ela', async () => {
  let s2 = await ligar({DATABASE_URL: banco.url, DONO: 'PATRAO'}); const porta = new URL(s2.url).port, troca = async DONO => { await s2.parar(); s2 = await ligar({DATABASE_URL: banco.url, DONO, PORT: porta}); };
  // O que ele vê: a marca, a casa dele, a cobertura na lista e as salas da chave.
  const ve = j => j.jogo(({P, T, S}) => { T.shut(); T.scene = null; P.NOV.lista(); const r = [P.REDE.dono, !!S.pz.lar?.cob]; T.menu.opts[0][1](); r.push(T.menu.opts.some(o => o[0] === 'A cobertura duplex')); P.NOV.salas(() => {}); T.menu.opts[0][1](); r.push(!T.menu || T.menu.opts.length > 1 || !!T.scene); T.shut(); T.scene = null; return r; });
  const SIM = [true, true, true, true], NAO = [false, false, false, false], muda = async j => { await ate(j, '()=>__mopalu.PZ.T.menu?.title==="A cobertura é sua!"', null, 30000); await toca(j, 'Mudar para lá'); await j.jogo(({T}) => { T.shut(); T.scene = null; }); };
  try {
    const x = await novo('MEL', 'F', 'PATRAO', s2.url); await ate(x, '()=>__mopalu.PZ.REDE.dono&&__mopalu.S.pz.cobV===1'); await x.jogo(({P}) => P.LAR.oferta()); await muda(x); assert.deepEqual(await ve(x), SIM, 'a conta do dono');
    // Quem não é o dono não vê nada, nem se escrever a marca no próprio aparelho.
    const y = await novo('ZECA', 'M', 'ZECAO', s2.url); assert.deepEqual(await ve(y), NAO, 'conta comum'); await y.jogo(({P}) => P.REDE.leave()); await y.pg.evaluate(() => { const c = JSON.parse(localStorage.getItem('mopalu-conta')); localStorage.setItem('mopalu-conta', JSON.stringify({...c, dono: 1})); }); await y.pg.reload(); await y.pg.waitForFunction(() => window.__mopalu); await y.pg.click('#out'); await ate(y, '()=>__mopalu.PZ.REDE.on()&&!__mopalu.PZ.REDE.dono'); assert.deepEqual(await ve(y), NAO, 'o servidor desmente');
    // Sem conexão vale a última resposta; Ficar sem internet não é sair da conta.
    await x.jogo(({P}) => P.REDE.menu()); await toca(x, 'Minha conta'); await toca(x, 'Ver o código'); await ate(x, '()=>__mopalu.PZ.T.menu?.cod'); const cod = await x.jogo(({T}) => T.menu.cod); await x.pg.waitForTimeout(400);
    await x.jogo(({P, T, S}) => { P.REDE.leave(); S.pz.net = 0; T.tick(.05); }); assert.deepEqual(await ve(x), SIM, 'sem conexão'); await x.jogo(({P, S}) => { S.pz.net = 1; P.REDE.enter(); }); await ate(x, '()=>__mopalu.PZ.REDE.on()');
    // Outro aparelho, com o código: as coisas de dono vão com a conta, e o de antes fica sem.
    const z = await abre(s2.url); await z.cidade(); assert.deepEqual(await ve(z), NAO, 'aparelho novo, sem a conta'); await z.jogo(({S}) => { S.owner = 'JAPAR'; S.P.name = 'APAR'; }); await idade(z, '18 anos ou mais'); await ate(z, '()=>__mopalu.PZ.REDE.on()'); await z.jogo(({P}) => P.REDE.menu()); await toca(z, 'Minha conta'); await toca(z, 'Já tenho um código'); await z.pg.fill('#ty', cod); await z.pg.press('#ty', 'Enter'); await toca(z, 'Trazer o guardado'); await ate(z, '()=>__mopalu.S.P.name==="MEL"&&__mopalu.ui.mode==="main"'); await z.pg.click('#out'); await ate(z, '()=>__mopalu.PZ.REDE.on()&&__mopalu.PZ.REDE.dono');
    assert.deepEqual(await ve(z), SIM, 'o segundo aparelho'); await ate(x, '()=>!__mopalu.PZ.REDE.dono&&!__mopalu.S.pz.lar.cob'); assert.deepEqual(await ve(x), NAO, 'o aparelho de antes');
    // Trocar a DONO tira tudo; voltar atrás oferece de novo.
    await troca('OUTRA'); await ate(z, '()=>__mopalu.PZ.REDE.on()&&!__mopalu.PZ.REDE.dono', null, 40000); assert.deepEqual(await ve(z), NAO, 'outra DONO'); await z.jogo(({S}) => { S.pz.cobV = 1; /* o jogo salvo de quem já tinha visto a oferta */ }); await troca('PATRAO'); await muda(z); assert.deepEqual(await ve(z), SIM, 'a DONO de volta');
    // Apagar a conta tira.
    await z.jogo(({P}) => P.REDE.menu()); await toca(z, 'Minha conta'); await toca(z, 'Apagar minha conta'); await toca(z, 'Apagar'); await ate(z, '()=>!__mopalu.PZ.REDE._.conta&&!__mopalu.S.pz.lar.cob'); assert.deepEqual(await ve(z), NAO, 'sem a conta');
    for (const j of [x, y, z]) await j.fechar();
  } finally { await s2.parar(); }
});
await caso('o modo criativo com o servidor: o nome, o sexo, a compra, a marca forjada e a DONO trocada', async () => {
  let s3 = await ligar({DATABASE_URL: banco.url, DONO: 'DUDU', DONO_BICHO: 'AMORA'}); const porta = new URL(s3.url).port, troca = async (DONO, DONO_BICHO) => { await s3.parar(); s3 = await ligar({DATABASE_URL: banco.url, DONO, DONO_BICHO, PORT: porta}); };
  const saldo = async j => (await banco.q('SELECT saldo FROM cofre WHERE conta = $1', [await id(j)]))[0]?.saldo;
  try {
    // Entrou com um macho de outro nome: ao reconhecer a conta, o jogo acerta os dois, e o resto fica.
    const x = await novo('TICOTICO', 'M', 'DUDU', s3.url); await ate(x, '()=>__mopalu.PZ.REDE.dono&&__mopalu.S.P.name==="AMORA"&&__mopalu.S.P.g==="F"&&__mopalu.S.P.f==="s1"'); const ix = await id(x);
    for (let k = 0; ; k++) { const [c] = await banco.q('SELECT eu FROM conta WHERE id = $1', [ix]), n = await banco.q("SELECT nome FROM nome WHERE tipo = 'p' AND conta = $1", [ix]); if (n[0].nome === 'AMORA') break; assert.ok(k < 80, JSON.stringify([c, n])); await x.pg.waitForTimeout(100); }
    await ate(x, '()=>__mopalu.S.pz.cof?.s>=3000&&!__mopalu.S.pz.cof.p'); await x.jogo(({T, S, P}) => { T.shut(); S.pz.cobV = 1; P.NOV.obras(); }); await toca(x, 'Sala de banho');
    // O saldo se compara logo antes e logo depois do toque: uma tarefa do dia pode pagar moedas no meio do teste.
    const [antes, depois, obra] = await x.jogo(({T, S}) => { const a = S.pts; T.menu.opts.find(o => o[0] === 'Começar a obra')[1](); return [a, S.pts, S.pz.obra]; }); assert.deepEqual([depois, obra.k, obra.g], [antes, 'spa', 1]); await x.pg.waitForTimeout(500); assert.ok(await saldo(x) >= 3000);
    // A marca forjada: sem conexão vale só ali; na entrada o servidor desmente, e nada entrou no cofre.
    const y = await novo('ZIZI', 'M', 'ZIZAO', s3.url); await ate(y, '()=>__mopalu.S.pz.cof?.s>=3000&&!__mopalu.S.pz.cof.p'); await y.jogo(({P}) => P.REDE.leave()); await y.pg.evaluate(() => { const c = JSON.parse(localStorage.getItem('mopalu-conta')); localStorage.setItem('mopalu-conta', JSON.stringify({...c, dono: 1, bicho: 'AMORA'})); }); await y.pg.reload(); await y.pg.waitForFunction(() => window.__mopalu?.S.P.name === 'AMORA'); await y.pg.click('#out');
    await ate(y, "()=>document.querySelector('#nome').open&&!__mopalu.PZ.REDE.dono"); await y.pg.fill('#nmi', 'ZIZI'); await ate(y, "()=>!document.querySelector('#nmo').disabled"); await y.pg.click('#nmo'); await ate(y, '()=>__mopalu.PZ.REDE.on()&&__mopalu.S.pz.cof?.s!=null&&!__mopalu.S.pz.cof.p'); { const v = await saldo(y); assert.ok(v >= 3000 && v < 3600, 'só o que ele ganhou jogando: ' + v); } assert.equal(await y.jogo(({D}) => D.PZ.REDE.dono), false); await y.fechar();
    // A DONO trocada: o jogo volta ao normal com o saldo guardado, e o nome, que agora é do outro dono, é trocado. De volta, volta tudo.
    await troca('OUTRA', 'AMORA'); await ate(x, "()=>document.querySelector('#nome').open&&!__mopalu.PZ.REDE.dono", null, 60000); await x.pg.fill('#nmi', 'LILA'); await ate(x, "()=>!document.querySelector('#nmo').disabled"); await x.pg.click('#nmo'); await ate(x, '()=>__mopalu.PZ.REDE.on()&&__mopalu.S.pz.cof?.s!=null', null, 40000);
    const n = await x.jogo(({S}) => [S.pts === S.pz.cof.s && S.pts >= 3000 && S.pts < 5000, S.P.hu, S.P.ha, S.P.name]); assert.deepEqual(n, [true, 6, 5, 'LILA']);
    await troca('DUDU', 'AMORA'); await ate(x, '()=>__mopalu.PZ.REDE.on()&&__mopalu.PZ.REDE.dono&&__mopalu.S.P.name==="AMORA"', null, 60000); /* o pedido que cai no meio da troca de servidor volta sem os cabeçalhos dele */ assert.deepEqual(x.erros.filter(e => !/WebSocket|Failed to load|CORS policy/.test(e)), []); await x.fechar();
  } finally { await s3.parar(); }
});
await caso('opinião e página de privacidade nos 8 idiomas', async () => {
  await B.jogo(({P, T}) => { T.shut(); P.REDE.opina(); }); await B.pg.fill('#ty', 'Gostei do gato'); await B.pg.press('#ty', 'Enter'); await B.pg.waitForTimeout(400); assert.equal((await banco.q('SELECT texto FROM opiniao'))[0].texto, 'Gostei do gato');
  const pg = await B.pg.context().newPage(), er = []; pg.on('pageerror', e => er.push(e.message)); pg.on('console', m => m.type() === 'error' && er.push(m.text())); await pg.goto(s.url + '/privacidade.html'); for (const l of ['en', 'es', 'fr', 'de', 'it', 'nl', 'pl', 'pt']) { await pg.selectOption('#lang', l); assert.equal(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, l); if (l !== 'pt') assert.ok(!(await pg.textContent('main')).includes('bichinho'), l); }
  await pg.fill('#cod', 'AAAA-AAAA-AAAA-AAAA'); await pg.click('#apaga button'); await pg.click('#apaga button'); await pg.waitForFunction(() => document.querySelector('#fim').textContent.startsWith('Esse código')); assert.deepEqual(er.filter(e => !/404/.test(e)), []); if (process.env.CAPTURAS) await pg.screenshot({path: `${process.env.CAPTURAS}/privacidade.png`});
});
await caso('o jogo que volta do backup entra com outra conta e não passa por cima da guardada', async () => {
  const c = await abre(s.url); await c.cidade(); await c.jogo(({S}) => { S.pts = 1000; S.owner = 'JCOPIA'; S.P.name = 'COPIA'; }); await idade(c, '18 anos ou mais'); await ate(c, '()=>__mopalu.PZ.REDE.on()'); const quem = await id(c); await c.jogo(({P}) => P.REDE.leave()); await c.pg.waitForTimeout(300); await banco.q("UPDATE conta SET jogo = '{\"novo\":1}' WHERE id = $1", [quem]);
  // Como o Copia.kt faz: sem a chave da conta e com a marca. O nome é da conta antiga: a tela do nome manda usar o código.
  await c.pg.evaluate(() => { dispatchEvent(new Event('pagehide')); localStorage.removeItem('mopalu-conta'); localStorage.setItem('mopalu-backup', '1'); }); await c.pg.reload(); await c.pg.waitForFunction(() => window.__mopalu); await c.pg.click('#out'); await ate(c, "()=>document.querySelector('#nome').open&&!document.querySelector('#nmc').hidden"); await c.pg.click('#nms');
  await ate(c, '()=>__mopalu.S.pz.par==="nome"'); await c.pg.waitForTimeout(600); assert.equal(await c.jogo(({P}) => P.REDE._.st), 'off', 'sem nome, não fica tentando'); assert.equal((await banco.q('SELECT jogo FROM conta WHERE id = $1', [quem]))[0].jogo, '{"novo":1}');
  await c.jogo(({P}) => P.REDE.menu()); await toca(c, 'Escolher outro nome'); await ate(c, "()=>document.querySelector('#nome').open"); await c.pg.fill('#nmi', 'JOUTRA'); await ate(c, "()=>!document.querySelector('#nmo').disabled"); await c.pg.click('#nmo'); await ate(c, "()=>document.querySelector('#nome').open&&document.querySelector('#nmi').value==='COPIA'"); await c.pg.fill('#nmi', 'OUTRA'); await ate(c, "()=>!document.querySelector('#nmo').disabled"); await c.pg.click('#nmo'); await ate(c, '()=>__mopalu.PZ.REDE.on()'); assert.notEqual(await id(c), quem); await c.fechar();
});
await caso('com menos de 18: o contato nasce desligado, e só a senha do responsável liga', async () => {
  const c = await abre(s.url); await c.cidade(); await c.jogo(({S, T}) => { S.owner = 'JMENOR'; S.P.name = 'MENOR'; T.shut(); }); const senha = async v => { await c.pg.waitForFunction(() => document.activeElement?.tagName === 'INPUT'); await c.pg.keyboard.type(v); await c.pg.keyboard.press('Enter'); };
  await idade(c, 'Menos de 13 anos'); assert.equal(await c.jogo(({S}) => S.pz.net), 0);
  await toca(c, 'Certo'); await c.jogo(({P}) => P.REDE.menu()); assert.equal(await c.jogo(({T}) => T.menu.lines[0]), 'O online é a partir dos 13 anos.'); await toca(c, 'Área do responsável'); await toca(c, 'Sou o responsável'); await senha('1234'); await toca(c, 'Trocar a idade'); await toca(c, 'De 13 a 17 anos'); await ate(c, '()=>__mopalu.PZ.REDE.on()');
  await c.jogo(({P, T}) => { T.shut(); P.REDE.perfil([...P.REDE._.gente.keys()][0]); }); assert.ok(await c.jogo(({T}) => !T.menu || T.menu.opts.some(o => o[0] === 'O contato está desligado') && !T.menu.opts.some(o => /Frases|amizade/.test(o[0]))));
  const area = () => c.jogo(({P, T}) => { T.shut(); P.REDE.menu(); }).then(() => toca(c, 'Área do responsável')).then(() => toca(c, 'Digitar a senha')); await area(); await senha('9999'); assert.equal(await c.jogo(({S}) => S.pz.resp.ct), 0); await toca(c, 'Digitar a senha'); await senha('1234'); await toca(c, 'Ligar o contato'); await toca(c, 'Eu autorizo'); assert.equal(await c.jogo(({S}) => S.pz.resp.ct), 1);
  await c.pg.evaluate(() => MopaluIdade(18)); assert.equal(await c.jogo(({S}) => S.pz.faixa), 13, 'a loja não aumenta a idade'); await c.jogo(({S}) => { S.pz.faixa = 18; }); await c.pg.evaluate(() => MopaluIdade(13)); assert.equal(await c.jogo(({S}) => S.pz.faixa), 13, 'a loja protege mais'); await ate(c, '()=>__mopalu.PZ.REDE.on()'); await area(); await senha('1234');
  await toca(c, 'Pronto'); await toca(c, 'Área do responsável'); await toca(c, 'Esqueci a senha'); await toca(c, 'Começar de novo'); assert.deepEqual(await c.jogo(({S, T}) => [S.pz.resp.ct, T.menu.opts.map(o => o[0]).join()]), [0, 'Voltar'], 'a área fecha por um dia');
  await c.jogo(({S}) => { S.pz.resp.lim = 30; S.pz.resp.m = 30; }); await ate(c, '()=>!__mopalu.PZ.REDE.on()'); await c.pg.waitForTimeout(300); assert.equal(await c.jogo(({P}) => { P.REDE.liga(); return P.REDE._.st; }), 'off', 'acabou o tempo de hoje'); assert.equal(c.erros.filter(e => !/WebSocket/.test(e)).length, 0); await c.fechar();
});
// Chega à cidade como o jogador: pelo botão, sem fechar nenhuma tela.
const chega = async (c, f = 'Astro', antes = () => {}) => { await c.pg.evaluate(q => [...document.querySelectorAll('#cast button')].find(b => b.textContent === q).click(), f); await c.jogo(({D, P, S}) => { S.t = Date.UTC(2026, 11, 22, 14); P.lab.h = 14; P.lab.rain = false; D.bulk(false); }); await c.jogo(antes); await c.pg.click('#out'); await ate(c, '()=>__mopalu.ui.mode==="praca"'); };
const volta = async c => { await c.jogo(({D}) => D.go('main', {ic: 0})); await ate(c, '()=>!__mopalu.PZ.on'); await ate(c, '()=>!document.body.classList.contains("pz")'); await c.pg.click('#out'); await ate(c, '()=>__mopalu.PZ.on&&document.body.classList.contains("pz")'); };
const titulo = c => c.jogo(({T}) => T.menu?.title ?? null);
await caso('a primeira chegada: uma tela só, a idade não se pula, e um toque põe no online', async () => {
  const c = await abre(s.url); await chega(c, 'Astro', ({S}) => { S.owner = 'JPRIMA'; S.P.name = 'PRIMA'; }); await ate(c, PERG);
  assert.deepEqual(await c.jogo(({T}) => T.menu.opts.map(o => o[0])), ['18 anos ou mais', 'De 13 a 17 anos', 'Menos de 13 anos', 'Regras e privacidade']);
  for (const k of ['A', 'A', 'B', 'C']) { await c.jogo(({P}, q) => P.key(q), k); assert.equal(await titulo(c), 'Qual é a sua idade?', k); }
  await c.jogo(({P}) => { P.mainMenu(); P.phrases(); P.select(); }); assert.equal(await titulo(c), 'Qual é a sua idade?', 'a cidade espera a idade'); assert.equal(await c.jogo(({S, T}) => S.pz.faixa || T.menu.cur), -1, 'o A sem escolher não responde'); assert.equal(await c.jogo(({P}) => P.REDE._.conta), null, 'sem idade, sem conta');
  // O aplicativo abre a página fora dele e o jogo fica onde está: aqui, o pedido volta sem página.
  await c.pg.route('**/privacidade.html', r => r.fulfill({status: 204})); const [vai] = await Promise.all([c.pg.waitForRequest('**/privacidade.html'), toca(c, 'Regras e privacidade')]); assert.equal(vai.url(), s.url + '/privacidade.html'); assert.equal(await titulo(c), 'Qual é a sua idade?', 'volta a ela');
  // Voltou ao aparelho sem responder: a pergunta está lá na próxima chegada.
  await c.pg.click('#bhome'); await ate(c, '()=>!__mopalu.PZ.on'); await c.pg.click('#out'); await idade(c, '18 anos ou mais'); await ate(c, '()=>__mopalu.PZ.REDE.on()'); await ate(c, '()=>__mopalu.PZ.T.menu?.title==="Boas-vindas à cidade!"'); await c.jogo(({T}) => T.shut()); await c.pg.waitForTimeout(200); await c.foto('online-sinal');
  await volta(c); await ate(c, '()=>__mopalu.PZ.REDE.on()'); assert.equal(await titulo(c), null, 'depois, entra sem perguntar'); await c.jogo(({P}) => P.REDE.menu()); assert.ok(!(await c.jogo(({T}) => T.menu.opts.map(o => o[0]).join())).includes('do online')); assert.deepEqual(c.erros, []); await c.fechar();
});
await caso('quem já jogava: quem tinha saído volta sem pergunta, e quem nunca escolheu é perguntado uma vez', async () => {
  const c = await abre(s.url); await chega(c, 'Astro', ({S}) => { S.owner = 'JVELHO'; S.P.name = 'VELHO'; }); await ate(c, PERG); await c.jogo(({D}) => D.go('main', {ic: 0})); await ate(c, '()=>!__mopalu.PZ.on');
  await c.jogo(({S}) => { S.pz.net = 0; S.pz.faixa = 18; delete S.pz.par; S.pz.wel = 1; }); await c.pg.click('#out'); await ate(c, '()=>__mopalu.PZ.REDE.on()&&__mopalu.S.pz.par===""'); assert.equal(await titulo(c), null);
  await c.jogo(({D}) => D.go('main', {ic: 0})); await ate(c, '()=>!__mopalu.PZ.on'); await c.jogo(({S}) => { S.pz.faixa = 0; S.pz.net = 0; }); await c.pg.click('#out'); await idade(c, 'De 13 a 17 anos'); await ate(c, '()=>__mopalu.PZ.REDE.on()'); assert.equal(await c.jogo(({P}) => P.REDE.contato()), false, 'de 13 a 17, sem contato'); assert.equal(await titulo(c), null);
  await volta(c); await ate(c, '()=>__mopalu.PZ.REDE.on()'); assert.equal(await titulo(c), null);
  // Menos de 13: fora do online, e a pergunta não volta sozinha.
  await c.jogo(({D}) => D.go('main', {ic: 0})); await ate(c, '()=>!__mopalu.PZ.on'); await c.jogo(({S}) => { S.pz.faixa = 0; }); await c.pg.click('#out'); await idade(c, 'Menos de 13 anos'); await toca(c, 'Certo'); await volta(c); await c.pg.waitForTimeout(1500); assert.deepEqual([await titulo(c), await c.jogo(({P, S}) => [P.REDE._.st, S.pz.net])], [null, ['off', 0]]); assert.deepEqual(c.erros, []); await c.fechar();
});
await caso('sem servidor não há pergunta; ele volta, e a pergunta e o online vêm sozinhos no meio do passeio', async () => {
  const c = await abre(s.url); await c.pg.context().setOffline(true); await chega(c, 'Astro', ({S}) => { S.owner = 'JSEMNET'; S.P.name = 'SEMNET'; }); await ate(c, '()=>__mopalu.PZ.REDE.ha===false&&__mopalu.PZ.T.menu?.title==="Boas-vindas à cidade!"'); await c.jogo(({T}) => T.shut()); const y = await c.jogo(({T}) => T.my.y); await c.pg.keyboard.down('ArrowDown'); await ate(c, 'y=>__mopalu.PZ.T.my.y>y', y); assert.equal(await titulo(c), null);
  // Andando não aparece; parou, aparece.
  await c.pg.context().setOffline(false); await ate(c, '()=>__mopalu.PZ.REDE.ha'); if (await c.jogo(({T}) => T.padOn)) assert.equal(await titulo(c), null, 'espera ele parar'); await c.pg.keyboard.up('ArrowDown'); await idade(c, '18 anos ou mais'); await ate(c, '()=>__mopalu.PZ.REDE.on()');
  await c.jogo(({P}) => P.REDE.leave()); await c.pg.context().setOffline(true); await c.jogo(({P}) => P.REDE.enter()); await c.pg.waitForTimeout(400); assert.equal(await c.jogo(({P}) => P.REDE.on()), false); await c.pg.context().setOffline(false); await ate(c, '()=>__mopalu.PZ.REDE.on()', null, 30000); await c.fechar();
});
await caso('a mesma conta em dois aparelhos: um sai, não fica brigando, e volta quando a pessoa quer', async () => {
  const x = await novo('DOIS', 'M'), y = await abre(s.url), cta = await x.pg.evaluate(() => localStorage.getItem('mopalu-conta')); await y.pg.evaluate(v => localStorage.setItem('mopalu-conta', v), cta); await y.pg.reload(); await y.pg.waitForFunction(() => window.__mopalu); await y.cidade(); await y.jogo(({S}) => { S.owner = 'JDOIS'; S.P.name = 'DOIS'; }); await idade(y, '18 anos ou mais'); await ate(y, '()=>__mopalu.PZ.REDE.on()'); await ate(x, '()=>__mopalu.S.pz.par==="outro"');
  await x.pg.waitForTimeout(5000); assert.deepEqual([await x.jogo(({P}) => P.REDE._.st), await y.jogo(({P}) => P.REDE.on())], ['off', true], 'ninguém derruba ninguém'); await x.jogo(({P}) => { P.leave(); P.enter(true); }); await x.pg.waitForTimeout(600); assert.equal(await x.jogo(({P}) => P.REDE._.st), 'off', 'saiu sozinho: não toma a conta');
  // O mesmo com o jogo recém-aberto, sem lembrar de nada: o servidor recusa o passeio sozinho.
  await x.jogo(({P, S}) => { P.leave(); S.pz.par = ''; S.pz.net = 1; P.enter(true); }); await x.pg.waitForTimeout(1500); assert.deepEqual([await x.jogo(({P}) => P.REDE._.st), await y.jogo(({P}) => P.REDE.on())], ['off', true], 'o passeio sozinho não toma a conta'); await x.jogo(({P}) => P.leave()); await x.jogo(({P, S}) => { S.pz.par = 'outro'; P.enter(true); });
  await ate(x, '()=>__mopalu.PZ.REDE._.st==="off"'); await x.jogo(({P, T}) => { P.leave(); P.enter(); T.shut(); }); await ate(x, '()=>__mopalu.PZ.REDE.on()'); await ate(y, '()=>__mopalu.S.pz.par==="outro"'); await y.jogo(({P}) => P.REDE.menu()); await toca(y, 'Jogar online aqui'); await ate(y, '()=>__mopalu.PZ.REDE.on()'); await ate(x, '()=>__mopalu.S.pz.par==="outro"');
  // No passeio sozinho, pegar o controle traz a conta de volta.
  await x.jogo(({P}) => { P.leave(); P.enter(true); }); await x.pg.waitForTimeout(400); assert.equal(await x.jogo(({P}) => P.REDE._.st), 'off'); await x.jogo(({P}) => P.key('C')); await ate(x, '()=>__mopalu.PZ.REDE.on()'); await ate(y, '()=>__mopalu.S.pz.par==="outro"'); await volta(y); await ate(y, '()=>__mopalu.PZ.REDE.on()'); await x.fechar();
  // Apagar a conta: nenhuma nasce enquanto ele fica na cidade; na próxima ida, nasce outra.
  const antes = (await banco.q('SELECT count(*)::int AS n FROM conta'))[0].n; await y.jogo(({P, T}) => { T.shut(); P.REDE.menu(); }); await toca(y, 'Minha conta'); await toca(y, 'Apagar minha conta'); await toca(y, 'Apagar'); await toca(y, 'Certo'); await y.pg.waitForTimeout(3000); assert.deepEqual([(await banco.q('SELECT count(*)::int AS n FROM conta'))[0].n, await y.jogo(({P}) => [P.REDE._.st, P.REDE._.conta])], [antes - 1, ['off', null]]);
  await volta(y); await ate(y, '()=>__mopalu.PZ.REDE.on()'); assert.notEqual(await id(y), JSON.parse(cta).id); await y.fechar();
});
// Um servidor à parte: o limite de códigos por hora é por rede, e os casos de antes já gastaram o deste.
const s5 = await ligar({DATABASE_URL: banco.url});
// Uma conta de 18 anos, com o código dela, para os casos do código.
const comCodigo = async (nome, resp, url = s5.url) => { const v = await novo(nome, 'M', 'J' + nome, url); if (resp) await v.jogo(({S}, r) => { S.pz.faixa = 13; S.pz.resp = r; }, resp); await v.jogo(({P}) => P.REDE.menu()); await toca(v, 'Minha conta'); await toca(v, 'Ver o código'); await ate(v, '()=>__mopalu.PZ.T.menu?.cod'); const cod = await v.jogo(({T}) => T.menu.cod); await v.pg.waitForTimeout(500); await v.fechar(); return cod; };
const poeCodigo = async (c, cod) => { await c.jogo(({P, T}) => { T.shut(); P.REDE.menu(); }); if (await c.jogo(({P}) => P.REDE.on())) await toca(c, 'Minha conta'); await toca(c, 'Já tenho um código'); await c.pg.fill('#ty', cod); await c.pg.press('#ty', 'Enter'); await ate(c, '()=>__mopalu.PZ.T.menu?.title==="Conta recuperada!"'); };
await caso('o código de recuperação não aumenta a idade', async () => {
  const cod = await comCodigo('GRANDE');
  for (const [f, qual] of [[12, 'Menos de 13 anos'], [13, 'De 13 a 17 anos']]) {
    const c = await abre(s5.url); await c.cidade(); await c.jogo(({S}, n) => { S.owner = 'JPEQ' + n; S.P.name = 'PEQ' + n; }, f); await idade(c, qual); if (f === 13) { await ate(c, '()=>__mopalu.PZ.REDE.on()'); await c.jogo(({S}) => { S.pz.resp = {s: 'abc', ct: 0, lim: 60, d: 0, m: 0}; }); }
    await poeCodigo(c, cod); await toca(c, 'Trazer o guardado'); await ate(c, '()=>__mopalu.S.P.name==="GRANDE"'); assert.deepEqual(await c.jogo(({S, P}) => [S.pz.faixa, P.REDE.contato()]), [f, false]);
    await c.pg.click('#out'); if (f === 12) { await c.pg.waitForTimeout(1200); assert.deepEqual(await c.jogo(({S, P}) => [P.REDE._.st, S.pz.net, S.pz.faixa]), ['off', 0, 12]); } else { await ate(c, '()=>__mopalu.PZ.REDE.on()'); assert.deepEqual(await c.jogo(({S}) => [S.pz.resp.s, S.pz.resp.lim, S.pz.resp.ct]), ['abc', 60, 0], 'o responsável daqui'); } assert.deepEqual(c.erros, []); await c.fechar();
  }
  // O contrário: aqui 18, e o jogo guardado é de 13 com contato liberado. Fica 13, com o responsável de lá.
  const cod2 = await comCodigo('MEDIO', {s: 'xyz', ct: 1, lim: 0, d: 0, m: 0}), c = await abre(s5.url); await c.cidade(); await c.jogo(({S}) => { S.owner = 'JADULTO'; S.P.name = 'ADULTO'; }); await idade(c, '18 anos ou mais'); await ate(c, '()=>__mopalu.PZ.REDE.on()'); await poeCodigo(c, cod2); await toca(c, 'Trazer o guardado'); await ate(c, '()=>__mopalu.S.P.name==="MEDIO"'); assert.deepEqual(await c.jogo(({S}) => [S.pz.faixa, S.pz.resp.s]), [13, 'xyz']); await c.fechar();
});
await caso('fechar o jogo na escolha do código: ela volta na chegada, e a cópia volta a subir', async () => {
  const cod = await comCodigo('ANTIGO'), c = await abre(s5.url); await c.cidade(); await c.jogo(({S}) => { S.owner = 'JRECENTE'; S.P.name = 'RECENTE'; }); await idade(c, '18 anos ou mais'); await ate(c, '()=>__mopalu.PZ.REDE.on()'); await poeCodigo(c, cod); const cta = await id(c), guardado = async () => (await banco.q('SELECT jogo FROM conta WHERE id = $1', [cta]))[0].jogo;
  await c.pg.reload(); await c.pg.waitForFunction(() => window.__mopalu); await c.pg.click('#out'); await ate(c, '()=>__mopalu.PZ.T.menu?.title==="Conta recuperada!"'); assert.deepEqual(await c.jogo(({P, S}) => [P.REDE._.st, S.pz.par]), ['off', 'codigo']); await toca(c, 'Decidir depois'); await c.pg.waitForTimeout(800); assert.equal(await titulo(c), null, 'uma vez por chegada'); assert.match(await guardado(), /"name":"ANTIGO"/);
  await c.jogo(({P}) => P.REDE.menu()); assert.equal(await c.jogo(({T}) => T.menu.lines[0]), 'Falta escolher o bichinho.'); await toca(c, 'Escolher'); await toca(c, 'Decidir depois'); await volta(c); await toca(c, 'Ficar com o daqui'); await toca(c, 'Apagar o guardado'); await ate(c, '()=>__mopalu.PZ.REDE.on()'); assert.equal(await id(c), cta);
  for (let k = 0; !/"name":"RECENTE"/.test(await guardado()); k++) { assert.ok(k < 60, 'a cópia sobe'); await c.pg.waitForTimeout(100); } assert.equal(await c.jogo(({P}) => P.REDE._.conta.dec), undefined); assert.deepEqual(c.erros, []); await c.fechar();
});
await s5.parar();
await caso('usar outro código: a conta do dono e a que tem código mantêm os nomes, e a senha esquecida continua valendo', async () => {
  const s6 = await ligar({DATABASE_URL: banco.url, DONO: 'SENHOR', DONO_BICHO: 'DALIA'}), nomes = async i => (await banco.q('SELECT tipo, nome FROM nome WHERE conta = $1 ORDER BY tipo', [i])).map(r => r.nome).join();
  const solta = c => c.pg.evaluate(async () => { const k = JSON.parse(localStorage.getItem('mopalu-conta')); return (await fetch(window.MOPALU_SERVIDOR + '/api/nome', {method: 'DELETE', headers: {Authorization: `Bearer ${k.id}.${k.chave}`}})).status; });
  const codigo = async c => { await c.jogo(({P, T}) => { T.shut(); P.REDE.menu(); }); await toca(c, 'Minha conta'); await toca(c, 'Ver o código'); await ate(c, '()=>__mopalu.PZ.T.menu?.cod'); const v = await c.jogo(({T}) => T.menu.cod); await c.pg.waitForTimeout(500); return v; };
  const fica = async c => { await toca(c, 'Ficar com o daqui'); await toca(c, 'Apagar o guardado'); };
  try {
    const a = await novo('QUALQUER', 'M', 'SENHOR', s6.url); await ate(a, '()=>__mopalu.PZ.REDE.dono&&__mopalu.S.P.name==="DALIA"'); const ia = await id(a); for (let k = 0; await nomes(ia) !== 'SENHOR,DALIA'; k++) { assert.ok(k < 80); await a.pg.waitForTimeout(100); }
    // Mesmo antes de gerar código, a do dono não solta nada nem cai.
    assert.equal(await solta(a), 200); assert.equal(await nomes(ia), 'SENHOR,DALIA'); assert.equal(await a.jogo(({P}) => P.REDE.on()), true); const meu = await codigo(a);
    await poeCodigo(a, await comCodigo('ALHEIO', null, s6.url)); await fica(a); await ate(a, "()=>document.querySelector('#nome').open&&!__mopalu.PZ.REDE.dono"); assert.equal(await nomes(ia), 'SENHOR,DALIA', 'os dois nomes ficam'); await a.pg.click('#nms'); await ate(a, '()=>__mopalu.S.pz.par==="nome"');
    await poeCodigo(a, meu); await fica(a); await ate(a, '()=>__mopalu.PZ.REDE.on()&&__mopalu.PZ.REDE.dono'); assert.equal(await id(a), ia); assert.deepEqual(await a.jogo(({S}) => [S.owner, S.P.name]), ['SENHOR', 'DALIA']); assert.deepEqual(a.erros, []); await a.fechar();
    // Quem gerou código pode voltar: mantém. A conta automática, sem código, solta.
    const b = await novo('GUARDOU', 'M', 'JGUARDOU', s6.url), ib = await id(b); await codigo(b); assert.equal(await solta(b), 200); assert.equal(await nomes(ib), 'JGUARDOU,GUARDOU'); await b.fechar();
    const c = await novo('SOLTOU', 'M', 'JSOLTOU', s6.url), ic = await id(c); assert.equal(await nomes(ic), 'JSOLTOU,SOLTOU'); assert.equal(await solta(c), 200); assert.equal(await nomes(ic), ''); await c.fechar();
    // "Esqueci a senha" em andamento: não há senha, e mesmo assim vale o responsável daqui.
    const d = await abre(s6.url), tr = Date.now() + 5e7; await d.cidade(); await d.jogo(({S}) => { S.owner = 'JESQUECE'; S.P.name = 'ESQUECE'; }); await idade(d, 'De 13 a 17 anos'); await ate(d, '()=>__mopalu.PZ.REDE.on()'); await d.jogo(({S}, t) => { S.pz.resp = {s: '', ct: 0, lim: 0, d: 0, m: 0, tr: t}; }, tr);
    await poeCodigo(d, await comCodigo('LIBERADO', {s: 'xyz', ct: 1, lim: 0, d: 0, m: 0}, s6.url)); await toca(d, 'Trazer o guardado'); await ate(d, '()=>__mopalu.S.P.name==="LIBERADO"'); assert.deepEqual(await d.jogo(({S, P}) => [S.pz.faixa, S.pz.resp.tr, P.REDE.contato()]), [13, tr, false]); await d.fechar();
  } finally { await s6.parar(); }
});
await caso('numa rede lenta, sair e voltar à cidade não cria duas contas', async () => {
  const c = await abre(s.url); let n = 0; await c.pg.route('**/api/conta', async r => { n++; await new Promise(ok => setTimeout(ok, 2500)); await r.continue(); }); await c.cidade(); await c.jogo(({S}) => { S.owner = 'JLENTA'; S.P.name = 'LENTA'; }); await idade(c, '18 anos ou mais'); await ate(c, '()=>__mopalu.PZ.REDE._.st==="liga"'); await c.pg.waitForTimeout(300); await volta(c); await volta(c); await ate(c, '()=>__mopalu.PZ.REDE.on()'); await c.pg.waitForTimeout(1000);
  assert.deepEqual([n, await c.jogo(({P, S}) => [P.REDE.on(), S.pz.par])], [1, [true, '']]); await c.fechar();
});
await caso('a conta do dono com um recém-nascido macho e de corações vazios', async () => {
  const s4 = await ligar({DATABASE_URL: banco.url, DONO: 'RECEM', DONO_BICHO: 'FLORA'});
  try {
    const c = await abre(s4.url), bebe = await c.jogo(({D}) => D.C.bbM.n); await chega(c, bebe, ({S}) => { S.owner = 'RECEM'; Object.assign(S.P, {name: 'BEBEZINHO', g: 'M', hu: 0, ha: 0}); S.g = 'M'; }); await idade(c, '18 anos ou mais'); await ate(c, '()=>__mopalu.PZ.REDE.dono&&__mopalu.S.P.name==="FLORA"');
    await ate(c, '()=>!!__mopalu.PZ.T.menu'); await c.jogo(({T, D}) => { T.shut(); D.go('main', {ic: 0}); }); await ate(c, '()=>!__mopalu.PZ.on'); assert.deepEqual(await c.jogo(({S}) => [S.P.g, S.P.f, S.P.hu, S.P.ha]), ['F', 'bbF', 6, 5]);
    // A tela de estado do aparelho: a mesma de uma fêmea cheia, e não a de antes.
    const tela = i => c.jogo(({D}, q) => { D.clearQ(); D.openIcon(1); D.ui.i = q; D.render(); return D.buf; }, i); const [cheia, genero] = [await tela(0), await tela(3)]; await c.foto('dono-recem'); assert.notEqual(genero, await c.jogo(({D, S}) => { S.P.g = 'M'; D.render(); const b = D.buf; S.P.g = 'F'; return b; })); assert.notEqual(cheia, genero);
    await tela(0); assert.notEqual(cheia, await c.jogo(({D, S}) => { S.P.hu = S.P.ha = 0; D.render(); return D.buf; })); assert.deepEqual(c.erros, []); await c.fechar();
  } finally { await s4.parar(); }
});
for (const j of [A, B]) if (j && j.erros.filter(e => !/WebSocket|ERR_INTERNET|Failed to load/.test(e)).length) { console.error('erros na página:', j.erros); process.exitCode = 1; }
await nav.close(); await s.parar(); await banco.apagar(); process.exit(process.exitCode ?? 0);
