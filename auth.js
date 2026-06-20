import api from './client';

export async function signup({ name, email, password }) {
  const { data } = await api.post('/auth/signup', { name, email, password });
  return data; // { token, user }
}

export async function login({ email, password }) {
  const { data } = await api.post('/auth/login', { email, password });
  return data; // { token, user }
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data.user;
}
