// A cópia diária e a volta: enche todas as tabelas com dado inventado, copia, põe num banco vazio, compara linha por linha e liga o
// servidor em cima do que voltou. No fim, a prova que o servidor faz sozinho: certa, com cópia estragada, com queda no meio e com sobra. Precisa do pg_dump, na versão do Postgres de teste. Uso: BANCO_TESTE=postgres://... node testes/copia.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync, spawn} from 'node:child_process';
import pg from 'pg';
import WebSocket from 'ws';
import {bancoVazio, ligar} from './apoio.mjs';
import {criarCopias} from '../servidor/copia.mjs';

const banco = await bancoVazio(); if (!banco) { console.log('Sem BANCO_TESTE, a cópia não foi testada.'); process.exit(process.env.CI ? 1 : 0); }
const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'copias-')), env = {DATABASE_URL: banco.url, COPIAS: pasta}, criados = [];
const dia = n => new Date(Date.now() - 3 * 36e5 - n * 864e5).toISOString().slice(0, 10), arq = d => path.join(pasta, `mopalu-${d}.dump`);
const api = async (s, m, u, c, corpo) => { const r = await fetch(`${s.url}/api/${u}`, {method: m, headers: c ? {authorization: `Bearer ${c.id}.${c.chave}`} : {}, body: corpo && JSON.stringify(corpo)}); return {st: r.status, ...(await r.json())}; };
const emDia = async (s, st) => { let r; for (let i = 0; i < 50; i++) { r = (await fetch(`${s.url}/copia`)).status; if (r === st) break; await new Promise(ok => setTimeout(ok, 100)); } assert.equal(r, st); };
const outro = nome => { const u = new URL(banco.url); u.pathname = `/${nome}`; return u.href; };
/** Tudo o que o banco tem: as linhas de cada tabela, as colunas, os índices, as regras e o próximo número de cada sequência. */
async function retrato(url) {
  const c = new pg.Client({connectionString: url}); await c.connect(); const q = async s => (await c.query(s)).rows, r = {};
  try {
    for (const {t} of await q("SELECT tablename AS t FROM pg_tables WHERE schemaname = 'public' ORDER BY 1")) r[t] = (await q(`SELECT to_jsonb(x)::text AS l FROM ${t} x ORDER BY 1`)).map(x => x.l);
    r['#colunas'] = await q("SELECT table_name, column_name, data_type, is_nullable, column_default FROM information_schema.columns WHERE table_schema = 'public' ORDER BY 1, 2");
    r['#indices'] = await q("SELECT indexdef FROM pg_indexes WHERE schemaname = 'public' ORDER BY 1");
    r['#regras'] = await q("SELECT conrelid::regclass::text AS t, conname, pg_get_constraintdef(oid) AS d FROM pg_constraint WHERE connamespace = 'public'::regnamespace ORDER BY 1, 2");
    r['#sequencias'] = await q("SELECT sequencename, last_value FROM pg_sequences WHERE schemaname = 'public' ORDER BY 1");
    return r;
  } finally { await c.end(); }
}
/** A volta como o dono do servidor faz: o comando no terminal, que diz o nome do banco novo. */
const voltar = (...a) => { const t = execFileSync(process.execPath, [path.join(import.meta.dirname, '../servidor/copia.mjs'), 'voltar', ...a], {env: {...process.env, ...env}, encoding: 'utf8'}), nome = t.trim().split('\n').at(-1); assert.match(nome, /^mopalu_volta_\d{14}$/); criados.push(nome); return {nome, t}; };
let s;
try {
  // 1. O servidor faz a primeira cópia sozinho, ao ligar, e só o dono do processo a lê.
  s = await ligar(env); await emDia(s, 200); assert.equal(fs.statSync(arq(dia(0))).mode & 0o777, 0o600);
  const A = await api(s, 'POST', 'conta'), B = await api(s, 'POST', 'conta'), jogo = '{"v":1,"nome":"Pão de queijo ✿"}';
  assert.equal((await api(s, 'PUT', 'jogo', A, {jogo})).st, 200); const {codigo} = await api(s, 'POST', 'codigo', A); await s.parar();

  // 2. Dado inventado em todas as tabelas: tabela nova sem linha aqui derruba o teste.
  const q = banco.q, a = A.id, b = B.id;
  await q("UPDATE conta SET eu = $2, adulto = true, silencio_ate = now() WHERE id = $1", [a, {n: 'TICO', j: 'JOANA'}]);
  for (const [sql, v] of [
    ["INSERT INTO amizade (de, para, aceita) VALUES ($1, $2, true)", [a, b]], ["INSERT INTO bloqueio VALUES ($1, $2)", [b, a]],
    ["INSERT INTO denuncia (de, contra, motivo, falas) VALUES ($1, $2, 'feia', '[\"oi\"]')", [a, b]], ["INSERT INTO carta (de, para, frase, presente) VALUES ($1, $2, 3, 'Tomate')", [b, a]],
    ["INSERT INTO doacao (de, para, casa) VALUES ($1, $2, '{\"ap\":false}')", [a, b]], ["INSERT INTO opiniao (texto, idioma) VALUES ('Gostei do gato; ''aspas'' e \\barra', 'pt')"],
    ["INSERT INTO falha (resumo, texto) VALUES ('f1', E'linha 1\\nlinha 2')"], ["INSERT INTO uso VALUES (current_date, 'abriu', 7) ON CONFLICT DO NOTHING"], ["INSERT INTO nome VALUES ('j', 'JOANA', $1)", [a]], ["INSERT INTO nome VALUES ('p', 'BETO', $1)", [b]],
    ["INSERT INTO porta (conta, andar, porta) VALUES ($1, 3, 2)", [a]], ["INSERT INTO cobertura (conta, nome) VALUES ($1, 'JOANA')", [a]], ["INSERT INTO cofre (conta, saldo, folga) VALUES ($1, 321, 12.345678901)", [a]],
    ["INSERT INTO extrato (conta, delta, motivo) SELECT $1, n, 'meta' FROM generate_series(1, 500) n", [a]], ["INSERT INTO peca (item, num, achou, dono) VALUES ('Lua', 17, $1, $2)", [a, b]], ["INSERT INTO sorte VALUES ($1, current_date, 2)", [a]],
    ["INSERT INTO negocio (conta, num, lado, tipo, item, peca, preco, ate) SELECT $1, 1, 'vende', 'raro', 'Lua', id, 90, now() + interval '3 days' FROM peca", [b]], ["INSERT INTO placar (mes, tipo, conta, pontos, dia) VALUES (date_trunc('month', now()), 'pesca', $1, 40, current_date)", [a]],
    ["INSERT INTO tema (semana, conta, casa) VALUES (2960, $1, '{}')", [a]], ["INSERT INTO voto (chave, de, para) VALUES ('tema:2960', $1, $2)", [b, a]], ["INSERT INTO aluguel (tipo, dias, inicio, fim) VALUES ('praia', 10, 20000, 90000)"],
    ["INSERT INTO hospede (aluguel, conta, ordem, pagou) SELECT id, $1, 0, 500 FROM aluguel", [a]], ["INSERT INTO fila (tipo, conta) VALUES ('praia', $1)", [b]], ["INSERT INTO misterio (mes, x, y, conta, item) VALUES (date_trunc('month', now()), 5, 6, $1, 'Lua') ON CONFLICT DO NOTHING", [a]],
    ["INSERT INTO cavada VALUES (date_trunc('month', now()), $1, current_date, 3)", [a]], ["INSERT INTO feito (conta, chave) VALUES ($1, 'lenda:1')", [a]]]) await q(sql, v);
  const antes = await retrato(banco.url), tabelas = Object.keys(antes).filter(t => t[0] !== '#');
  for (const t of tabelas) assert.ok(antes[t].length, `a tabela ${t} está vazia: ponha uma linha dela neste teste`);

  // 3. A cópia guarda nove dias e a volta traz tudo, sem tocar no banco de onde saiu.
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 40]) fs.writeFileSync(arq(dia(n)), 'velha');
  fs.writeFileSync(arq(dia(3)) + '.parcial', 'resto'); fs.writeFileSync(path.join(pasta, 'apagadas.txt'), `${dia(30)} SAIHOJE\n${dia(29)} FICAHOJE\n`);
  const c = criarCopias({url: banco.url, pasta}); await c.copia();
  assert.deepEqual(c.lista(), [0, 1, 2, 3, 4, 5, 6, 7, 8].map(n => path.basename(arq(dia(n)))));
  assert.ok(!fs.readdirSync(pasta).some(f => f.endsWith('.parcial'))); assert.equal(fs.readFileSync(path.join(pasta, 'apagadas.txt'), 'utf8'), `${dia(29)} FICAHOJE\n`);
  const tudo = voltar(dia(0)); assert.deepEqual(await retrato(outro(tudo.nome)), antes); assert.deepEqual(await retrato(banco.url), antes);

  // 4. Com a cópia falhando, as boas ficam e /copia acusa.
  await assert.rejects(criarCopias({url: outro('nao_existe'), pasta}).copia());
  assert.equal(c.lista().length, 9); assert.ok(!fs.readdirSync(pasta).some(f => f.endsWith('.parcial')));
  const quantos = async () => (await q("SELECT 1 FROM pg_database WHERE datname LIKE 'mopalu_volta_%'")).length, n0 = await quantos();
  assert.throws(() => execFileSync(process.execPath, [path.join(import.meta.dirname, '../servidor/copia.mjs'), 'voltar', dia(8)], {env: {...process.env, ...env}, stdio: 'pipe'}), /Não voltou/);
  assert.equal(await quantos(), n0, 'a volta que falha não deixa banco para trás');
  const velha = new Date(Date.now() - 31 * 36e5), hoje = arq(dia(0)); fs.utimesSync(hoje, velha, velha);
  // O servidor que liga com a cópia de hoje faltando e falhando também limpa o que passou do prazo.
  fs.writeFileSync(arq(dia(9)), 'velha'); fs.writeFileSync(arq(dia(1)) + '.parcial', 'resto'); s = await ligar(env); await emDia(s, 503);
  for (let i = 0; i < 50 && fs.existsSync(arq(dia(9))); i++) await new Promise(ok => setTimeout(ok, 100));
  assert.ok(!fs.existsSync(arq(dia(9))) && !fs.existsSync(arq(dia(1)) + '.parcial'));

  // 5. Quem apagou a conta depois da cópia não volta com ela.
  // Sem poder anotar (aqui, uma pasta no lugar da lista), a conta não é apagada: a pessoa recebe o erro e tenta de novo.
  const marca = path.join(pasta, 'apagadas.txt'); fs.renameSync(marca, marca + '.x'); fs.mkdirSync(marca);
  assert.equal((await api(s, 'DELETE', 'conta', B)).st, 500); assert.equal((await q('SELECT 1 FROM conta WHERE id = $1', [b])).length, 1); fs.rmdirSync(marca); fs.renameSync(marca + '.x', marca);
  // Os dois caminhos: apagou no banco de agora depois do "voltar", e apagou no que voltou antes de se pôr o antigo de volta.
  await new Promise(ok => setTimeout(ok, 1000)); const entre = voltar(), C = await api(s, 'POST', 'conta'), tem = async (nome, id) => { const k = new pg.Client({connectionString: outro(nome)}); await k.connect(); const r = await k.query('SELECT 1 FROM conta WHERE id = $1', [id]); await k.end(); return r.rowCount; };
  assert.equal(await tem(entre.nome, b), 1); assert.equal((await api(s, 'DELETE', 'conta', B)).st, 200); await s.parar();
  s = await ligar({...env, DATABASE_URL: outro(entre.nome)}); assert.equal((await api(s, 'POST', 'codigo', B)).st, 401); assert.equal(await tem(entre.nome, b), 0);
  await banco.q('INSERT INTO conta (id, chave) VALUES ($1, $2)', ['SOANTIGO22', Buffer.from('x')]); const novaA = await api(s, 'POST', 'conta'); await s.parar();
  // A mesma conta nos dois bancos, apagada só no que voltou.
  await banco.q('INSERT INTO conta (id, chave) SELECT $1, chave FROM conta LIMIT 1', [novaA.id]); s = await ligar({...env, DATABASE_URL: outro(entre.nome)}); assert.equal((await api(s, 'DELETE', 'conta', novaA)).st, 200); await s.parar();
  s = await ligar(env); assert.equal((await q('SELECT 1 FROM conta WHERE id = $1', [novaA.id])).length, 0); assert.equal((await q('SELECT 1 FROM conta WHERE id = ANY($1)', [[C.id, 'SOANTIGO22']])).length, 2, 'só sai quem apagou'); await s.parar();
  await new Promise(ok => setTimeout(ok, 1000)); const sem = voltar(); assert.match(sem.t, /com 1 contas \(1 apagadas/);

  // Com o banco de outra versão, a cópia não conta como boa.
  const falso = path.join(pasta, 'bin'); fs.mkdirSync(falso); fs.writeFileSync(path.join(falso, 'pg_dump'), '#!/bin/sh\necho "pg_dump (PostgreSQL) 9.6"\n', {mode: 0o755}); fs.utimesSync(hoje, new Date(), new Date());
  s = await ligar({...env, PATH: `${falso}:${process.env.PATH}`}); await new Promise(ok => setTimeout(ok, 500)); assert.equal((await fetch(`${s.url}/copia`)).status, 503); await s.parar(); s = await ligar(env); await emDia(s, 200); await s.parar();

  // 6. O servidor liga em cima do que voltou: a conta entra na cidade, e o código traz o jogo salvo.
  s = await ligar({DATABASE_URL: outro(sem.nome)}); assert.equal((await api(s, 'GET', 'estado')).online, true); assert.equal((await api(s, 'POST', 'codigo', B)).st, 401);
  const ws = new WebSocket(s.url.replace('http', 'ws') + '/online'), chega = new Promise((ok, nao) => { ws.on('message', d => { if (JSON.parse(d)[0] === 'correio') ok(); }); ws.on('close', n => nao(new Error(`não entrou: ${n}`))); setTimeout(() => nao(new Error('não entrou')), 5000).unref(); });
  ws.on('open', () => ws.send(JSON.stringify(['ola', {v: 2, f: 18, id: A.id, chave: A.chave, eu: {n: 'TICO', j: 'JOANA', f: 's1', g: 'M', st: 'adult', w: {}, c: null, s: 3, a: 'normal', d: true, b: false}, x: 22, y: 24}]))); await chega; await new Promise(ok => setTimeout(ok, 300)); ws.close();
  const r = await api(s, 'POST', 'recuperar', null, {codigo}); assert.equal(r.id, a); assert.equal(r.jogo, jogo); await s.parar();

  // 7. A prova que o servidor faz sozinho: volta num banco temporário, confere as linhas e apaga, sem tocar no banco do jogo.
  const PRO = path.join(pasta, 'prova.json'), leia = () => JSON.parse(fs.readFileSync(PRO, 'utf8')), poe = o => fs.writeFileSync(PRO, JSON.stringify({...leia(), ...o})), ha = n => new Date(Date.now() - n * 864e5).toISOString(), hojeBR = dia(0);
  const temporarios = async () => (await q("SELECT datname FROM pg_database WHERE datname ~ '^mopalu_prova_'")).map(x => x.datname), ouve = async f => { const l = [], {log, error} = console; console.log = console.error = (...x) => l.push(x.join(' ')); try { return [await f(), l.join('\n')]; } finally { Object.assign(console, {log, error}); } };
  // Gente jogando durante a cópia: a contagem e a cópia são do mesmo instante.
  await banco.q("INSERT INTO extrato (conta, delta, motivo) SELECT $1, n, 'antes' FROM generate_series(1, 20000) n", [a]); let jogando = true; const escreve = (async () => { const k = new pg.Client({connectionString: banco.url}); await k.connect(); let n = 0; while (jogando) { await k.query("INSERT INTO extrato (conta, delta, motivo) VALUES ($1, 1, 'durante')", [a]); n++; } await k.end(); return n; })();
  await c.copia(); jogando = false; assert.ok(await escreve > 0); const fica = await retrato(banco.url), DADOS = hoje.replace('.dump', '.json'); assert.equal(fs.statSync(DADOS).mode & 0o777, 0o600);
  c.comeca(banco.q, {espera: 1e8}); for (let i = 0; i < 50 && !c.emDia(); i++) await new Promise(ok => setTimeout(ok, 100)); await new Promise(ok => setTimeout(ok, 500)); assert.deepEqual(c.estado(), [true, 'em dia; volta ainda não provada']);
  // Três cópias contadas e nenhuma prova: /copia acusa, em vez de dizer "ainda não" para sempre.
  for (const n of [1, 2]) fs.writeFileSync(arq(dia(n)).replace('.dump', '.json'), '{}'); assert.deepEqual(c.estado(), [false, 'a volta da cópia nunca chega a ser provada']); for (const n of [1, 2]) fs.rmSync(arq(dia(n)).replace('.dump', '.json')); assert.equal(c.estado()[0], true);
  // Com gente demais, espera; depois prova, uma vez só, e diz sem dado de ninguém.
  assert.equal(await c.prova({gente: () => 21}), 'depois'); assert.ok(!fs.existsSync(PRO)); const [ok1, log1] = await ouve(() => c.prova()); assert.equal(ok1, true); assert.match(log1, /^Volta da cópia provada: \d+ tabelas e \d+ linhas, iguais às da cópia de \d{4}-\d\d-\d\d\.$/);
  assert.equal(await c.prova({ligou: true}), 'não', 'provada, não repete'); assert.deepEqual(await temporarios(), []); assert.deepEqual(await retrato(banco.url), fica, 'o banco do jogo não mudou'); assert.ok(!fs.readFileSync(PRO, 'utf8').includes(a));
  // De novo depois de 30 dias, com outra versão do banco ou com outra migração.
  for (const muda of [{em: ha(31)}, {versao: '17.1'}, {migracao: '001_inicio.sql'}]) { poe(muda); assert.equal((await ouve(() => c.prova()))[0], true, JSON.stringify(muda)); assert.equal(await c.prova(), 'não'); } poe({em: ha(29)}); assert.equal(await c.prova(), 'não');
  // Linha que falta e cópia estragada: falha, apaga o temporário, /copia acusa, e só tenta de novo no dia seguinte ou ao ligar.
  const bons = fs.readFileSync(DADOS, 'utf8'), boa = fs.readFileSync(hoje), falha = async (motivo, publico) => { const [r, l] = await ouve(() => c.prova({ligou: true})); assert.equal(r, false); assert.match(l, motivo); assert.deepEqual(c.estado(), [false, `a volta da cópia falhou em ${hojeBR}: ${publico}`]); assert.deepEqual(await temporarios(), []); };
  poe({em: ha(31)}); { const d = JSON.parse(bons); d.tabelas.carta++; fs.writeFileSync(DADOS, JSON.stringify(d)); } await falha(/a tabela carta voltou com \d+ linhas/, 'as linhas não batem'); assert.equal(await c.prova(), 'não');
  fs.writeFileSync(DADOS, bons); fs.writeFileSync(hoje, boa.subarray(0, boa.length / 2)); await falha(/o pg_restore não aceitou a cópia/, 'a cópia não abriu'); s = await ligar(env); await new Promise(ok => setTimeout(ok, 300)); { const r = await fetch(`${s.url}/copia`), t = await r.text(); assert.equal(r.status, 503); assert.match(t, /^a volta da cópia falhou em \d{4}-/); } await s.parar(); fs.writeFileSync(hoje, boa);
  // Sem espaço, ou com um usuário que não pode criar banco: diz e não tenta.
  { const p = criarCopias({url: banco.url, pasta, livre: () => 2 ** 29}), [r, l] = await ouve(() => p.prova({ligou: true})); assert.equal(r, false); assert.match(l, /não há espaço para tentar: sobram 512 MB/); assert.match(p.estado()[1], /: falta espaço no disco$/); }
  const semPoder = `semcria_${process.pid}`; await q(`CREATE ROLE ${semPoder} LOGIN PASSWORD 'inventada'`); try { const u = new URL(banco.url); u.username = semPoder; u.password = 'inventada'; const [r, l] = await ouve(() => criarCopias({url: u.href, pasta}).prova({ligou: true})); assert.equal(r, false); assert.match(l, /não pode criar banco/); assert.match(c.estado()[1], /: falta permissão no banco$/); } finally { await q(`DROP ROLE ${semPoder}`); }
  // Queda no meio: o temporário fica, e quem liga depois apaga e prova. Na segunda queda seguida, para e acusa.
  const lento = path.join(pasta, 'lento'); fs.mkdirSync(lento); fs.writeFileSync(path.join(lento, 'pg_restore'), '#!/bin/sh\nexec sleep 60\n', {mode: 0o755});
  const cai = async () => { const f = spawn(process.execPath, ['--input-type=module', '-e', `const {criarCopias} = await import(${JSON.stringify(new URL('../servidor/copia.mjs', import.meta.url).href)}); await criarCopias({url: process.env.DATABASE_URL, pasta: process.env.COPIAS}).prova({ligou: true});`], {env: {...process.env, ...env, PATH: `${lento}:${process.env.PATH}`}, detached: true, stdio: 'ignore'}); for (let i = 0; i < 100 && !(leia().rodando && (await temporarios()).length); i++) await new Promise(ok => setTimeout(ok, 50)); await new Promise(ok => setTimeout(ok, 200)); process.kill(-f.pid, 'SIGKILL'); await new Promise(ok => f.on('exit', ok)); await new Promise(ok => setTimeout(ok, 300)); };
  fs.writeFileSync(PRO, JSON.stringify({ok: false, em: ha(2)})); await cai(); assert.equal((await temporarios()).length, 1); assert.deepEqual(c.estado(), [true, 'em dia; volta ainda não provada']); poe({em: ha(2)}); assert.equal(c.estado()[0], false, 'começou há dois dias e nunca acabou');
  { const [r] = await ouve(async () => { c.comeca(banco.q, {espera: 300}); for (let i = 0; i < 100 && !leia().ok; i++) await new Promise(ok => setTimeout(ok, 100)); return leia().ok; }); assert.equal(r, true, 'a primeira prova sai pouco depois de ligar'); } assert.deepEqual(await temporarios(), []); assert.deepEqual(c.estado(), [true, `em dia; volta provada em ${hojeBR}`]);
  poe({em: ha(31)}); await cai(); await cai(); await falha(/interrompida duas vezes/, 'a prova foi interrompida duas vezes'); assert.equal(await c.prova({ligou: true}), 'não', 'não derruba o servidor a cada partida'); poe({em: ha(1)}); assert.equal((await ouve(() => c.prova()))[0], true, 'no dia seguinte, tenta de novo');
  // A sobra só sai pelo nome inteiro da prova: um banco parecido fica. Com outro servidor na trava, este espera.
  await q('CREATE DATABASE mopalu_prova_20260101000000'); await q('CREATE DATABASE mopalu_prova_minha'); try { await ouve(async () => { c.comeca(banco.q, {espera: 1e8}); for (let i = 0; i < 50 && (await temporarios()).length > 1; i++) await new Promise(ok => setTimeout(ok, 100)); }); assert.deepEqual(await temporarios(), ['mopalu_prova_minha']); } finally { await q('DROP DATABASE IF EXISTS mopalu_prova_minha'); await q('DROP DATABASE IF EXISTS mopalu_prova_20260101000000'); }
  { const k = new pg.Client({connectionString: outro('postgres')}); await k.connect(); await k.query('SELECT pg_advisory_lock(72002)'); poe({em: ha(31)}); assert.equal(await c.prova(), 'depois'); await k.end(); poe({em: ha(41)}); assert.match(c.estado()[1], /atrasada/); }
  // A cópia de antes desta versão não tem contagem: ao ligar, sai outra no mesmo dia. A contagem da cópia velha sai junto com ela.
  fs.rmSync(DADOS); fs.writeFileSync(arq(dia(9)).replace('.dump', '.json'), '{}'); s = await ligar(env); for (let i = 0; i < 100 && !fs.existsSync(DADOS); i++) await new Promise(ok => setTimeout(ok, 100)); assert.ok(fs.existsSync(DADOS)); assert.ok(!fs.existsSync(arq(dia(9)).replace('.dump', '.json'))); await s.parar();
  assert.deepEqual((await retrato(banco.url)).extrato, fica.extrato); console.log(`Cópia e volta: tudo certo, ${tabelas.length} tabelas e ${tabelas.reduce((n, t) => n + antes[t].length, 0)} linhas iguais.`);
} finally {
  s?.filho.kill('SIGKILL'); fs.rmSync(pasta, {recursive: true, force: true});
  for (const n of criados) await banco.q(`DROP DATABASE IF EXISTS ${n} WITH (FORCE)`); await banco.apagar();
}
