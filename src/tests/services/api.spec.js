import { api } from '../../services/api';

describe('api interceptors (JWT)', () => {
  const originalAdapter = api.defaults.adapter;

  beforeEach(() => {
    localStorage.clear();
    window.location.hash = '';
  });

  afterEach(() => {
    api.defaults.adapter = originalAdapter;
    localStorage.clear();
  });

  it('adjunta Authorization: Bearer <token> si existe token en localStorage', async () => {
    localStorage.setItem(
      'poe_current_user',
      JSON.stringify({ id: 1, name: 'Ana', role: 'ROLE_USER', token: 'jwt-123' })
    );

    let capturedHeaders;
    api.defaults.adapter = async (config) => {
      capturedHeaders = config.headers;
      return { data: { ok: true }, status: 200, statusText: 'OK', headers: {}, config };
    };

    await api.request({ url: '/api/v1/cart/1', method: 'GET' });
    expect(capturedHeaders.Authorization).toBe('Bearer jwt-123');
  });

  it('no adjunta Authorization cuando no hay sesión', async () => {
    let capturedHeaders;
    api.defaults.adapter = async (config) => {
      capturedHeaders = config.headers;
      return { data: [], status: 200, statusText: 'OK', headers: {}, config };
    };

    await api.request({ url: '/api/v1/products', method: 'GET' });
    expect(capturedHeaders.Authorization).toBeUndefined();
  });

  it('en respuesta 401 limpia la sesión y redirige a #login', async () => {
    localStorage.setItem(
      'poe_current_user',
      JSON.stringify({ id: 1, name: 'Ana', token: 'expired-jwt' })
    );
    window.location.hash = '#perfil';

    let expiredEventFired = false;
    const onExpired = () => { expiredEventFired = true; };
    window.addEventListener('poe-auth-expired', onExpired);

    api.defaults.adapter = async (config) => {
      const error = new Error('Request failed with status code 401');
      error.config = config;
      error.response = {
        status: 401,
        data: { message: 'Token expirado' },
      };
      return Promise.reject(error);
    };

    try {
      await api.request({ url: '/api/v1/orders/user/1', method: 'GET' });
      fail('Debió rechazar con error 401');
    } catch (err) {
      expect(err.status).toBe(401);
      expect(err.message).toBe('Token expirado');
      expect(localStorage.getItem('poe_current_user')).toBeNull();
      expect(window.location.hash).toBe('#login');
      expect(expiredEventFired).toBeTrue();
    } finally {
      window.removeEventListener('poe-auth-expired', onExpired);
    }
  });
});
