import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { clearLogs, subscribeLogs } from '../services/api';

function statusBadgeClass(status) {
  if (status >= 200 && status < 300) {
    return 'border-emerald-200 bg-emerald-50 text-emerald-800';
  }
  return 'border-red-200 bg-red-50 text-red-800';
}

export default function Footer() {
  const [logs, setLogs] = useState([]);

  useEffect(() => subscribeLogs(setLogs), []);

  return (
    <footer className="border-t border-gray-200 bg-white py-9 text-sm text-gray-600">
      <div className="mx-auto max-w-[960px] px-5">
        <div className="grid gap-6 md:grid-cols-[2fr_1fr] md:items-start">
          <div>
            <p className="mb-2 font-serif text-[1.05rem] font-bold text-gray-900">
              Eventos cristãos que vão acontecer
            </p>
            <p className="max-w-[54ch] leading-relaxed">
              Todas as datas e valores vêm dos sites oficiais de cada evento, com a data em que
              foram conferidos. Antes de ir ou se inscrever, confira sempre a divulgação oficial do
              organizador.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2 md:justify-end">
            <Link to="/eventos" className="font-medium text-gray-600 hover:text-gray-900">
              Eventos
            </Link>
            <Link to="/calendario" className="font-medium text-gray-600 hover:text-gray-900">
              Calendário
            </Link>
            <Link to="/comparar" className="font-medium text-gray-600 hover:text-gray-900">
              Comparar
            </Link>
            <Link to="/novo" className="font-medium text-gray-600 hover:text-gray-900">
              Cadastrar
            </Link>
            <Link to="/fontes" className="font-medium text-gray-600 hover:text-gray-900">
              Fontes
            </Link>
          </div>
        </div>

        <details className="mt-6 rounded-lg border border-gray-200 bg-[#F8F9FB] px-4 py-2.5">
          <summary className="cursor-pointer text-[0.86rem] font-semibold text-gray-900">
            Monitor de Requisições REST / JSON — Firestore (Technoworks) ({logs.length})
          </summary>

          <div className="mt-2 space-y-2">
            {logs.length > 0 && (
              <div className="flex justify-end">
                <button type="button" onClick={clearLogs} className="btn-mini">
                  Limpar logs
                </button>
              </div>
            )}

            {logs.length === 0 ? (
              <p className="text-xs text-gray-500">Nenhuma requisição realizada ainda.</p>
            ) : (
              logs.map((l) => (
                <div
                  key={l.id}
                  className="overflow-x-auto border-t border-gray-200 pt-2 font-mono text-xs leading-relaxed"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-blue-900">{l.method}</span>
                    <span className="break-all text-gray-800">{l.url}</span>
                    <span
                      className={`rounded border px-1.5 py-0.5 text-[11px] font-bold ${statusBadgeClass(
                        l.status
                      )}`}
                    >
                      HTTP {l.status}
                    </span>
                    <span className="text-gray-500">({l.hora})</span>
                  </div>
                  {l.reqBody && <div className="mt-1 text-gray-700">Request JSON: {l.reqBody}</div>}
                  <div className="mt-0.5 text-gray-600">Response JSON: {l.resBody}</div>
                </div>
              ))
            )}
          </div>
        </details>
      </div>
    </footer>
  );
}
