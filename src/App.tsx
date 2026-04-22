import { AppProvider, useApp } from './context/AppContext';
import LoginPage from './components/LoginPage';
import MainLayout from './components/MainLayout';

function AppContent() {
  const { activePage } = useApp();
  if (activePage === 'login') return <LoginPage />;
  return <MainLayout />;
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
