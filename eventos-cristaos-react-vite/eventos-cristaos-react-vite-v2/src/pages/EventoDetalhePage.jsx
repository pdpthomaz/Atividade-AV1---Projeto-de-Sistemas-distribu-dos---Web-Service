import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { DetailSkeleton } from '../components/SkeletonLoader';
import { eventosApi } from '../services/api';
import {
  baixarIcs,
  formatarData,
  formatarPreco,
  hoje,
  onde,
  periodoLongo,
  safeUrl,
} from '../utils/formatters';

export default function EventoDetalhePage({ onReload, notify }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [evento, setEvento] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copiado, setCopiado] = useState(false);
  const [patching, setPatching] = useState(false);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [deletando, setDeletando] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setConfirmandoExclusao(false);

    eventosApi
      .buscarPorId(id, { signal: controller.signal })
      .then((dado) => {
        setEvento(dado);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setEvento(null);
        setLoading(false);
      });

    return () => controller.abort();
  }, [id]);

  useEffect(() => {
    if (!confirmandoExclusao) return undefined;
    const timer = setTimeout(() => setConfirmandoExclusao(false), 4500);
    return () => clearTimeout(timer);
  }, [confirmandoExclusao]);

  async function handleCopiarId() {
    if (!evento?.id) return;
    await navigator.clipboard?.writeText(evento.id);
    setCopiado(true);
    notify?.(`ID "${evento.id}" copiado para a área de transferência.`);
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
      notify?.('Data de conferência atualizada via PATCH.');
    } catch (err) {
      notify?.('Erro ao executar PATCH: ' + err.message, 'error');
    } finally {
      setPatching(false);
    }
  }

  async function handleDelete() {
    if (!confirmandoExclusao) {
      setConfirmandoExclusao(true);
      return;
    }
    setDeletando(true);
    try {
      await eventosApi.excluir(evento.id);
      await onReload();
      notify?.(`Evento "${evento.titulo}" removido via DELETE.`);
      navigate('/eventos');
    } catch (err) {
      notify?.('Erro ao excluir (DELETE): ' + err.message, 'error');
      setDeletando(false);
      setConfirmandoExclusao(false);
    }
  }

  if (loading) {
    return <DetailSkeleton />;
  }

  if (!evento) {
    return (
      <div className="mt-10 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-8 text-center">
        <p className="mb-4 text-gray-600">
          Evento não encontrado no banco. Ele pode ter sido excluído.
        </p>
        <Link to="/eventos" className="btn-primary">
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

      <article className="card-editorial p-6 sm:p-8">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="pill-tipo">{evento.tipo || 'Outro'}</span>
          {linkFonte ? (
            <span className="pill-ok">Tem fonte oficial</span>
          ) : (
            <span className="pill-neutro">Fonte pendente</span>
          )}
        </div>

        <h1 className="font-serif text-3xl font-bold text-gray-900">{evento.titulo}</h1>

        <dl className="my-6 grid gap-x-5 gap-y-3 border-y border-gray-200 py-5 sm:grid-cols-[160px_1fr]">
          <dt className="text-sm font-semibold text-gray-600">ID (Firestore)</dt>
          <dd className="flex flex-wrap items-center gap-2">
            <span className="badge-id">{evento.id}</span>
            <button type="button" onClick={handleCopiarId} className="btn-mini">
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
            <button type="button" onClick={() => baixarIcs(evento)} className="btn-secondary">
              Salvar no calendário (.ics)
            </button>
          )}
          <button
            type="button"
            disabled={patching}
            onClick={handlePatchConferir}
            className="btn-secondary"
          >
            {patching ? 'Atualizando…' : 'Conferir hoje (PATCH)'}
          </button>
          <Link to={`/editar/${encodeURIComponent(evento.id)}`} className="btn-secondary">
            Editar completo (PUT)
          </Link>
          <button
            type="button"
            disabled={deletando}
            onClick={handleDelete}
            className={confirmandoExclusao ? 'btn-danger-confirm' : 'btn-danger'}
          >
            {deletando
              ? 'Excluindo…'
              : confirmandoExclusao
              ? 'Confirmar exclusão? (clique novamente)'
              : 'Excluir (DELETE)'}
          </button>
        </div>
      </article>
    </div>
  );
}
