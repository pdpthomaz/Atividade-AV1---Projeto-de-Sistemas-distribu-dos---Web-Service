import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import EventCard from '../components/EventCard';
import { CONFIG, eventosApi, SEED_EVENTOS } from '../services/api';
import { dias, ESTADOS_BR, fimDe, temFonte, TIPOS } from '../utils/formatters';

export default function EventosPage({ eventos, onReload }) {
  const [q, setQ] = useState('');
  const [uf, setUf] = useState('');
  const [tipo, setTipo] = useState('');
  const [soConferidos, setSoConferidos] = useState(false);
  const [passados, setPassados] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const ufsDisponiveis = useMemo(
    () => [...new Set(eventos.map((e) => e.uf).filter(Boolean))].sort(),
    [eventos]
  );

  const filtrados = useMemo(() => {
    const termo = q.trim().toLowerCase();
    return eventos
      .filter((e) => {
        if (!passados && e.inicio && dias(fimDe(e)) < 0) return false;
        if (uf && e.uf !== uf) return false;
        if (tipo && e.tipo !== tipo) return false;
        if (soConferidos && !temFonte(e)) return false;
        return (
          !termo ||
          [e.titulo, e.cidade, e.organizador, e.descricao, e.id]
            .join(' ')
            .toLowerCase()
            .includes(termo)
        );
      })
      .sort((a, b) => (a.inicio || '9999').localeCompare(b.inicio || '9999'));
  }, [eventos, q, uf, tipo, soConferidos, passados]);

  async function handleSeed() {
    setSeeding(true);
    try {
      for (const item of SEED_EVENTOS) {
        await eventosApi.criar(item);
      }
      await onReload();
    } catch (err) {
      alert('Erro ao popular exemplos via POST: ' + err.message);
    } finally {
      setSeeding(false);
    }
  }

  return (
    <div>
      <section className="pb-5 pt-10">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
          Todos os eventos
        </h1>
        <p className="mt-3 max-w-[64ch] text-[1.06rem] text-gray-600">
          Busque pelo nome ou filtre pelo seu estado. Cada evento tem as datas, como funciona, o
          valor e a fonte oficial divulgada.
        </p>
      </section>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-900">
        <span>
          Banco NoSQL (Firestore) via REST/JSON:{' '}
          <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-xs">
            {CONFIG.baseUrl}/rest/{CONFIG.ra}
          </code>
        </span>
        <span>
          Total no banco: <strong>{eventos.length}</strong> registro(s)
        </span>
      </div>

      <section
        aria-label="Filtros de busca"
        className="mb-5 rounded-xl border border-gray-200 bg-white p-4 sm:p-5"
      >
        <div className="grid gap-3.5 md:grid-cols-[2fr_1fr_1fr]">
          <label className="grid gap-1.5">
            <span className="text-xs font-semibold text-gray-600">Buscar evento</span>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Nome, cidade, organizador ou ID"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm focus:border-blue-900 focus:outline-none"
              />
            </div>
          </label>

          <label className="grid gap-1.5">
            <span className="text-xs font-semibold text-gray-600">Estado</span>
            <select
              value={uf}
              onChange={(e) => setUf(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-blue-900 focus:outline-none"
            >
              <option value="">Todos os estados</option>
              {ufsDisponiveis.map((sigla) => (
                <option key={sigla} value={sigla}>
                  {ESTADOS_BR[sigla] || sigla}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-1.5">
            <span className="text-xs font-semibold text-gray-600">Tipo</span>
            <select
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-blue-900 focus:outline-none"
            >
              <option value="">Todos os tipos</option>
              {TIPOS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-3.5">
          <div className="flex flex-wrap gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={soConferidos}
                onChange={(e) => setSoConferidos(e.target.checked)}
                className="h-4 w-4 accent-blue-900"
              />
              Só eventos com fonte oficial
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={passados}
                onChange={(e) => setPassados(e.target.checked)}
                className="h-4 w-4 accent-blue-900"
              />
              Mostrar já realizados
            </label>
          </div>

          <div aria-live="polite" className="text-sm font-semibold text-gray-600">
            {filtrados.length} {filtrados.length === 1 ? 'evento encontrado' : 'eventos encontrados'}
          </div>
        </div>
      </section>

      {filtrados.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {filtrados.map((e) => (
            <EventCard key={e.id} evento={e} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-8 text-center">
          <p className="mb-4 text-gray-600">Nenhum evento encontrado com os filtros atuais.</p>
          <div className="flex flex-wrap justify-center gap-2.5">
            <Link
              to="/novo"
              className="rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white no-underline hover:bg-blue-800"
            >
              Cadastrar evento
            </Link>
            {eventos.length === 0 && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeed}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 hover:border-gray-900 disabled:opacity-60"
              >
                {seeding ? 'Enviando exemplos via POST…' : 'Popular banco com exemplos (POST)'}
              </button>
            )}
          </div>
        </div>
      )}

      <p className="mt-5 text-sm text-gray-500">
        Outros eventos entram nesta lista conforme os dados oficiais forem conferidos e cadastrados.
      </p>
    </div>
  );
}
