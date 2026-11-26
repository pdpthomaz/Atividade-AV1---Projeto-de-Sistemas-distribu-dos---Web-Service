import { limparEvento } from '../utils/formatters';

export const CONFIG = {
  baseUrl: import.meta.env.VITE_API_BASE_URL || 'https://technoworks.com.br',
  ra: import.meta.env.VITE_STUDENT_RA || '3023101218',
  limite: 100,
};

export const SEED_EVENTOS = [
  {
    titulo: 'Conferência de Jovens',
    tipo: 'Conferência',
    inicio: '2027-02-12',
    fim: '2027-02-14',
    cidade: 'São Paulo',
    uf: 'SP',
    organizador: 'Igreja de exemplo',
    preco: 120,
    fonte: 'https://technoworks.com.br',
    conferidoEm: '2026-11-20',
    descricao: 'Três dias de pregações, louvor e grupos de conversa para jovens e líderes.',
  },
  {
    titulo: 'Retiro de Carnaval',
    tipo: 'Retiro',
    inicio: '2027-02-05',
    fim: '2027-02-09',
    cidade: 'Atibaia',
    uf: 'SP',
    organizador: 'Ministério de exemplo',
    preco: 380,
    fonte: 'https://technoworks.com.br',
    conferidoEm: '2026-11-18',
    descricao: 'Hospedagem, alimentação e programação completa durante o feriado. Vagas limitadas.',
  },
  {
    titulo: 'Noite de Louvor',
    tipo: 'Louvor',
    inicio: '2027-03-20',
    fim: '',
    cidade: 'Campinas',
    uf: 'SP',
    organizador: 'Comunidade de exemplo',
    preco: 0,
    fonte: '',
    conferidoEm: '',
    descricao: 'Entrada gratuita aberta ao público. Leve 1 kg de alimento não perecível.',
  },
  {
    titulo: 'Congresso de Missões',
    tipo: 'Congresso',
    inicio: '2027-04-16',
    fim: '2027-04-18',
    cidade: 'Curitiba',
    uf: 'PR',
    organizador: 'Junta de exemplo',
    preco: null,
    fonte: '',
    conferidoEm: '',
    descricao: 'Plenárias missionárias e oficinas práticas. Preço ainda não divulgado pela organização.',
  },
  {
    titulo: 'Curso de Teologia Bíblica',
    tipo: 'Curso',
    inicio: '2027-03-06',
    fim: '',
    cidade: 'Belo Horizonte',
    uf: 'MG',
    organizador: 'Seminário de exemplo',
    preco: 80,
    fonte: 'https://technoworks.com.br',
    conferidoEm: '2026-11-15',
    descricao: 'Aula intensiva aberta de um sábado, com apostila digital inclusa.',
  },
  {
    titulo: 'Encontro de Casais',
    tipo: 'Outro',
    inicio: '',
    fim: '',
    cidade: 'Recife',
    uf: 'PE',
    organizador: 'Igreja de exemplo',
    preco: null,
    fonte: '',
    conferidoEm: '',
    descricao: 'Programação voltada ao fortalecimento familiar. A data oficial ainda não foi divulgada.',
  },
];

let logs = [];
const listeners = new Set();

export function subscribeLogs(fn) {
  listeners.add(fn);
  fn(logs);
  return () => listeners.delete(fn);
}

function pushLog(entry) {
  logs = [entry, ...logs].slice(0, 15);
  listeners.forEach((fn) => fn(logs));
}

async function request(path = '', options = {}) {
  if (!CONFIG.ra || CONFIG.ra === 'PREENCHA_SEU_RA') {
    throw new Error('Configure seu RA antes de conectar ao banco Firestore.');
  }

  const url = `${CONFIG.baseUrl}/rest/${encodeURIComponent(CONFIG.ra)}${path}`;
  const method = (options.method || 'GET').toUpperCase();
  const headers = {
    Accept: 'application/json',
    ...(options.headers || {}),
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(url, { ...options, method, headers });
  const raw = await res.text();
  let json = null;

  try {
    json = raw ? JSON.parse(raw) : null;
  } catch {
    pushLog({
      id: crypto.randomUUID(),
      hora: new Date().toLocaleTimeString('pt-BR'),
      method,
      url,
      status: res.status,
      reqBody: options.body || null,
      resBody: raw.slice(0, 280),
    });
    throw new Error(`A API retornou uma resposta que não é JSON (HTTP ${res.status}).`);
  }

  pushLog({
    id: crypto.randomUUID(),
    hora: new Date().toLocaleTimeString('pt-BR'),
    method,
    url,
    status: res.status,
    reqBody: options.body || null,
    resBody: JSON.stringify(json).slice(0, 340),
  });

  if (!res.ok) {
    const detalhe =
      json?.mensagem || (Array.isArray(json?.erros) ? json.erros.join(' ') : '');
    throw new Error(detalhe || `Erro HTTP ${res.status} na comunicação com o Web Service.`);
  }

  return json;
}

export const eventosApi = {
  async listar() {
    const data = await request(`?limite=${CONFIG.limite}`);
    if (!Array.isArray(data?.dados)) {
      throw new Error("Formato inesperado da API: lista ausente em 'dados'.");
    }
    return data.dados.map(limparEvento);
  },

  async buscarPorId(id) {
    const data = await request(`/${encodeURIComponent(id)}`);
    if (!data?.dados) {
      throw new Error("Item não encontrado em 'dados'.");
    }
    return limparEvento(data.dados);
  },

  async criar(evento) {
    const { id, _criadoEm, _atualizadoEm, ...campos } = evento;
    const data = await request('', {
      method: 'POST',
      body: JSON.stringify(campos),
    });
    if (!data?.dados) {
      throw new Error("A API não retornou o evento criado em 'dados'.");
    }
    return limparEvento(data.dados);
  },

  async substituir(id, evento) {
    const { id: _ignore, _criadoEm, _atualizadoEm, ...campos } = evento;
    const data = await request(`/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(campos),
    });
    if (!data?.dados) {
      throw new Error("A API não retornou o evento substituído em 'dados'.");
    }
    return limparEvento(data.dados);
  },

  async atualizarParcial(id, camposParciais) {
    const data = await request(`/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(camposParciais),
    });
    if (!data?.dados) {
      throw new Error("A API não retornou o evento atualizado em 'dados'.");
    }
    return limparEvento(data.dados);
  },

  async excluir(id) {
    await request(`/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
