// A cópia diária do banco: um pg_dump por dia na pasta /copias, que no Dokploy é um volume à parte (docs/dokploy.md), e a volta dela.
// A cópia só existe dentro do servidor. Quem apaga a conta entra em apagadas.txt, e essa lista vale em todo banco que o servidor abrir: a
// conta não volta com uma cópia nem com o banco antigo.
// A prova da volta: de tempos em tempos, o servidor põe a última cópia num banco temporário, confere as linhas de todas as tabelas com as da hora
// da cópia e apaga o temporário. As contagens saem só no log; /copia, que é público, diz a data e o tipo da falha.
// Uso, no terminal do serviço:
//   node servidor/copia.mjs                      lista as cópias
//   node servidor/copia.mjs voltar [2026-12-31]  põe a cópia (sem a data, a mais nova) num banco novo, sem tocar no atual
import fs from 'node:fs';
import path from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import pg from 'pg';

const DIAS = 9;                                                     // uma por dia, com ou sem falha: com os 20 da Hostinger, cabe nos 30 da Política
const LISTA = 30;                                                   // por quantos dias o número da conta apagada fica (jogo/privacidade.html)
const NOVA = 30 * 36e5;                                             // passou de 30 horas sem cópia, algo quebrou
const PROVA = {dias: 30, gente: 20, horas: [3, 4, 5], atraso: 40, semProva: 3, espera: 5 * 60_000, folga: 2 ** 30};   // de madrugada em Brasília, com pouca gente e 1 GB de sobra
const roda = promisify(execFile), DIA = 864e5;
const diaDe = (t = Date.now()) => new Date(t - 3 * 36e5).toISOString().slice(0, 10);   // no horário de Brasília
const montada = p => { try { return fs.statSync(p).dev !== fs.statSync(path.dirname(p)).dev; } catch { return false; } };
/** A pasta das cópias, ou null se o volume não está ligado: sem ele, a cópia sumiria a cada versão nova. */
export const pastaDasCopias = () => process.env.COPIAS ?? (montada('/copias') ? '/copias' : null);
// A senha vai pelo ambiente: na linha de comando, ela apareceria na lista de processos.
const acesso = (url, banco) => { const u = new URL(url), d = decodeURIComponent; return {env: {PATH: process.env.PATH, PGCONNECT_TIMEOUT: '10', PGHOST: u.hostname, PGPORT: u.port || '5432', PGUSER: d(u.username), PGPASSWORD: d(u.password), PGDATABASE: banco ?? d(u.pathname.slice(1))}, timeout: 15 * 60_000}; };

