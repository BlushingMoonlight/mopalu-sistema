// Monta o jogo/textos.js a partir de idiomas/*.json (o pt.json é a lista de textos; os outros, na mesma ordem).
// Uso: node scripts/textos.mjs            grava o jogo/textos.js
//      node scripts/textos.mjs --conferir só diz se está em dia (é o que o verificar.mjs usa)
import fs from 'node:fs';
import path from 'node:path';
const RAIZ = path.resolve(import.meta.dirname, '..'), SAIDA = path.join(RAIZ, 'jogo/textos.js');
export const IDIOMAS = ['en', 'es', 'fr', 'de', 'it', 'nl', 'pl'];
export const lerArquivo = l => JSON.parse(fs.readFileSync(path.join(RAIZ, 'idiomas', `${l}.json`), 'utf8'));
// O bichinho é "ele" ou "ela": o que muda vai entre colchetes, [macho|fêmea], em qualquer dos 8 arquivos. O texto do código é o do macho.
const VAR = /\[([^[\]|]*)\|([^[\]]*)\]/g;
export const macho = s => s.replace(VAR, '$1'), femea = s => s.replace(VAR, '$2');
// O pronome do bichinho em cada idioma: o texto que o português separa por sexo não pode ficar com um deles solto. No português, todo "ele" sem
// variante precisa estar na lista de quem não é o bichinho (um morador, uma coisa, quem joga): idiomas/ele-e-outro.json, pela posição.
const letra = '[\\p{L}\\p{N}]', solta = p => new RegExp(`(?<!${letra})(?:${p})(?!${letra})`, 'iu');
const PRONOME = {pt: solta('ele|dele|nele'), en: solta('he|him|his'), es: solta('él'), fr: solta('il(?! (?:y a|faut|lui faut|y aura))'), de: solta('ihn|ihm'), it: solta('lui'), nl: solta('hij'), pl: solta('jego|niego|nim')};
const marcas = s => (s.match(/\{\d\}/g) ?? []).sort().join();
/** `ler` só muda no teste, que estraga um texto para ver se a conferência acusa. */
export function montar(ler = lerArquivo) {
  const bruto = ler('pt'), pt = bruto.map(macho), dic = {}, fem = {}, erros = [], outro = new Set(JSON.parse(fs.readFileSync(path.join(RAIZ, 'idiomas/ele-e-outro.json'), 'utf8')));
  const dela = (l, v) => { fem[l] = {}; v.forEach((s, i) => { if (typeof s !== 'string') return; if (/[[\]|]/.test(s.replace(VAR, ''))) erros.push(`${l}: colchete torto em "${s}"`); if (femea(s) !== macho(s)) fem[l][i] = femea(s); }); };
  dela('pt', bruto);
  bruto.forEach((s, i) => { if (!outro.has(i) && PRONOME.pt.test(s.replace(VAR, ''))) erros.push(`pt: "${s}" fala do bichinho? Escreva [ele|ela]; se não for ele, ponha a posição ${i} no idiomas/ele-e-outro.json`); });
  if (new Set(pt).size !== pt.length) erros.push('idiomas/pt.json tem texto repetido');
  for (const l of IDIOMAS) {
    const v = ler(l);
    if (v.length !== pt.length) erros.push(`idiomas/${l}.json tem ${v.length} textos; o pt.json tem ${pt.length}`);
    pt.forEach((p, i) => {
      if (typeof v[i] !== 'string' || !v[i].trim()) erros.push(`${l}: falta a tradução de "${p}"`);
      else if (marcas(p) !== marcas(v[i])) erros.push(`${l}: os marcadores de "${p}" não batem`);
    });
    dela(l, v); dic[l] = v.map(s => typeof s === 'string' ? macho(s) : s);
    v.forEach((s, i) => { if (fem.pt[i] && typeof s === 'string' && PRONOME[l].test(s.replace(VAR, ''))) erros.push(`${l}: falta a variante da fêmea em "${s}"`); if (fem.pt[i] && fem[l][i] && marcas(fem[l][i]) !== marcas(pt[i])) erros.push(`${l}: os marcadores da fêmea não batem em "${s}"`); });
  }
  return {pt, fem, erros, js: `/* Textos do jogo e traduções, na mesma ordem. Montado pelo scripts/textos.mjs: não editar à mão. */\nwindow.MopaluKeys=${JSON.stringify(pt)};\nwindow.MopaluDict=${JSON.stringify(dic)};\nwindow.MopaluEla=${JSON.stringify(fem)};\n`};
}
if (process.argv[1] === import.meta.filename) {
  const {erros, js} = montar();
  if (!erros.length && process.argv.includes('--conferir') && fs.readFileSync(SAIDA, 'utf8') !== js) erros.push('jogo/textos.js está velho: rode node scripts/textos.mjs');
  if (erros.length) { console.error(erros.join('\n')); process.exit(1); }
  if (!process.argv.includes('--conferir')) fs.writeFileSync(SAIDA, js);
  console.log('Textos em dia.');
}
