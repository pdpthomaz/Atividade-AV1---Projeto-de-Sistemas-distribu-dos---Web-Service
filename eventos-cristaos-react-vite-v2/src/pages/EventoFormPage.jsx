import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { DetailSkeleton } from '../components/SkeletonLoader';
import { eventosApi } from '../services/api';
import { ESTADOS_BR, safeUrl, TIPOS } from '../utils/formatters';

const FORM_INICIAL = {
  titulo: '',
  tipo: 'Conferência',
  inicio: '',
  fim: '',
  cidade: '',
  uf: '',
  organizador: '',
  preco: '',
  fonte: '',
  conferidoEm: '',
  descricao: '',
};

function mapEventoToForm(ev) {
  return {
    titulo: ev.titulo || '',
    tipo: ev.tipo || 'Conferência',
    inicio: ev.inicio || '',
    fim: ev.fim || '',
    cidade: ev.cidade || '',
    uf: ev.uf || '',
    organizador: ev.organizador || '',
    preco: ev.preco ?? '',
    fonte: ev.fonte || '',
    conferidoEm: ev.conferidoEm || '',
    descricao: ev.descricao || '',
  };
}

export default function EventoFormPage({ eventos, onReload, notify }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdicao = Boolean(id);

  const [form, setForm] = useState(FORM_INICIAL);
  const [carregandoItem, setCarregandoItem] = useState(isEdicao);
  const [naoEncontrado, setNaoEncontrado] = useState(false);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!isEdicao) {
      setForm(FORM_INICIAL);
      setCarregandoItem(false);
      setNaoEncontrado(false);
      return undefined;
    }

    const emMemoria = eventos.find((e) => e.id === id);
    if (emMemoria) {
      setForm(mapEventoToForm(emMemoria));
      setCarregandoItem(false);
      setNaoEncontrado(false);
      return undefined;
    }

    const controller = new AbortController();
    setCarregandoItem(true);
    eventosApi
      .buscarPorId(id, { signal: controller.signal })
      .then((remoto) => {
        setForm(mapEventoToForm(remoto));
        setNaoEncontrado(false);
        setCarregandoItem(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setNaoEncontrado(true);
        setCarregandoItem(false);
      });

    return () => controller.abort();
  }, [id, isEdicao, eventos]);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(ev) {
    ev.preventDefault();
    setErro('');

    const titulo = form.titulo.trim();
    if (!titulo) return setErro('Informe o nome do evento.');
    if (form.fim && !form.inicio) {
      return setErro('Informe a data de início ou limpe a data de fim.');
    }
    if (form.fim && form.fim < form.inicio) {
      return setErro('A data de fim não pode ser anterior ao início.');
    }
    if (form.fonte && !safeUrl(form.fonte)) {
      return setErro('O link da fonte precisa começar com http:// ou https://.');
    }

    const payload = {
      titulo,
      tipo: form.tipo,
      inicio: form.inicio,
      fim: form.fim,
      cidade: form.cidade.trim(),
      uf: form.uf.trim().toUpperCase(),
      organizador: form.organizador.trim(),
      preco: form.preco === '' ? null : Number(form.preco),
      fonte: form.fonte.trim(),
      conferidoEm: form.conferidoEm,
      descricao: form.descricao.trim(),
    };

    setSalvando(true);
    try {
      const salvo = isEdicao
        ? await eventosApi.substituir(id, payload)
        : await eventosApi.criar(payload);
      await onReload();
      notify?.(
        isEdicao
          ? 'Alterações salvas via PUT no Firestore.'
          : `Evento criado via POST (ID: ${salvo.id}).`
      );
      navigate(salvo.id ? `/evento/${encodeURIComponent(salvo.id)}` : '/eventos');
    } catch (err) {
      setErro('Não foi possível salvar: ' + err.message);
      setSalvando(false);
    }
  }

  if (carregandoItem) {
    return <DetailSkeleton />;
  }

  if (isEdicao && naoEncontrado) {
    return (
      <div className="mt-10 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-8 text-center">
        <p className="mb-4 text-gray-600">
          Não foi possível localizar o evento com ID <code className="font-mono">{id}</code>.
        </p>
        <Link to="/eventos" className="btn-primary">
          Voltar para todos os eventos
        </Link>
      </div>
    );
  }

  return (
    <div>
      <section className="pb-5 pt-10">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
          {isEdicao ? 'Editar evento' : 'Cadastrar evento'}
        </h1>
        <p className="mt-3 max-w-[64ch] text-[1.06rem] text-gray-600">
          {isEdicao ? (
            <>
              Atualização completa via <code className="font-mono text-sm">PUT</code> no documento{' '}
              <code className="font-mono text-sm">{id}</code>.
            </>
          ) : (
            <>
              Criação de novo registro via <code className="font-mono text-sm">POST</code> no
              Firestore.
            </>
          )}
        </p>
      </section>

      <div className="card-editorial max-w-[620px] p-6">
        <form onSubmit={handleSubmit} noValidate className="grid gap-4">
          <label className="grid gap-1.5 text-sm font-semibold">
            Nome do evento (obrigatório)
            <input
              type="text"
              maxLength={120}
              value={form.titulo}
              onChange={(e) => updateField('titulo', e.target.value)}
              className="input-base font-normal"
            />
          </label>

          <label className="grid gap-1.5 text-sm font-semibold">
            Tipo
            <select
              value={form.tipo}
              onChange={(e) => updateField('tipo', e.target.value)}
              className="input-base font-normal"
            >
              {TIPOS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-semibold">
              Data de início
              <input
                type="date"
                value={form.inicio}
                onChange={(e) => updateField('inicio', e.target.value)}
                className="input-base font-normal"
              />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold">
              Data de fim
              <input
                type="date"
                value={form.fim}
                onChange={(e) => updateField('fim', e.target.value)}
                className="input-base font-normal"
              />
            </label>
          </div>
          <p className="-mt-2 text-xs text-gray-500">
            Deixe as datas em branco caso o organizador ainda não tenha divulgado.
          </p>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-semibold">
              Cidade
              <input
                type="text"
                value={form.cidade}
                onChange={(e) => updateField('cidade', e.target.value)}
                className="input-base font-normal"
              />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold">
              Estado (UF)
              <select
                value={form.uf}
                onChange={(e) => updateField('uf', e.target.value)}
                className="input-base font-normal"
              >
                <option value="">Selecione...</option>
                {Object.entries(ESTADOS_BR).map(([sigla, nome]) => (
                  <option key={sigla} value={sigla}>
                    {sigla} — {nome}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="grid gap-1.5 text-sm font-semibold">
            Organizador
            <input
              type="text"
              value={form.organizador}
              onChange={(e) => updateField('organizador', e.target.value)}
              className="input-base font-normal"
            />
          </label>

          <label className="grid gap-1.5 text-sm font-semibold">
            Preço em reais (R$)
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.preco}
              onChange={(e) => updateField('preco', e.target.value)}
              className="input-base font-normal"
            />
          </label>
          <p className="-mt-2 text-xs text-gray-500">
            Em branco: não divulgado. 0: entrada gratuita.
          </p>

          <label className="grid gap-1.5 text-sm font-semibold">
            Link da fonte oficial
            <input
              type="url"
              placeholder="https://"
              value={form.fonte}
              onChange={(e) => updateField('fonte', e.target.value)}
              className="input-base font-normal"
            />
          </label>

          <label className="grid gap-1.5 text-sm font-semibold">
            Data em que a fonte foi conferida
            <input
              type="date"
              value={form.conferidoEm}
              onChange={(e) => updateField('conferidoEm', e.target.value)}
              className="input-base font-normal"
            />
          </label>

          <label className="grid gap-1.5 text-sm font-semibold">
            Como funciona / Descrição
            <textarea
              rows={5}
              maxLength={2000}
              value={form.descricao}
              onChange={(e) => updateField('descricao', e.target.value)}
              className="input-base font-normal"
            />
          </label>

          {erro && (
            <p role="alert" className="text-sm font-semibold text-red-700">
              {erro}
            </p>
          )}

          <div className="mt-2 flex flex-wrap gap-2.5">
            <button type="submit" disabled={salvando} className="btn-primary">
              {salvando
                ? 'Salvando…'
                : isEdicao
                ? 'Salvar alterações (PUT)'
                : 'Publicar evento (POST)'}
            </button>
            <Link to="/eventos" className="btn-secondary">
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
