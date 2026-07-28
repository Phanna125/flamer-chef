const BASE_URL = import.meta.env.VITE_API_URL || '';
const TOKEN_KEY = 'auth_token';

/**
 * Get the stored JWT token.
 */
export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

/**
 * Store a JWT token.
 */
export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

/**
 * Remove the stored JWT token.
 */
export function removeToken() {
  localStorage.removeItem(TOKEN_KEY);
}

/**
 * Build headers with optional auth token.
 */
function buildHeaders(extra = {}) {
  const headers = { ...extra };
  const token = getToken();

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
}

/**
 * Core fetch wrapper with error handling.
 */
async function request(method, path, body = undefined) {
  const url = `${BASE_URL}${path}`;

  const options = {
    method,
    headers: buildHeaders({
      'Content-Type': 'application/json',
    }),
  };

  if (body !== undefined) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);

  if (response.status === 401) {
    removeToken();
    throw new Error('Session expired. Please sign in again.');
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }

  return data;
}

/**
 * Upload a file via multipart/form-data.
 */
async function uploadFile(path, file, extraFields = {}) {
  const url = `${BASE_URL}${path}`;
  const formData = new FormData();

  formData.append('image', file);

  for (const [key, value] of Object.entries(extraFields)) {
    formData.append(key, value);
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: buildHeaders(),
    body: formData,
  });

  if (response.status === 401) {
    removeToken();
    throw new Error('Session expired. Please sign in again.');
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || `Upload failed (${response.status})`);
  }

  return data;
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  delete: (path) => request('DELETE', path),
  upload: (path, file, fields) => uploadFile(path, file, fields),
};
