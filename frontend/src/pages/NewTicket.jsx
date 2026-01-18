import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../state/auth.jsx';

const priorities = ['low', 'medium', 'high', 'critical'];

export default function NewTicket() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', category_id: '', priority: 'medium' });
  const [error, setError] = useState(null);

  useEffect(() => {
    apiRequest('/api/categories', { token })
      .then((data) => {
        setCategories(data);
        if (data[0]) {
          setForm((prev) => ({ ...prev, category_id: data[0].id }));
        }
      })
      .catch(() => setCategories([]));
  }, [token]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    try {
      const ticket = await apiRequest('/api/tickets', { method: 'POST', token, body: form });
      navigate(`/tickets/${ticket.id}`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card" style={{ maxWidth: 640 }}>
      <h3>Новая заявка</h3>
      {error && <div className="badge">{error}</div>}
      <form className="form-grid" onSubmit={handleSubmit}>
        <div>
          <label className="label">Тема</label>
          <input
            className="input"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="label">Описание</label>
          <textarea
            className="input"
            rows="4"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="label">Категория</label>
          <select
            className="input"
            value={form.category_id}
            onChange={(e) => setForm({ ...form, category_id: e.target.value })}
            required
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Приоритет</label>
          <select
            className="input"
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value })}
          >
            {priorities.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
        <button className="btn" type="submit">Создать</button>
      </form>
    </div>
  );
}
