
import { Route, Navigate } from 'react-router-dom';
import Login from '../pages/Login';
import Register from '../pages/Register';
import ForgotPassword from '../pages/ForgotPassword';
import Dashboard from '../pages/Dashboard';
import StockList from '../pages/StockList';
import Profile from '../pages/Profile';
import StockDetail from '../pages/StockDetail';
import StockAnalysisPage from '../pages/StockAnalysisPage';
import StockDiagnosisChat from '../pages/StockDiagnosisChat';
import BatchDataProcessingPage from '../pages/BatchDataProcessingPage';

const PublicRouteElement = ({ element, isAuthenticated }) => {
  return !isAuthenticated ? element : <Navigate to="/dashboard" replace />;
};

export const getRoutes = (isAuthenticated) => {
  return (
    <>
      <Route path="/" element={<Navigate to="/login" replace />} />
      
      <Route
        path="/login"
        element={<PublicRouteElement element={<Login />} isAuthenticated={isAuthenticated} />}
      />
      <Route
        path="/register"
        element={<PublicRouteElement element={<Register />} isAuthenticated={isAuthenticated} />}
      />
      <Route
        path="/forgot-password"
        element={<PublicRouteElement element={<ForgotPassword />} isAuthenticated={isAuthenticated} />}
      />

      {isAuthenticated && (
        <>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/stocks" element={<StockList />} />
          <Route path="/stocks/:symbol" element={<StockDetail />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/ai-analysis" element={<StockAnalysisPage />} />
          <Route path="/ai-diagnosis" element={<StockDiagnosisChat />} />
          <Route path="/batch-data" element={<BatchDataProcessingPage />} />
        </>
      )}

      {!isAuthenticated && <Route path="*" element={<Navigate to="/login" replace />} />}
    </>
  );
};
