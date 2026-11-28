'use client';

export async function requestApi(path, { method = 'GET', body, publicMutation = false } = {}) {
  const headers = {};
  if (method !== 'GET') {
    headers['Content-Type'] = 'application/json';
    if (!publicMutation) {
      const me = await requestApi('/api/v1/auth/me');
      headers['X-CSRF-Token'] = me.meta.csrf_token;
    }
  }
  const response = await fetch(path, { method, headers, credentials: 'same-origin', cache: 'no-store', ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
  const result = response.status === 204 ? null : await response.json();
  if (!response.ok) {
    const error = new Error(result?.error?.message || 'The request could not be completed.');
    error.status = response.status; error.code = result?.error?.code;
    throw error;
  }
  return result;
}
export function utcTime(value) { return `${new Date(value).toISOString().slice(0, 16).replace('T', ' ')} UTC`; }
