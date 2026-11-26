import { Link } from 'react-router-dom';
import { formatarPreco, onde, periodoCurto, temFonte } from '../utils/formatters';

export default function EventCard({ evento }) {
  const conferido = temFonte(evento);

  return (
    <Link
      to={`/evento/${encodeURIComponent(evento.id)}`}
      className="group flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5 text-inherit no-underline transition hover:-translate-y-0.5 hover:border-blue-900 hover:shadow-md"
    >
      <div>
        <div className="mb-2 flex items-start justify-between gap-3">
          <h3 className="font-serif text-xl font-bold leading-snug text-gray-900 group-hover:text-blue-900">
            {evento.titulo}
          </h3>
          <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-900">
            {evento.tipo || 'Outro'}
          </span>
        </div>

        <p className="mb-3.5 line-clamp-3 text-[0.94rem] text-gray-600">
          {evento.descricao ||
            `${evento.tipo || 'Evento'} organizado por ${
              evento.organizador || 'instituição não informada'
            }.`}
        </p>
      </div>

      <div>
        <div className="mb-3.5 flex flex-wrap gap-x-2 gap-y-1 text-[0.86rem] text-gray-500">
          <span>{periodoCurto(evento)}</span>
          <span>•</span>
          <span>{onde(evento)}</span>
          <span>•</span>
          <span>{formatarPreco(evento)}</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 pt-3">
          {conferido ? (
            <span className="inline-flex items-center rounded-full border border-green-200 bg-green-50 px-2.5 py-0.5 text-xs font-semibold text-green-800">
              Tem fonte oficial
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full border border-gray-200 bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600">
              Fonte pendente
            </span>
          )}

          <span
            title="Identificador único no Firestore"
            className="rounded-md border border-gray-200 bg-gray-100 px-2 py-0.5 font-mono text-xs font-semibold text-gray-600"
          >
            ID: {evento.id}
          </span>
        </div>
      </div>
    </Link>
  );
}
