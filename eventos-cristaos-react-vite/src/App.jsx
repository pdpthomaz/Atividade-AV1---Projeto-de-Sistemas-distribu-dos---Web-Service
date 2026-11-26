import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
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

  const carregarEventos = useCallback(async () => {
    setErro('');
    const lista = await eventosApi.listar();
    setEventos(lista);
  }, []);

  useEffect(() => {
    carregarEventos()
      .catch((err) => setErro(`Não foi possível carregar os eventos: ${err.message}`))
      .finally(() => setCarregando(false));
  }, [carregarEventos]);

  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="mx-auto w-full max-w-[960px] flex-1 px-5 pb-16">
          {carregando ? (
            <p className="pt-10 text-gray-600">Carregando eventos do Firestore…</p>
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
                element={<EventosPage eventos={eventos} onReload={carregarEventos} />}
              />
              <Route path="/calendario" element={<CalendarioPage eventos={eventos} />} />
              <Route path="/comparar" element={<CompararPage eventos={eventos} />} />
              <Route
                path="/evento/:id"
                element={<EventoDetalhePage onReload={carregarEventos} />}
              />
              <Route
                path="/novo"
                element={<EventoFormPage eventos={eventos} onReload={carregarEventos} />}
              />
              <Route
                path="/editar/:id"
                element={<EventoFormPage eventos={eventos} onReload={carregarEventos} />}
              />
              <Route path="/fontes" element={<FontesPage eventos={eventos} />} />
              <Route path="*" element={<Navigate to="/eventos" replace />} />
            </Routes>
          )}
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
