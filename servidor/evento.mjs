// A meta da praça: durante o evento, tudo o que cada pessoa faz soma para todos. Quando a turma chega lá, quem ajudou ganha o mesmo
// prêmio, uma vez por evento. A soma só vive na memória; o prêmio pago fica no extrato. O fluxo: docs/fluxo/evento.md
export const HORAS = [7, 15, 19, 23], MINUTOS = 30, PREMIO = 60, POR_PESSOA = 8, MAXIMO = 24, PARADO = 180_000;
/** O evento de agora, ou null: começa no mesmo instante no mundo todo. */
export const agora = (t = Date.now()) => { const d = new Date(t); return HORAS.includes(d.getUTCHours()) && d.getUTCMinutes() < MINUTOS ? {id: Math.floor(t / 36e5), k: d.getUTCDay()} : null; };

export function criarEvento({q, cofre, on, todos, hora = agora, hoje = Date.now}) {
  let ev = null, avisa = null;
  const atual = () => { const e = hora(); if (!e) return ev = null; if (ev?.id !== e.id) ev = {...e, soma: 0, feito: false, gente: new Map(), pagos: new Set()}; return ev; };
  /** Oito por pessoa. De quem foi embora ou parou há 3 minutos só se cobra o que ele fez: ninguém fica preso à conta do outro. */
  const meta = e => { let n = 0; for (const [id, g] of e.gente) n += on(id) && hoje() - g.em < PARADO ? POR_PESSOA : Math.min(POR_PESSOA, g.n); return Math.max(POR_PESSOA, n); };
  const estado = e => ['turma', e.id, e.soma, meta(e), e.feito ? 1 : 0, e.gente.size];
  const conta = () => { avisa ??= setTimeout(() => { avisa = null; const e = atual(); if (e) { const m = estado(e); for (const p of todos()) p.manda(m); } }, 500).unref(); };
  async function paga(e, p) {
    if (e.pagos.has(p.id)) return; e.pagos.add(p.id);
    const motivo = `evento ${e.id}`; let pago = false;
    try {
      // O servidor pode ter reiniciado no meio do evento: quem já recebeu está no extrato.
      if ((await q('SELECT 1 FROM extrato WHERE conta = $1 AND motivo = $2', [p.id, motivo])).length) return;
      pago = await cofre.muda(p.id, PREMIO, motivo); if (!pago) return e.pagos.delete(p.id);
      p.manda(['festa', e.id, PREMIO]); await cofre.mostra(p);
    } catch (x) { if (!pago) e.pagos.delete(p.id); console.error('evento:', x.message); }
  }
  /** Bateu a meta? Vale a cada ajuda e de tempos em tempos, porque a meta também desce. Quem ajudou e ainda não recebeu recebe. */
  async function confere(e) {
    if (!e.feito && e.gente.size && e.soma >= meta(e)) { e.feito = true; conta(); }
    if (e.feito) for (const id of e.gente.keys()) { const o = on(id); if (o) await paga(e, o); }
  }
  const relogio = setInterval(() => { const e = atual(); if (e) confere(e); }, 5000); relogio.unref();
  return {
    chega(p) { const e = atual(); if (e) p.manda(estado(e)); },
    fim: () => clearInterval(relogio),
    fazer: {
      /** Quanto ele já ajudou neste evento, ao todo: repetir não soma, e quem reconecta não perde. Só vale na praça ou na praia. */
      async ajuda(p, id, total) {
        const e = atual(); if (!e || e.id !== id || !Number.isInteger(total) || total < 1 || p.esp !== 'rua' || p.x >= 44 || p.y >= 84 || !p.ajuda.usa()) return;
        const ja = e.gente.get(p.id)?.n ?? 0, n = Math.max(ja, Math.min(total, MAXIMO));
        e.gente.set(p.id, {n, em: hoje()}); e.soma += n - ja; conta(); await confere(e);
      }
    }
  };
}
