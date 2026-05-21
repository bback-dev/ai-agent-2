import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ErrorProvider } from './context/ErrorContext.jsx';
import Layout from './components/Layout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import AgentsPage from './pages/AgentsPage.jsx';
import AgentDetailPage from './pages/AgentDetailPage.jsx';
import TasksPage from './pages/TasksPage.jsx';
import LogsPage from './pages/LogsPage.jsx';
import StrategiesPage from './pages/StrategiesPage.jsx';

function App() {
  return (
    <ErrorProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/agents" element={<AgentsPage />} />
            <Route path="/agents/:id" element={<AgentDetailPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/logs" element={<LogsPage />} />
            <Route path="/strategies" element={<StrategiesPage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </ErrorProvider>
  );
}

export default App;

