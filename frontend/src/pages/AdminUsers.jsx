import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../state/auth.jsx';

const roles = ['client', 'support', 'admin'];

export default function AdminUsers() {
  const { token } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);

  async function loadUsers() {
    try {
      const data = await apiRequest('/api/admin/users', { token });
      setUsers(data);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadUsers();
  }, [token]);

  async function updateRole(userId, role) {
    setError(null);
    try {
      await apiRequest(`/api/admin/users/${userId}/role`, {
        method: 'PATCH',
        token,
        body: { role }
      });
      await loadUsers();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card">
      <h3>Пользователи</h3>
      {error && <div className="badge">{error}</div>}
      <table className="table">
        <thead>
          <tr>
            <th>Имя</th>
            <th>Email</th>
            <th>Роль</th>
            <th>Действие</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>{user.fullName}</td>
              <td>{user.email}</td>
              <td>{user.role}</td>
              <td>
                <select
                  className="input"
                  value={user.role}
                  onChange={(e) => updateRole(user.id, e.target.value)}
                >
                  {roles.map((role) => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
