import { Routes, Route } from 'react-router-dom';
import { Toaster } from './components/shared/Toast';
import { ErrorBoundary } from './components/shared/ErrorBoundary';
import DashboardPage from './pages/DashboardPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Toaster />
    </ErrorBoundary>
  );
}

export default App;