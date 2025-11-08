import './App.css';
import { Routes, Route } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProtectedRoute from './components/ProtectedRoute';
import BoardPage from './pages/BoardPage';
import SignupPage from './pages/SignupPage'; // <-- 1. IMPORT

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} /> {/* <-- 2. ADD ROUTE */}

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/board/:id" element={<BoardPage />} />
      </Route>
    </Routes>
  );
}

export default App;