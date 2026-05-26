import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ChatPage from './pages/ChatPage';

const ProtectedRoute = ({ children }) => {
  const { token, loading } = useAuth();
  
  if (loading) return (
    <div style={{ background: '#0d0d0d', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7c3aed' }}>
      <div className="spinner">Renoxa Loading...</div>
    </div>
  );
  
  return token ? children : <Navigate to="/login" />;
};

const AppRoutes = () => {
  const { token } = useAuth();
  
  return (
    <Routes>
      <Route path="/login" element={!token ? <LoginPage /> : <Navigate to="/chat" />} />
      <Route path="/register" element={!token ? <RegisterPage /> : <Navigate to="/chat" />} />
      <Route path="/chat" element={
        <ProtectedRoute>
          <ChatPage />
        </ProtectedRoute>
      } />
      <Route path="/" element={<Navigate to="/login" />} />
    </Routes>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="bg-mesh"></div>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
