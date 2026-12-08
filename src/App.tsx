import type { ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router';
import { AppLayout } from './components/AppLayout';
import { useAuth } from './lib/auth';
import Agents from './pages/Agents';
import Business from './pages/Business';
import Claims from './pages/Claims';
import ClientDetail from './pages/ClientDetail';
import Clients from './pages/Clients';
import Home from './pages/Home';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import Notifications from './pages/Notifications';
import Policies from './pages/Policies';
import Renewals from './pages/Renewals';
import Settings from './pages/Settings';
import Tickets from './pages/Tickets';

function RequireAuth({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Home />} />
        <Route path="policies" element={<Policies />} />
        <Route path="clients" element={<Clients />} />
        <Route path="clients/:id" element={<ClientDetail />} />
        <Route path="renewals" element={<Renewals />} />
        <Route path="claims" element={<Claims />} />
        <Route path="agents" element={<Agents />} />
        <Route path="tickets" element={<Tickets />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="business" element={<Business />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
