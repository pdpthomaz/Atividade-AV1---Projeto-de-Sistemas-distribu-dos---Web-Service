import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';
import { CardsSkeleton } from './components/SkeletonLoader';
import EventosPage from './pages/EventosPage';
import CalendarioPage from './pages/CalendarioPage';
import CompararPage from './pages/CompararPage';
import EventoDetalhePage from './pages/EventoDetalhePage';
import EventoFormPage from './pages/EventoFormPage';
import FontesPage from './pages/FontesPage';
import { eventosApi } from './services/api';

export default function App() {
  const [eventos, setEventos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [toast, setToast] = useState(null);

  const notify = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const carregarEventos = useCallback(async (options = {}) => {
    setErro('');
    const lista = await eventosApi.listar(options);
    setEventos(lista);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    carregarEventos({ signal: controller.signal })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setErro(`Não foi possível carregar os eventos: ${err.message}`);
      })
      .finally(() => {
        if (!controller.signal.aborted) setCarregando(false);
      });

    return () => controller.abort();
  }, [carregarEventos]);

  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="mx-auto w-full max-w-[960px] flex-1 px-5 pb-16">
          {carregando ? (
            <CardsSkeleton count={4} />
          ) : erro ? (
            <div
              role="alert"
              className="mt-6 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
            >
              {erro}
            </div>
          ) : (
            <Routes>
              <Route path="/" element={<Navigate to="/eventos" replace />} />
              <Route
                path="/eventos"
                element={
                  <EventosPage
                    eventos={eventos}
                    onReload={carregarEventos}
                    notify={notify}
                  />
                }
              />
              <Route path="/calendario" element={<CalendarioPage eventos={eventos} />} />
              <Route
                path="/comparar"
                element={<CompararPage eventos={eventos} notify={notify} />}
              />
              <Route
                path="/evento/:id"
                element={<EventoDetalhePage onReload={carregarEventos} notify={notify} />}
              />
              <Route
                path="/novo"
                element={
                  <EventoFormPage
                    eventos={eventos}
                    onReload={carregarEventos}
                    notify={notify}
                  />
                }
              />
              <Route
                path="/editar/:id"
                element={
                  <EventoFormPage
                    eventos={eventos}
                    onReload={carregarEventos}
                    notify={notify}
                  />
                }
              />
              <Route path="/fontes" element={<FontesPage eventos={eventos} />} />
              <Route path="*" element={<Navigate to="/eventos" replace />} />
            </Routes>
          )}
        </main>
        <Footer />
        <Toast toast={toast} onClose={() => setToast(null)} />
      </div>
    </BrowserRouter>
  );
}
