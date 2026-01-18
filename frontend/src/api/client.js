export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  let res;
  try {
    res = await fetch(path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (err) {
    throw new Error('Нет связи с API');
  }

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    const message = errorBody.error || res.statusText || 'Request failed';
    const error = new Error(`${res.status} ${message}`.trim());
    error.details = errorBody;
    throw error;
  }

  if (res.status === 204) return null;
  return res.json();
}
