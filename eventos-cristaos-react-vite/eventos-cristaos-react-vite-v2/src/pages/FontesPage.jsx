import { Link } from 'react-router-dom';
import { formatarData, onde, safeUrl, temFonte } from '../utils/formatters';

export default function FontesPage({ eventos }) {
  const comFonte = eventos.filter(temFonte);

  return (
    <div>
      <section className="pb-5 pt-10">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
          Fontes oficiais
        </h1>
        <p className="mt-3 max-w-[64ch] text-[1.06rem] text-gray-600">
          Transparência dos links e datas de conferência registrados para os eventos do banco.
        </p>
      </section>

      {comFonte.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {comFonte.map((e) => (
            <div key={e.id} className="card-editorial flex flex-col justify-between">
              <div>
                <div className="mb-2 flex items-start justify-between gap-3">
                  <h3 className="font-serif text-xl font-bold text-gray-900">{e.titulo}</h3>
                  <span className="badge-id">ID: {e.id}</span>
                </div>
                <p className="mb-4 text-sm text-gray-600">
                  Organizador: {e.organizador || 'Não informado'} • {onde(e)}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 pt-3">
                <a
                  href={safeUrl(e.fonte)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-blue-900 hover:underline"
                >
                  Abrir site oficial ↗
                </a>
                <span className="pill-ok">
                  {e.conferidoEm
                    ? `Conferido em ${formatarData(e.conferidoEm, {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                      })}`
                    : 'Link verificado'}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-8 text-center">
          <p className="mb-4 text-gray-600">
            Nenhum evento possui link de fonte oficial cadastrado ainda.
          </p>
          <Link to="/novo" className="btn-primary">
            Cadastrar evento com fonte
          </Link>
        </div>
      )}
    </div>
  );
}
