import { apiRequest, clearAuthToken, setAuthToken } from './apiClient.js';

export async function registerUser({ name, email, password }) {
  const res = await apiRequest('/auth/register', {
    method: 'POST',
    body: { name, email, password },
    token: '',
  });
  if (res.data?.token) {
    setAuthToken(res.data.token);
  }
  return res.data;
}

export async function loginUser({ email, password }) {
  const res = await apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
    token: '',
  });
  if (res.data?.token) {
    setAuthToken(res.data.token);
  }
  return res.data;
}

export async function fetchCurrentUser() {
  const res = await apiRequest('/auth/me');
  return res.data;
}

export function logoutUser() {
  clearAuthToken();
}

