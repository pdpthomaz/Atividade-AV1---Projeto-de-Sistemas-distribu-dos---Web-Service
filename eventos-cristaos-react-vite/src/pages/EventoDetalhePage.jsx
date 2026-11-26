import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CONFIG, eventosApi } from '../services/api';
import {
  baixarIcs,
  formatarData,
  formatarPreco,
  hoje,
  onde,
  periodoLongo,
  safeUrl,
} from '../utils/formatters';

export default function EventoDetalhePage({ onReload }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [evento, setEvento] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copiado, setCopiado] = useState(false);
  const [patching, setPatching] = useState(false);

  async function carregar() {
    setLoading(true);
    try {
      const dado = await eventosApi.buscarPorId(id);
      setEvento(dado);
    } catch {
      setEvento(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregar();
  }, [id]);

  async function handleCopiarId() {
    if (!evento?.id) return;
    await navigator.clipboard?.writeText(evento.id);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  async function handlePatchConferir() {
    setPatching(true);
    try {
      const atualizado = await eventosApi.atualizarParcial(evento.id, {
        conferidoEm: hoje(),
      });
      setEvento(atualizado);
      await onReload();
    } catch (err) {
      alert('Erro ao executar PATCH: ' + err.message);
    } finally {
      setPatching(false);
    }
  }

  async function handleDelete() {
    if (!confirm(`Excluir permanentemente "${evento.titulo}" (ID: ${evento.id})?`)) return;
    try {
      await eventosApi.excluir(evento.id);
      await onReload();
      navigate('/eventos');
    } catch (err) {
      alert('Erro ao excluir (DELETE): ' + err.message);
    }
  }

  if (loading) {
    return (
      <p className="pt-10 text-gray-600">
        Consultando documento na API (
        <code className="font-mono text-xs">
          GET /rest/{CONFIG.ra}/{id}
        </code>
        )…
      </p>
    );
  }

  if (!evento) {
    return (
      <div className="mt-10 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-8 text-center">
        <p className="mb-4 text-gray-600">
          Evento não encontrado no banco. Ele pode ter sido excluído.
        </p>
        <Link
          to="/eventos"
          className="rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white no-underline"
        >
          Voltar para todos os eventos
        </Link>
      </div>
    );
  }

  const linkFonte = safeUrl(evento.fonte);

  return (
    <div className="pt-7">
      <p className="mb-4">
        <Link to="/eventos" className="text-sm font-medium text-blue-900 hover:underline">
          ← Voltar para todos os eventos
        </Link>
      </p>

      <article className="rounded-xl border border-gray-200 bg-white p-6 sm:p-8">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-blue-50 px-3 py-0.5 text-xs font-semibold text-blue-900">
            {evento.tipo || 'Outro'}
          </span>
          {linkFonte ? (
            <span className="rounded-full border border-green-200 bg-green-50 px-3 py-0.5 text-xs font-semibold text-green-800">
              Tem fonte oficial
            </span>
          ) : (
            <span className="rounded-full border border-gray-200 bg-gray-100 px-3 py-0.5 text-xs font-semibold text-gray-600">
              Fonte pendente
            </span>
          )}
        </div>

        <h1 className="font-serif text-3xl font-bold text-gray-900">{evento.titulo}</h1>

        <dl className="my-6 grid gap-x-5 gap-y-3 border-y border-gray-200 py-5 sm:grid-cols-[160px_1fr]">
          <dt className="text-sm font-semibold text-gray-600">ID (Firestore)</dt>
          <dd className="flex flex-wrap items-center gap-2">
            <span className="rounded border border-gray-200 bg-gray-100 px-2 py-0.5 font-mono text-xs font-semibold text-gray-800">
              {evento.id}
            </span>
            <button
              type="button"
              onClick={handleCopiarId}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-gray-700 hover:border-gray-900"
            >
              {copiado ? 'ID copiado!' : 'Copiar ID'}
            </button>
          </dd>

          <dt className="text-sm font-semibold text-gray-600">Quando</dt>
          <dd>{periodoLongo(evento)}</dd>

          <dt className="text-sm font-semibold text-gray-600">Onde</dt>
          <dd>{onde(evento)}</dd>

          <dt className="text-sm font-semibold text-gray-600">Organização</dt>
          <dd>{evento.organizador || 'Não informada'}</dd>

          <dt className="text-sm font-semibold text-gray-600">Investimento</dt>
          <dd>{formatarPreco(evento)}</dd>

          <dt className="text-sm font-semibold text-gray-600">Fonte oficial</dt>
          <dd>
            {linkFonte ? (
              <a
                href={linkFonte}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-900 underline"
              >
                {linkFonte}
              </a>
            ) : (
              'Não informada. Confirme com o organizador antes de ir.'
            )}
            {evento.conferidoEm &&
              ` — conferido em ${formatarData(evento.conferidoEm, {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}`}
          </dd>

          {evento._atualizadoEm && (
            <>
              <dt className="text-sm font-semibold text-gray-600">Atualizado em</dt>
              <dd>{new Date(evento._atualizadoEm).toLocaleString('pt-BR')}</dd>
            </>
          )}
        </dl>

        {evento.descricao && (
          <p className="max-w-[68ch] whitespace-pre-line text-gray-800">{evento.descricao}</p>
        )}

        <div className="mt-6 flex flex-wrap gap-2.5">
          {evento.inicio && (
            <button
              type="button"
              onClick={() => baixarIcs(evento)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 hover:border-gray-900"
            >
              Salvar no calendário (.ics)
            </button>
          )}
          <button
            type="button"
            disabled={patching}
            onClick={handlePatchConferir}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 hover:border-gray-900 disabled:opacity-60"
          >
            {patching ? 'Atualizando…' : 'Conferir hoje (PATCH)'}
          </button>
          <Link
            to={`/editar/${encodeURIComponent(evento.id)}`}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 no-underline hover:border-gray-900"
          >
            Editar completo (PUT)
          </Link>
          <button
            type="button"
            onClick={handleDelete}
            className="rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 hover:border-red-700 hover:bg-red-50"
          >
            Excluir (DELETE)
          </button>
        </div>
      </article>
    </div>
  );
}
