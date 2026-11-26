import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatarPreco, onde, periodoLongo, temFonte } from '../utils/formatters';

export default function CompararPage({ eventos }) {
  const [selecionadosIds, setSelecionadosIds] = useState([]);

  useEffect(() => {
    setSelecionadosIds((prev) => {
      const validos = prev.filter((id) => eventos.some((e) => e.id === id));
      if (validos.length > 0) return validos;
      return eventos.slice(0, Math.min(2, eventos.length)).map((e) => e.id);
    });
  }, [eventos]);

  function toggleId(id) {
    setSelecionadosIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        alert('Selecione no máximo 3 eventos para comparar.');
        return prev;
      }
      return [...prev, id];
    });
  }

  const selecionados = eventos.filter((e) => selecionadosIds.includes(e.id));

  return (
    <div>
      <section className="pb-5 pt-10">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
          Comparar eventos
        </h1>
        <p className="mt-3 max-w-[64ch] text-[1.06rem] text-gray-600">
          Selecione até 3 eventos cadastrados para comparar datas, cidade, investimento e status da
          fonte lado a lado.
        </p>
      </section>

      {eventos.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-8 text-center">
          <p className="mb-4 text-gray-600">Cadastre eventos no banco para compará-los aqui.</p>
          <Link
            to="/novo"
            className="rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white no-underline"
          >
            Cadastrar evento
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-5 rounded-xl border border-gray-200 bg-white p-4">
            <div className="flex flex-wrap gap-4">
              {eventos.map((e) => (
                <label
                  key={e.id}
                  className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700"
                >
                  <input
                    type="checkbox"
                    checked={selecionadosIds.includes(e.id)}
                    onChange={() => toggleId(e.id)}
                    className="h-4 w-4 accent-blue-900"
                  />
                  <span>
                    {e.titulo} <small className="font-mono text-gray-400">({e.id})</small>
                  </span>
                </label>
              ))}
            </div>
          </div>

          {selecionados.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
              <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="w-44 px-4 py-3.5 font-semibold text-gray-600">Critério</th>
                    {selecionados.map((e) => (
                      <th key={e.id} className="px-4 py-3.5 font-serif text-base font-bold">
                        <Link
                          to={`/evento/${encodeURIComponent(e.id)}`}
                          className="text-blue-900 hover:underline"
                        >
                          {e.titulo}
                        </Link>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  <tr>
                    <th className="bg-gray-50 px-4 py-3 font-semibold text-gray-600">
                      ID (Firestore)
                    </th>
                    {selecionados.map((e) => (
                      <td key={e.id} className="px-4 py-3">
                        <span className="rounded border border-gray-200 bg-gray-100 px-2 py-0.5 font-mono text-xs font-semibold">
                          {e.id}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th className="bg-gray-50 px-4 py-3 font-semibold text-gray-600">Categoria</th>
                    {selecionados.map((e) => (
                      <td key={e.id} className="px-4 py-3">
                        {e.tipo || 'Outro'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th className="bg-gray-50 px-4 py-3 font-semibold text-gray-600">Período</th>
                    {selecionados.map((e) => (
                      <td key={e.id} className="px-4 py-3">
                        {periodoLongo(e)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th className="bg-gray-50 px-4 py-3 font-semibold text-gray-600">Local</th>
                    {selecionados.map((e) => (
                      <td key={e.id} className="px-4 py-3">
                        {onde(e)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th className="bg-gray-50 px-4 py-3 font-semibold text-gray-600">
                      Investimento
                    </th>
                    {selecionados.map((e) => (
                      <td key={e.id} className="px-4 py-3">
                        {formatarPreco(e)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th className="bg-gray-50 px-4 py-3 font-semibold text-gray-600">
                      Organizador
                    </th>
                    {selecionados.map((e) => (
                      <td key={e.id} className="px-4 py-3">
                        {e.organizador || 'Não informado'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th className="bg-gray-50 px-4 py-3 font-semibold text-gray-600">
                      Fonte oficial
                    </th>
                    {selecionados.map((e) => (
                      <td key={e.id} className="px-4 py-3">
                        {temFonte(e) ? (
                          <span className="rounded-full border border-green-200 bg-green-50 px-2.5 py-0.5 text-xs font-semibold text-green-800">
                            Conferida
                          </span>
                        ) : (
                          'Não informada'
                        )}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-8 text-center text-gray-600">
              Marque pelo menos um evento acima para comparar.
            </div>
          )}
        </>
      )}
    </div>
  );
}
