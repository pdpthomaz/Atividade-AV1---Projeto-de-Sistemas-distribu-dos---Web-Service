export const TIPOS = ['Conferência', 'Retiro', 'Louvor', 'Congresso', 'Curso', 'Outro'];

export const ESTADOS_BR = {
  AC: 'Acre',
  AL: 'Alagoas',
  AP: 'Amapá',
  AM: 'Amazonas',
  BA: 'Bahia',
  CE: 'Ceará',
  DF: 'Distrito Federal',
  ES: 'Espírito Santo',
  GO: 'Goiás',
  MA: 'Maranhão',
  MT: 'Mato Grosso',
  MS: 'Mato Grosso do Sul',
  MG: 'Minas Gerais',
  PA: 'Pará',
  PB: 'Paraíba',
  PR: 'Paraná',
  PE: 'Pernambuco',
  PI: 'Piauí',
  RJ: 'Rio de Janeiro',
  RN: 'Rio Grande do Norte',
  RS: 'Rio Grande do Sul',
  RO: 'Rondônia',
  RR: 'Roraima',
  SC: 'Santa Catarina',
  SP: 'São Paulo',
  SE: 'Sergipe',
  TO: 'Tocantins',
};

export const safeUrl = (u) => (/^https?:\/\//i.test(u || '') ? u : '');
export const okData = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '');

export const ms = (s) => {
  const [a, b, c] = s.split('-').map(Number);
  return Date.UTC(a, b - 1, c);
};

export const hoje = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());

export const dias = (s) => Math.round((ms(s) - ms(hoje())) / 864e5);

export const formatarData = (s, opts) =>
  new Date(ms(s)).toLocaleDateString('pt-BR', { timeZone: 'UTC', ...opts });

export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const fimDe = (e) => (e.fim && e.fim >= e.inicio ? e.fim : e.inicio);

export const limparEvento = (e) => ({
  ...e,
  id: String(e.id ?? e._id ?? ''),
  inicio: okData(e.inicio) ? e.inicio : '',
  fim: okData(e.fim) ? e.fim : '',
  conferidoEm: okData(e.conferidoEm) ? e.conferidoEm : '',
});

/**
 * Remove campos vazios/nulos antes de enviar JSON ao Firestore (POST / PUT),
 * aproveitando o modelo schema-less do banco NoSQL e reduzindo o payload.
 */
export const limparPayload = (obj) =>
  Object.fromEntries(
    Object.entries(obj).filter(
      ([, valor]) => valor !== '' && valor !== null && valor !== undefined
    )
  );

export const periodoCurto = (e) => {
  if (!e.inicio) return 'Data a definir';
  const fmt = (x) => formatarData(x, { day: 'numeric', month: 'short', year: 'numeric' });
  return e.fim && e.fim > e.inicio ? `${fmt(e.inicio)} a ${fmt(e.fim)}` : fmt(e.inicio);
};

export const periodoLongo = (e) => {
  if (!e.inicio) return 'Data ainda não divulgada';
  const fmt = (x) => formatarData(x, { day: 'numeric', month: 'long', year: 'numeric' });
  return e.fim && e.fim > e.inicio ? `${fmt(e.inicio)} a ${fmt(e.fim)}` : fmt(e.inicio);
};

export const onde = (e) => [e.cidade, e.uf].filter(Boolean).join('/') || 'Local a definir';

export const formatarPreco = (e) => {
  if (e.preco == null || e.preco === '') return 'Preço não divulgado';
  if (Number(e.preco) === 0) return 'Entrada gratuita';
  return Number(e.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};

export const temFonte = (e) => Boolean(safeUrl(e.fonte));

export function baixarIcs(e) {
  if (!e.inicio) return;
  const p = (s) => s.replaceAll('-', '');
  const t = (s) => String(s || '').replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');
  const f = new Date(ms(fimDe(e)) + 864e5).toISOString().slice(0, 10);
  const txt = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Eventos cristaos//PT',
    'BEGIN:VEVENT',
    `UID:${e.id}@eventos-cristaos`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART;VALUE=DATE:${p(e.inicio)}`,
    `DTEND;VALUE=DATE:${p(f)}`,
    `SUMMARY:${t(e.titulo)}`,
    `LOCATION:${t(onde(e))}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' }));
  a.download = `evento-${e.id || 'calendario'}.ics`;
  a.click();
  URL.revokeObjectURL(a.href);
}
