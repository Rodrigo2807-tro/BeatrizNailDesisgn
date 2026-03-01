import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Agenda } from './pages/Agenda';
import { Clientes } from './pages/Clientes';
import { Servicos } from './pages/Servicos';
import { Financeiro } from './pages/Financeiro';
import { Relatorios } from './pages/Relatorios';
import { Configuracoes } from './pages/Configuracoes';
import { AgendamentoCliente } from './pages/AgendamentoCliente';
import { DailySummaryNotification } from './components/DailySummaryNotification';
import { ThemeProvider } from './components/ThemeProvider';

export default function App() {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          {/* Public Route for Clients */}
          <Route path="/agendar" element={<AgendamentoCliente />} />
          
          {/* Admin Routes with Layout */}
          <Route path="/*" element={
            <>
              <DailySummaryNotification />
              <Layout>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/agenda" element={<Agenda />} />
                  <Route path="/clientes" element={<Clientes />} />
                  <Route path="/servicos" element={<Servicos />} />
                  <Route path="/financeiro" element={<Financeiro />} />
                  <Route path="/relatorios" element={<Relatorios />} />
                  <Route path="/configuracoes" element={<Configuracoes />} />
                </Routes>
              </Layout>
            </>
          } />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}
