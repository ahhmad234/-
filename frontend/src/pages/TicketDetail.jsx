import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../state/auth.jsx';

const statuses = ['new', 'in_progress', 'waiting_customer', 'resolved', 'closed'];
const priorities = ['low', 'medium', 'high', 'critical'];

export default function TicketDetail() {
  const { id } = useParams();
  const { token, user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [commentBody, setCommentBody] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [error, setError] = useState(null);

  const canManage = user && ['support', 'admin'].includes(user.role);

  useEffect(() => {
    apiRequest(`/api/tickets/${id}`, { token })
      .then(setTicket)
      .catch((err) => setError(err.message));
  }, [id, token]);

  useEffect(() => {
    if (!canManage) return;
    apiRequest('/api/categories', { token })
      .then(setCategories)
      .catch(() => setCategories([]));
    apiRequest('/api/users', { token })
      .then((data) => setUsers(data.filter((u) => ['support', 'admin'].includes(u.role))))
      .catch(() => setUsers([]));
  }, [canManage, token]);

  const updatePayload = useMemo(() => ({
    status: ticket?.status,
    priority: ticket?.priority,
    category_id: ticket?.categoryId,
    assignee_id: ticket?.assigneeId || null
  }), [ticket]);

  async function handleUpdate() {
    if (!ticket) return;
    setError(null);
    try {
      await apiRequest(`/api/tickets/${ticket.id}`, {
        method: 'PATCH',
        token,
        body: updatePayload
      });
      const updated = await apiRequest(`/api/tickets/${ticket.id}`, { token });
      setTicket(updated);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleComment(event) {
    event.preventDefault();
    setError(null);
    try {
      await apiRequest(`/api/tickets/${id}/comments`, {
        method: 'POST',
        token,
        body: { body: commentBody, is_internal: isInternal }
      });
      setCommentBody('');
      setIsInternal(false);
      const updated = await apiRequest(`/api/tickets/${id}`, { token });
      setTicket(updated);
    } catch (err) {
      setError(err.message);
    }
  }

  if (!ticket) {
    return <div className="card">Загрузка...</div>;
  }

  return (
    <div className="form-grid">
      {error && <div className="badge">{error}</div>}
      <div className="card">
        <h3>{ticket.ticketNo} - {ticket.title}</h3>
        <p>{ticket.description}</p>
        <div className="flex">
          <span className="badge">Статус: {ticket.status}</span>
          <span className="badge">Приоритет: {ticket.priority}</span>
          <span className="badge">Категория: {ticket.category?.name}</span>
        </div>
        <div className="footer-note">Создана: {new Date(ticket.createdAt).toLocaleString()}</div>
      </div>

      {canManage && (
        <div className="card">
          <h4>Управление заявкой</h4>
          <div className="form-grid">
            <div>
              <label className="label">Статус</label>
              <select
                className="input"
                value={ticket.status}
                onChange={(e) => setTicket({ ...ticket, status: e.target.value })}
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Приоритет</label>
              <select
                className="input"
                value={ticket.priority}
                onChange={(e) => setTicket({ ...ticket, priority: e.target.value })}
              >
                {priorities.map((priority) => (
                  <option key={priority} value={priority}>{priority}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Категория</label>
              <select
                className="input"
                value={ticket.categoryId}
                onChange={(e) => setTicket({ ...ticket, categoryId: e.target.value })}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Исполнитель</label>
              <select
                className="input"
                value={ticket.assigneeId || ''}
                onChange={(e) => setTicket({ ...ticket, assigneeId: e.target.value || null })}
              >
                <option value="">Не назначен</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.fullName} ({u.role})</option>
                ))}
              </select>
            </div>
            <button className="btn" type="button" onClick={handleUpdate}>Сохранить изменения</button>
          </div>
        </div>
      )}

      <div className="card">
        <h4>Комментарии</h4>
        <div className="form-grid" style={{ marginBottom: 16 }}>
          {ticket.comments.map((comment) => (
            <div key={comment.id} className="card" style={{ padding: 12 }}>
              <div className="flex" style={{ justifyContent: 'space-between' }}>
                <strong>{comment.author.fullName}</strong>
                <span className="footer-note">{new Date(comment.createdAt).toLocaleString()}</span>
              </div>
              <div>{comment.body}</div>
              {comment.isInternal && <div className="badge">Внутренний</div>}
            </div>
          ))}
        </div>
        <form className="form-grid" onSubmit={handleComment}>
          <textarea
            className="input"
            rows="3"
            placeholder="Добавить комментарий"
            value={commentBody}
            onChange={(e) => setCommentBody(e.target.value)}
            required
          />
          {canManage && (
            <label className="flex">
              <input
                type="checkbox"
                checked={isInternal}
                onChange={(e) => setIsInternal(e.target.checked)}
              />
              Внутренний комментарий
            </label>
          )}
          <button className="btn" type="submit">Отправить</button>
        </form>
      </div>

      <div className="card">
        <h4>История изменений</h4>
        {ticket.histories.length === 0 ? (
          <div className="footer-note">Пока нет изменений</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Поле</th>
                <th>Было</th>
                <th>Стало</th>
                <th>Кто</th>
                <th>Когда</th>
              </tr>
            </thead>
            <tbody>
              {ticket.histories.map((item) => (
                <tr key={item.id}>
                  <td>{item.fieldName}</td>
                  <td>{item.oldValue || '-'}</td>
                  <td>{item.newValue || '-'}</td>
                  <td>{item.actor.fullName}</td>
                  <td>{new Date(item.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
