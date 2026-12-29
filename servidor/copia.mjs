// A cópia diária do banco: um pg_dump por dia na pasta /copias, que no Dokploy é um volume à parte (docs/dokploy.md), e a volta dela.
// A cópia só existe dentro do servidor. Quem apaga a conta entra em apagadas.txt, e essa lista vale em todo banco que o servidor abrir: a
// conta não volta com uma cópia nem com o banco antigo.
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
const roda = promisify(execFile), DIA = 864e5;
const diaDe = (t = Date.now()) => new Date(t - 3 * 36e5).toISOString().slice(0, 10);   // no horário de Brasília
const montada = p => { try { return fs.statSync(p).dev !== fs.statSync(path.dirname(p)).dev; } catch { return false; } };
/** A pasta das cópias, ou null se o volume não está ligado: sem ele, a cópia sumiria a cada versão nova. */
export const pastaDasCopias = () => process.env.COPIAS ?? (montada('/copias') ? '/copias' : null);
// A senha vai pelo ambiente: na linha de comando, ela apareceria na lista de processos.
const acesso = (url, banco) => { const u = new URL(url), d = decodeURIComponent; return {env: {PATH: process.env.PATH, PGCONNECT_TIMEOUT: '10', PGHOST: u.hostname, PGPORT: u.port || '5432', PGUSER: d(u.username), PGPASSWORD: d(u.password), PGDATABASE: banco ?? d(u.pathname.slice(1))}, timeout: 15 * 60_000}; };

export function criarCopias({url, pasta}) {
  const lista = () => fs.readdirSync(pasta).filter(f => /^mopalu-\d{4}-\d\d-\d\d\.dump$/.test(f)).sort().reverse();
  const arq = f => path.join(pasta, f), marca = arq('apagadas.txt');
  const linhas = () => fs.existsSync(marca) ? fs.readFileSync(marca, 'utf8').split('\n').filter(Boolean) : [];
  function limpa() {
    for (const f of lista()) if (f.slice(7, 17) <= diaDe(Date.now() - DIAS * DIA)) fs.rmSync(arq(f));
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
    const f = arq(`mopalu-${diaDe()}.dump`), parcial = f + '.parcial';
    try {
      fs.writeFileSync(parcial, '', {mode: 0o600});
      await roda('pg_dump', ['--format=custom', '--no-owner', '--no-privileges', `--file=${parcial}`], acesso(url));
      fs.renameSync(parcial, f);
    } catch (e) { fs.rmSync(parcial, {force: true}); throw e; }
    limpa(); return f;
  }
  /** Põe a cópia num banco novo, tira as contas apagadas depois dela e devolve o nome dele. */
  async function volta(dia) {
    const f = dia ? `mopalu-${dia}.dump` : lista()[0];
    if (!f || !lista().includes(f)) throw new Error('essa cópia não existe');
    const nome = `mopalu_volta_${new Date().toISOString().replace(/\D/g, '').slice(0, 14)}`, ligar = async b => { const u = new URL(url); u.pathname = `/${b}`; const c = new pg.Client({connectionString: u.href}); await c.connect(); return c; };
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
      if (!fs.existsSync(arq(`mopalu-${diaDe()}.dump`))) console.log(`Cópia do banco feita: ${path.basename(await copia())}`);
    } catch (e) { console.error('A cópia do banco falhou, e tenta de novo em uma hora:', e.message); } finally { fazendo = false; }
  };
  return {copia, volta, lista, tira,
    /** Uma por dia, na primeira hora do dia; a que faltou sai assim que o servidor liga. */
    comeca(q) { confere(q); setInterval(confere, 36e5, q).unref(); },
    emDia() { try { const [f] = lista(); return mesma && !!f && Date.now() - fs.statSync(arq(f)).mtimeMs < NOVA; } catch { return false; } },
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
