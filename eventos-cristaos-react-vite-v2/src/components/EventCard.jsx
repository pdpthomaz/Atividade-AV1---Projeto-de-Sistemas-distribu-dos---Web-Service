import { Link } from 'react-router-dom';
import { formatarPreco, onde, periodoCurto, temFonte } from '../utils/formatters';

export default function EventCard({ evento }) {
  const conferido = temFonte(evento);

  return (
    <Link
      to={`/evento/${encodeURIComponent(evento.id)}`}
      className="card-editorial group flex flex-col justify-between text-inherit no-underline hover:-translate-y-0.5 hover:border-blue-900 hover:shadow-md"
    >
      <div>
        <div className="mb-2 flex items-start justify-between gap-3">
          <h3 className="font-serif text-xl font-bold leading-snug text-gray-900 group-hover:text-blue-900">
            {evento.titulo}
          </h3>
          <span className="pill-tipo">{evento.tipo || 'Outro'}</span>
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
            <span className="pill-ok">Tem fonte oficial</span>
          ) : (
            <span className="pill-neutro">Fonte pendente</span>
          )}

          <span title="Identificador único no Firestore" className="badge-id">
            ID: {evento.id}
          </span>
        </div>
      </div>
    </Link>
  );
}
