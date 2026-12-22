const TOKEN_KEY = 'rayon-token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function request(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || 'Something went wrong'), { status: res.status });
  return data;
}

export const api = {
  register: (data) => request('/auth/register', { method: 'POST', body: data }),
  login: (data) => request('/auth/login', { method: 'POST', body: data }),
  me: () => request('/auth/me'),

  savePreferences: (genres) => request('/users/me', { method: 'PATCH', body: { genres } }),
  profile: (id) => request(`/users/${id}`),
  follow: (id, on) => request(`/users/${id}/follow`, { method: on ? 'PUT' : 'DELETE' }),

  searchBooks: (by, q) => request(`/books/search?${new URLSearchParams({ by, q })}`),
  description: (work) => request(`/books/description/${work}`),
  book: (id) => request(`/books/${id}`),
  rate: (id, value) => request(`/books/${id}/rating`, { method: 'PUT', body: { value } }),

  latest: () => request('/recommendations'),
  feed: () => request('/recommendations/feed'),
  recommend: (data) => request('/recommendations', { method: 'POST', body: data }),
  deleteRecommendation: (id) => request(`/recommendations/${id}`, { method: 'DELETE' }),
  like: (id, on) => request(`/recommendations/${id}/like`, { method: on ? 'PUT' : 'DELETE' }),
  comment: (id, text) => request(`/recommendations/${id}/comments`, { method: 'POST', body: { text } }),
  deleteComment: (id, commentId) => request(`/recommendations/${id}/comments/${commentId}`, { method: 'DELETE' }),
};
