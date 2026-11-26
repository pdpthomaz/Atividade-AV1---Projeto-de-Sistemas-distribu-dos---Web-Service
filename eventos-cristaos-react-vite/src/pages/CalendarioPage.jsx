import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import EventCard from '../components/EventCard';
import { cap, dias, fimDe, formatarData } from '../utils/formatters';

export default function CalendarioPage({ eventos }) {
  const grupos = useMemo(() => {
    const ativos = eventos
      .filter((e) => !(e.inicio && dias(fimDe(e)) < 0))
      .sort((a, b) => (a.inicio || '9999').localeCompare(b.inicio || '9999'));

    const acc = {};
    for (const e of ativos) {
      const chave = e.inicio ? e.inicio.slice(0, 7) : 'sem';
      (acc[chave] ??= []).push(e);
    }
    return acc;
  }, [eventos]);

  const chaves = Object.keys(grupos).sort();

  return (
    <div>
      <section className="pb-5 pt-10">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
          Calendário
        </h1>
        <p className="mt-3 max-w-[64ch] text-[1.06rem] text-gray-600">
          Os próximos eventos programados, organizados mês a mês.
        </p>
      </section>

      {chaves.length > 0 ? (
        chaves.map((k) => (
          <section key={k} className="mt-7">
            <h2 className="mb-3.5 font-serif text-xl font-bold text-gray-900">
              {k === 'sem'
                ? 'Data ainda não divulgada'
                : cap(formatarData(`${k}-01`, { month: 'long', year: 'numeric' }))}
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {grupos[k].map((e) => (
                <EventCard key={e.id} evento={e} />
              ))}
            </div>
          </section>
        ))
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-8 text-center">
          <p className="mb-4 text-gray-600">Nenhum evento futuro cadastrado no momento.</p>
          <Link
            to="/novo"
            className="rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white no-underline"
          >
            Cadastrar evento
          </Link>
        </div>
      )}
    </div>
  );
}
