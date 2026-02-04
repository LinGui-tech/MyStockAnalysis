import React from 'react';
import { BrowserRouter as Router, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './services/AuthContext';
import { StockProvider } from './services/StockContext';
import { getRoutes } from './config/routeConfig';
import Navbar from './components/Navbar';
import LoadingScreen from './components/LoadingScreen';

// Create a client for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
    },
  },
});

// Main app layout component
const AppLayout = ({ children }) => {
  const { isAuthenticated } = useAuth();
  
  return (
    <div className="min-h-screen bg-gray-50">
      {isAuthenticated && <Navbar />}
      <main className={isAuthenticated ? 'pt-16' : ''}>
        {children}
      </main>
    </div>
  );
};

// App content component with routes (login check only)
const AppContent = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <AppLayout>
      <Routes>
        {getRoutes(isAuthenticated)}
      </Routes>
    </AppLayout>
  );
};

// Main App component
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <StockProvider>
            <AppContent />
          </StockProvider>
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
