import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('helpdesk_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('helpdesk_token')) {
      localStorage.removeItem('helpdesk_token');
      localStorage.removeItem('helpdesk_user');
      window.dispatchEvent(new Event('helpdesk:auth-expired'));
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string; details?: string[] } | undefined;
    if (data?.details && data.details.length > 0) {
      return `${data.message ?? 'Erreur'} : ${data.details.join(', ')}`;
    }
    if (data?.message) {
      return data.message;
    }
  }
  return 'Une erreur réseau ou serveur est survenue.';
}
