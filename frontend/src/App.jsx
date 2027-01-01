import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import AppLayout from './layouts/AppLayout.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ServicesPage from './pages/ServicesPage.jsx';
import BookingsPage from './pages/BookingsPage.jsx';
import BookingDetail from './pages/BookingDetail.jsx';
import GateVerifyPage from './pages/GateVerifyPage.jsx';
import NoticesPage from './pages/NoticesPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/bookings" element={<ProtectedRoute roles={['resident', 'admin']} />} >
            <Route index element={<BookingsPage />} />
          </Route>
          <Route path="/bookings/:id" element={<BookingDetail />} />
          <Route path="/gate-verify" element={<ProtectedRoute roles={['staff', 'admin']} />} >
            <Route index element={<GateVerifyPage />} />
          </Route>
          <Route path="/notices" element={<NoticesPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
