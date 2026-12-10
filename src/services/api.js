import axios from 'axios';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '');
const CURRENT_USER_KEY = 'poe_current_user';

// Decodifica el payload Base64URL de un JWT y comprueba si ya expiró (exp en segundos)
export function isTokenExpired(token) {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded));
    if (typeof payload?.exp !== 'number') return false;
    return Date.now() >= payload.exp * 1000;
  } catch {
    return false;
  }
}

// Limpia la sesión expirada y redirige a #login
export function clearExpiredSession() {
  const hadSession = Boolean(localStorage.getItem(CURRENT_USER_KEY));
  localStorage.removeItem(CURRENT_USER_KEY);
  if (hadSession && typeof window !== 'undefined') {
    window.dispatchEvent(new Event('poe-auth-expired'));
    if (window.location.hash !== '#login') {
      window.location.hash = '#login';
    }
  }
}

// Instancia única con la configuración base
export const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Interceptor de request: adjunta el JWT guardado en localStorage si sigue vigente
api.interceptors.request.use(
  (config) => {
    const saved = localStorage.getItem(CURRENT_USER_KEY);
    if (saved) {
      try {
        const user = JSON.parse(saved);
        if (user?.token) {
          if (isTokenExpired(user.token)) {
            clearExpiredSession();
            const err = new Error('Tu sesión ha expirado. Inicia sesión nuevamente.');
            err.status = 401;
            return Promise.reject(err);
          }
          config.headers = config.headers || {};
          config.headers.Authorization = `Bearer ${user.token}`;
        }
      } catch {
        // Ignorar JSON corrupto
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor de response: maneja expiración de JWT (401) y normaliza errores del backend Spring Boot
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      if (error.response.status === 401) {
        clearExpiredSession();
      }

      // El backend respondió con 4xx/5xx:
      // - Negocio: { message }
      // - Validación: { campoConError: "...", message: "..." }
      const data = error.response.data;
      const fallbackValidation =
        data && typeof data === 'object' ? Object.values(data).filter(Boolean).join(', ') : '';
      const message =
        data?.message ||
        fallbackValidation ||
        `Error ${error.response.status}`;

      const err = new Error(message);
      err.status = error.response.status;
      err.isNetworkError = false;
      return Promise.reject(err);
    }

    // Sin respuesta: backend caído, CORS o timeout
    const err = new Error('No se pudo conectar con el servidor.');
    err.isNetworkError = true;
    return Promise.reject(err);
  }
);

// Helper unificado para realizar peticiones a la API
export async function apiRequest(endpoint, { method = 'GET', body, headers, params } = {}) {
  const { data } = await api.request({
    url: endpoint,
    method,
    params,
    headers,
    data: typeof body === 'string' ? JSON.parse(body) : body,
  });
  return data;
}