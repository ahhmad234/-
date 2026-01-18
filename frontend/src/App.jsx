import React from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { useAuth } from './state/auth.jsx';
import { RequireAuth } from './components/RequireAuth.jsx';
import { RequireRole } from './components/RequireRole.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Tickets from './pages/Tickets.jsx';
import NewTicket from './pages/NewTicket.jsx';
import TicketDetail from './pages/TicketDetail.jsx';
import AdminUsers from './pages/AdminUsers.jsx';

export default function App() {
  const { user, logout } = useAuth();

  return (
    <div className="container">
      <div className="nav">
        <div>
          <h2>Helpdesk</h2>
          <div className="footer-note">Минималистичная учебная система поддержки</div>
        </div>
        <div className="nav-links">
          {user ? (
            <>
              <Link to="/tickets">Заявки</Link>
              <Link to="/tickets/new">Новая заявка</Link>
              {user.role === 'admin' && <Link to="/admin/users">Пользователи</Link>}
              <button className="btn secondary" type="button" onClick={logout}>
                Выйти
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Вход</Link>
              <Link to="/register">Регистрация</Link>
            </>
          )}
        </div>
      </div>

      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/tickets"
          element={
            <RequireAuth>
              <Tickets />
            </RequireAuth>
          }
        />
        <Route
          path="/tickets/new"
          element={
            <RequireAuth>
              <NewTicket />
            </RequireAuth>
          }
        />
        <Route
          path="/tickets/:id"
          element={
            <RequireAuth>
              <TicketDetail />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/users"
          element={
            <RequireRole roles={["admin"]}>
              <AdminUsers />
            </RequireRole>
          }
        />
        <Route
          path="*"
          element={
            <RequireAuth>
              <Tickets />
            </RequireAuth>
          }
        />
      </Routes>
    </div>
  );
}
