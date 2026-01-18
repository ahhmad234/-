import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../state/auth.jsx';

const statuses = ['new', 'in_progress', 'waiting_customer', 'resolved', 'closed'];
const priorities = ['low', 'medium', 'high', 'critical'];

export default function Tickets() {
  const { token } = useAuth();
  const [categories, setCategories] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [filters, setFilters] = useState({ status: '', priority: '', category_id: '', search: '' });
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/api/categories', { token })
      .then(setCategories)
      .catch(() => setCategories([]));
  }, [token]);

  useEffect(() => {
    async function loadTickets() {
      setLoading(true);
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.set(key, value);
      });
      params.set('page', String(page));
      params.set('pageSize', String(pageSize));
      const response = await apiRequest(`/api/tickets?${params.toString()}`, { token });
      setTickets(response.data);
      setTotal(response.total);
      setLoading(false);
    }
    loadTickets();
  }, [filters, page, pageSize, token]);

  const totalPages = Math.max(Math.ceil(total / pageSize), 1);

  return (
    <div className="card">
      <h3>Список заявок</h3>
      <div className="flex" style={{ marginBottom: 16 }}>
        <input
          className="input"
          placeholder="Поиск по названию или номеру"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
        <select
          className="input"
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
        >
          <option value="">Статус</option>
          {statuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
        <select
          className="input"
          value={filters.priority}
          onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
        >
          <option value="">Приоритет</option>
          {priorities.map((priority) => (
            <option key={priority} value={priority}>{priority}</option>
          ))}
        </select>
        <select
          className="input"
          value={filters.category_id}
          onChange={(e) => setFilters({ ...filters, category_id: e.target.value })}
        >
          <option value="">Категория</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
        <button className="btn secondary" type="button" onClick={() => setFilters({ status: '', priority: '', category_id: '', search: '' })}>
          Сбросить
        </button>
      </div>

      {loading ? (
        <div>Загрузка...</div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Номер</th>
              <th>Тема</th>
              <th>Статус</th>
              <th>Приоритет</th>
              <th>Категория</th>
              <th>Создана</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => (
              <tr key={ticket.id}>
                <td><Link to={`/tickets/${ticket.id}`}>{ticket.ticketNo}</Link></td>
                <td>{ticket.title}</td>
                <td><span className="badge">{ticket.status}</span></td>
                <td><span className="badge">{ticket.priority}</span></td>
                <td>{ticket.category?.name}</td>
                <td>{new Date(ticket.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="flex" style={{ marginTop: 16, justifyContent: 'space-between' }}>
        <div>Страница {page} из {totalPages}</div>
        <div className="flex">
          <button className="btn secondary small" type="button" disabled={page <= 1} onClick={() => setPage((p) => Math.max(p - 1, 1))}>
            Назад
          </button>
          <button className="btn secondary small" type="button" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(p + 1, totalPages))}>
            Вперед
          </button>
        </div>
      </div>
    </div>
  );
}