/** `livre`: quantos bytes sobram no disco das cópias, que no Dokploy é o mesmo do banco. */
export function criarCopias({url, pasta, livre = () => { const s = fs.statfsSync(pasta); return s.bavail * s.bsize; }}) {
  const lista = () => fs.readdirSync(pasta).filter(f => /^mopalu-\d{4}-\d\d-\d\d\.dump$/.test(f)).sort().reverse();
  const arq = f => path.join(pasta, f), marca = arq('apagadas.txt');
  // O que se sabe da cópia (as linhas de cada tabela, a versão do banco e a última migração) e o resultado da última prova.
  const dados = f => arq(path.basename(f).replace(/\.dump$/, '.json')), PROVADA = arq('prova.json'), leia = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
  const grava = (f, o) => { fs.writeFileSync(f + '.parcial', JSON.stringify(o), {mode: 0o600}); fs.renameSync(f + '.parcial', f); };
  const ligar = async (b, op) => { const u = new URL(url); if (b) u.pathname = `/${b}`; const c = new pg.Client({connectionString: u.href, connectionTimeoutMillis: 10_000, ...op}); c.on('error', () => {}); await c.connect(); return c; };
  /** Quantas linhas há em cada tabela. */
  async function conta(c) {
    const r = {}; for (const {t} of (await c.query("SELECT tablename AS t FROM pg_tables WHERE schemaname = 'public' ORDER BY 1")).rows) r[t] = Number((await c.query(`SELECT count(*) AS n FROM public.${pg.escapeIdentifier(t)}`)).rows[0].n);
    return r;
  }
  const linhas = () => fs.existsSync(marca) ? fs.readFileSync(marca, 'utf8').split('\n').filter(Boolean) : [];
  function limpa() {
    for (const f of lista()) if (f.slice(7, 17) <= diaDe(Date.now() - DIAS * DIA)) fs.rmSync(arq(f));
    for (const f of fs.readdirSync(pasta)) if (/^mopalu-.*\.json$/.test(f) && !fs.existsSync(arq(f.replace(/json$/, 'dump')))) fs.rmSync(arq(f));
    for (const f of fs.readdirSync(pasta)) if (f.endsWith('.parcial')) fs.rmSync(arq(f), {force: true});
    const l = linhas(), fica = l.filter(s => s.slice(0, 10) > diaDe(Date.now() - LISTA * DIA));
    // Troca de uma vez: com o disco cheio, a lista de antes continua inteira.
    if (fica.length < l.length) { fs.writeFileSync(marca + '.parcial', fica.map(s => s + '\n').join(''), {mode: 0o600}); fs.renameSync(marca + '.parcial', marca); }
  }
  /** Tira do banco as contas da lista; a casa que uma delas ainda não tinha aceitado volta para o dono. Devolve quantas saíram. */
  async function tira(q) {
    const ids = linhas().map(s => s.slice(11)); if (!ids.length) return 0;
    await q("UPDATE doacao SET estado = 'volta' WHERE para = ANY($1) AND estado = 'espera'", [ids]);
    return (await q('DELETE FROM conta WHERE id = ANY($1) RETURNING id', [ids])).length;
  }
  async function copia() {
    const f = arq(`mopalu-${diaDe()}.dump`), parcial = f + '.parcial', c = await ligar();
    try {
      // A contagem e o pg_dump olham o mesmo instante do banco: quem joga durante a cópia não muda a conta.
      await c.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
      const {rows: [s]} = await c.query("SELECT pg_export_snapshot() AS foto, current_setting('server_version') AS versao, (SELECT max(nome) FROM migracao) AS migracao");
      fs.writeFileSync(parcial, '', {mode: 0o600});
      await roda('pg_dump', ['--format=custom', '--no-owner', '--no-privileges', `--snapshot=${s.foto}`, `--file=${parcial}`], acesso(url));
      const tabelas = await conta(c);
      fs.rmSync(dados(f), {force: true}); fs.renameSync(parcial, f); grava(dados(f), {versao: s.versao, migracao: s.migracao, tabelas});
    } catch (e) { fs.rmSync(parcial, {force: true}); throw e; } finally { await c.end().catch(() => {}); }
    limpa(); return f;
  }
  /** Põe a cópia num banco novo, tira as contas apagadas depois dela e devolve o nome dele. */
  async function volta(dia) {
    const f = dia ? `mopalu-${dia}.dump` : lista()[0];
    if (!f || !lista().includes(f)) throw new Error('essa cópia não existe');
    const nome = `mopalu_volta_${new Date().toISOString().replace(/\D/g, '').slice(0, 14)}`;
    const geral = await ligar('postgres');
    try {
      await geral.query(`CREATE DATABASE ${nome}`);
      try {
        await roda('pg_restore', ['--no-owner', '--no-privileges', '--exit-on-error', `--dbname=${nome}`, arq(f)], acesso(url, nome));
        const c = await ligar(nome);
        try {
          const tiradas = await tira(async (s, v) => (await c.query(s, v)).rows);
          return {nome, copia: f, tiradas, contas: (await c.query('SELECT count(*)::int AS n FROM conta')).rows[0].n};
        } finally { await c.end(); }
      } catch (e) { await geral.query(`DROP DATABASE ${nome} WITH (FORCE)`); throw e; }
    } finally { await geral.end(); }
  }
  /** Com a trava na mão, `f` recebe a ligação do banco "postgres". Dois servidores ligados (um Deploy) não provam nem limpam ao mesmo tempo. */
  async function comTrava(f) {
    const geral = await ligar('postgres');
    try { return (await geral.query('SELECT pg_try_advisory_lock(72002) AS ok')).rows[0].ok ? await f(geral) : null; } finally { await geral.end().catch(() => {}); }
  }
  /** Apaga o temporário que sobrou de uma queda. Só o nome da prova, inteiro, e nunca o banco do jogo. */
  async function varre(geral) {
    const jogo = decodeURIComponent(new URL(url).pathname.slice(1));
    for (const {d} of (await geral.query("SELECT datname AS d FROM pg_database WHERE datname ~ '^mopalu_prova_[0-9]{14}$'")).rows) if (d !== jogo) { await geral.query(`DROP DATABASE IF EXISTS ${d} WITH (FORCE)`); console.log('Apagado o banco temporário que sobrou de uma prova interrompida.'); }
  }
  /** Põe a cópia mais nova num banco temporário, confere e apaga. O erro que sai daqui não leva dado de ninguém: o nome da tabela e os números ficam no log, e `publico` é o que /copia mostra. */
  async function volteia(geral, f, d) {
    const ruim = (m, publico) => { throw Object.assign(new Error(m), {publico}); };
    if (!(await geral.query('SELECT rolsuper OR rolcreatedb AS ok FROM pg_roles WHERE rolname = current_user')).rows[0].ok) ruim('o usuário do banco não pode criar banco', 'falta permissão no banco');
    const tamanho = Number((await geral.query('SELECT pg_database_size($1) AS n', [decodeURIComponent(new URL(url).pathname.slice(1))])).rows[0].n), sobra = livre();
    if (sobra < tamanho * 2 + PROVA.folga) ruim(`não há espaço para tentar: sobram ${Math.floor(sobra / 2 ** 20)} MB no disco`, 'falta espaço no disco');
    const nome = `mopalu_prova_${new Date().toISOString().replace(/\D/g, '').slice(0, 14)}`;
    try {
      await geral.query(`CREATE DATABASE ${nome}`);
      // Um processo só e índice com pouca memória: o banco e o jogo têm teto no docker-compose.yml.
      const a = acesso(url, nome); a.env.PGOPTIONS = '-c maintenance_work_mem=16MB -c max_parallel_maintenance_workers=0 -c synchronous_commit=off';
      await roda('pg_restore', ['--no-owner', '--no-privileges', '--exit-on-error', `--dbname=${nome}`, arq(f)], a).catch(e => e.killed ? ruim('o pg_restore passou do tempo', 'a volta passou do tempo') : ruim(`o pg_restore não aceitou a cópia (código ${e.code})`, 'a cópia não abriu'));
      const c = await ligar(nome); let tem; try { tem = await conta(c); } finally { await c.end().catch(() => {}); }
      for (const t of new Set([...Object.keys(d.tabelas), ...Object.keys(tem)])) if (tem[t] !== d.tabelas[t]) ruim(`a tabela ${t} voltou com ${tem[t] ?? 'nenhuma'} linhas, e a cópia tinha ${d.tabelas[t] ?? 'nenhuma'}`, 'as linhas não batem');
      return Object.values(tem).reduce((x, y) => x + y, 0);
    } finally { await geral.query(`DROP DATABASE IF EXISTS ${nome} WITH (FORCE)`); }
  }
  const hojeDe = p => diaDe(Date.parse(p.em));
  /** Está na hora de provar? `ligou`: logo depois de ligar, tenta de novo a que falhou, menos se foi a prova que derrubou o servidor. */
  function deve(ligou) {
    const [f] = lista(), d = f && leia(dados(f)); if (!d?.tabelas) return null;
    const p = leia(PROVADA), passou = p ? Date.now() - Date.parse(p.em) : Infinity;
    if (p?.ok) return passou >= PROVA.dias * DIA || p.versao !== d.versao || p.migracao !== d.migracao ? [f, d] : false;
    return !p || p.rodando || passou >= 20 * 36e5 || ligou && !p.caiu ? [f, d] : false;
  }
  /** Devolve true (provou), false (falhou), "não" (não é a hora) ou "depois" (falta a cópia, ou há gente demais). */
  async function prova({ligou = false, gente = () => 0} = {}) {
    if (fazendo) return 'depois';
    fazendo = true;
    try {
      const alvo = deve(ligou); if (alvo === null) return 'depois'; if (!alvo) return 'não'; if (gente() > PROVA.gente) return 'depois';
      const r = await comTrava(async geral => {
        await varre(geral);
        // Anota antes de começar: se a prova derrubar o servidor duas vezes, ela para e acusa, em vez de derrubar de novo a cada partida.
        const p = leia(PROVADA), n = p?.rodando ? p.rodando + 1 : 1, base = {em: new Date().toISOString(), copia: alvo[0].slice(7, 17), versao: alvo[1].versao, migracao: alvo[1].migracao};
        const diz = (ok, x) => { grava(PROVADA, {...base, ok, ...x}); return ok; };
        if (n > 2) { console.error('A volta da cópia falhou: a prova foi interrompida duas vezes. Tenta de novo amanhã.'); return diz(false, {caiu: 1, motivo: 'a prova foi interrompida duas vezes'}); }
        grava(PROVADA, {...base, ok: false, rodando: n});
        try { const l = await volteia(geral, ...alvo); console.log(`Volta da cópia provada: ${Object.keys(alvo[1].tabelas).length} tabelas e ${l} linhas, iguais às da cópia de ${base.copia}.`); return diz(true); }
        catch (e) { console.error('A volta da cópia falhou:', e.publico ? e.message : `erro ${e.code ?? 'de ligação'} no banco`); return diz(false, {motivo: e.publico ?? 'erro no banco'}); }
      });
      return r ?? 'depois';
    } catch (e) { console.error('A prova da volta não rodou:', e.code ?? 'sem banco'); return 'depois'; } finally { fazendo = false; }
  }
  // O pg_restore só garante a volta para um banco da mesma versão: com outra, a cópia não conta como boa.
  let fazendo = false, mesma = false;
  async function versao(q) {
    const [{v}] = await q("SELECT current_setting('server_version_num')::int / 10000 AS v"), c = Number((await roda('pg_dump', ['--version'])).stdout.match(/\) (\d+)/)[1]);
    if (!(mesma = v === c)) console.error(`A cópia não vale: o banco é o Postgres ${v}, e o pg_dump é o ${c} (docker-compose.yml e Dockerfile).`);
  }
  const confere = async q => {
    if (fazendo) return;
    fazendo = true;
    try {
      limpa(); await tira(q); await versao(q);                      // durante um Deploy, o servidor antigo ainda pode ter apagado alguém no outro banco
      const f = `mopalu-${diaDe()}.dump`; if (!fs.existsSync(arq(f)) || !leia(dados(f))) console.log(`Cópia do banco feita: ${path.basename(await copia())}`);
    } catch (e) { console.error('A cópia do banco falhou, e tenta de novo em uma hora:', e.message); } finally { fazendo = false; }
  };
  /** De hora em hora: a cópia do dia e, de madrugada, a prova que venceu. */
  const volta1 = async (q, gente) => { await confere(q); if (PROVA.horas.includes(new Date(Date.now() - 3 * 36e5).getUTCHours())) await prova({gente}); };
  const emDia = () => { try { const [f] = lista(); return mesma && !!f && Date.now() - fs.statSync(arq(f)).mtimeMs < NOVA; } catch { return false; } };
  return {copia, volta, lista, tira, prova, emDia,
    /** Uma por dia, na primeira hora do dia; a que faltou sai assim que o servidor liga, e a prova da volta, se é a vez dela, minutos depois. */
    comeca(q, {gente = () => 0, espera = PROVA.espera} = {}) {
      confere(q).then(() => comTrava(varre)).catch(e => console.error('A limpeza da prova não rodou:', e.code ?? 'sem banco')); setInterval(volta1, 36e5, q, gente).unref();
      const primeira = n => setTimeout(async () => { if (await prova({ligou: true, gente}) === 'depois' && n < 12) primeira(n + 1); }, espera).unref(); primeira(1);
    },
    /** O que o /copia responde: [está tudo bem?, a frase]. */
    estado() {
      if (!emDia()) return [false, 'sem cópia nova'];
      const p = leia(PROVADA);
      // A prova que nunca chega ao fim (sempre gente demais, ou sem abrir o banco "postgres") também precisa avisar.
      if (!p || p.rodando) return (p ? Date.now() - Date.parse(p.em) > DIA : lista().filter(f => fs.existsSync(dados(f))).length >= PROVA.semProva) ? [false, 'a volta da cópia nunca chega a ser provada'] : [true, 'em dia; volta ainda não provada'];
      if (p.ok && Date.now() - Date.parse(p.em) > PROVA.atraso * DIA) return [false, `a prova da volta está atrasada: a última foi em ${hojeDe(p)}`];
      return p.ok ? [true, `em dia; volta provada em ${hojeDe(p)}`] : [false, `a volta da cópia falhou em ${hojeDe(p)}: ${p.motivo}`];
    },
    /** Antes de apagar a conta. Se não der para anotar (disco cheio), joga o erro e nada é apagado: a pessoa vê que não deu e tenta de novo. */
    apagou(id) { fs.appendFileSync(marca, `\n${diaDe()} ${id}\n`, {mode: 0o600, flush: true}); }};
}

if (process.argv[1] === import.meta.filename) {
  const pasta = pastaDasCopias(), [, , ordem, dia] = process.argv;
  if (!pasta || !process.env.DATABASE_URL) { console.error('Falta o volume em /copias ou a DATABASE_URL (docs/dokploy.md).'); process.exit(1); }
  const c = criarCopias({url: process.env.DATABASE_URL, pasta});
  try {
    if (ordem === 'voltar') {
      const r = await c.volta(dia);
      console.log(`A cópia ${r.copia} voltou, com ${r.contas} contas (${r.tiradas} apagadas depois dela saíram de novo).\nO banco de agora não mudou. Para usar o que voltou, a variável BANCO_NOME passa a ser (docs/dokploy.md):\n${r.nome}`);
    } else console.log(c.lista().join('\n') || 'Nenhuma cópia ainda.');
  } catch (e) { console.error('Não voltou:', e.message); process.exit(1); }
}
