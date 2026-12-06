import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../App';
import { api } from '../services/api';

const mockProducts = [
  { id: 1, name: 'Divine Orb', price: 2.0, imageUrl: '/divine.png', altText: 'Divine Orb', stock: 10 },
];

function setupApiMock() {
  let cartItems = [];
  spyOn(api, 'request').and.callFake(async ({ url, method, data }) => {
    if (url.includes('/api/v1/products')) {
      return { data: mockProducts };
    }
    if (url.includes('/api/v1/users') || url.includes('/api/v1/orders') && (!method || method === 'GET')) {
      return { data: [] };
    }
    if (url.includes('/api/v1/cart') && (!method || method === 'GET')) {
      return { data: { items: cartItems.map((i) => ({ ...i })) } };
    }
    if (url.includes('/api/v1/cart') && url.includes('/items') && method === 'POST') {
      const existing = cartItems.find((i) => i.productId === data.productId);
      if (existing) {
        existing.quantity += data.quantity;
        existing.subtotal = existing.quantity * existing.unitPrice;
      } else {
        cartItems.push({
          id: 100 + cartItems.length,
          productId: data.productId,
          productName: 'Divine Orb',
          unitPrice: 2.0,
          quantity: data.quantity,
          subtotal: 2.0 * data.quantity,
          imageUrl: '/divine.png',
        });
      }
      return { data: { items: cartItems.map((i) => ({ ...i })) } };
    }
    if (url.includes('/api/v1/cart') && url.includes('/items') && method === 'PATCH') {
      const qtyMatch = url.match(/quantity=(\d+)/);
      const qty = qtyMatch ? Number(qtyMatch[1]) : 1;
      if (qty <= 0) {
        cartItems = [];
      } else if (cartItems[0]) {
        cartItems[0].quantity = qty;
        cartItems[0].subtotal = qty * cartItems[0].unitPrice;
      }
      return { data: { items: cartItems.map((i) => ({ ...i })) } };
    }
    if (url.includes('/api/v1/cart') && method === 'DELETE') {
      cartItems = [];
      return { data: { items: [] } };
    }
    if (url.includes('/api/v1/orders/checkout') && method === 'POST') {
      cartItems = [];
      return { data: { id: 99, orderNumber: 'ORD-001', total: 2.0 } };
    }
    if (url.includes('/api/v1/payment-methods') && (!method || method === 'GET')) {
      return {
        data: [
          { id: 5, alias: 'PayPal Principal', accountLabel: 'ana@mail.com', provider: 'PAYPAL', isDefault: true },
        ],
      };
    }
    if (url === '/api/v1/payments/initiate' && method === 'POST') {
      return {
        data: {
          id: 500,
          orderId: data?.orderId || 99,
          orderNumber: 'ORD-001',
          status: 'PENDING',
          redirectUrl: 'https://www.paypal.com/signin',
        },
      };
    }
    if (url === '/api/v1/payments/500/complete' && method === 'PATCH') {
      return {
        data: {
          id: 500,
          orderId: 99,
          orderNumber: 'ORD-001',
          status: 'COMPLETED',
        },
      };
    }
    return { data: {} };
  });
}

describe('App - navegación por hash', () => {
  beforeEach(() => {
    localStorage.clear();
    window.location.hash = '';
    setupApiMock();
  });

  const rutas = [
    ['#inicio', 'Path of Exile - Currency Exchange'],
    ['#quienes-somos', 'Quiénes Somos'],
    ['#tienda', 'Tienda de Divisas'],
    ['#carrito', 'Mi Carrito'],
    ['#contacto', 'Contacto y Soporte'],
    ['#privacidad', 'Política de Privacidad'],
    ['#terminos', 'Términos y Condiciones'],
    ['#registro', 'Registro'],
    ['#login', 'Iniciar sesión'],
  ];

  rutas.forEach(([hash, titulo]) => {
    it(`${hash} muestra la página "${titulo}"`, () => {
      window.location.hash = hash;
      render(<App />);
      expect(screen.getByRole('heading', { level: 1, name: titulo })).toBeTruthy();
    });
  });

  it('#perfil con sesión muestra el perfil', () => {
    localStorage.setItem('poe_current_user', JSON.stringify({ id: 1, name: 'Admin', email: 'admin@poe.com', role: 'ROLE_ADMIN' }));
    window.location.hash = '#perfil';
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Panel de Administrador' })).toBeTruthy();
  });

  it('el hash se interpreta sin importar mayúsculas', () => {
    window.location.hash = '#TIENDA';
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Tienda de Divisas' })).toBeTruthy();
  });

  it('un hash desconocido muestra el inicio', () => {
    window.location.hash = '#no-existe';
    render(<App />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Path of Exile - Currency Exchange' })
    ).toBeTruthy();
  });

  it('cambia de página cuando cambia el hash', async () => {
    window.location.hash = '#inicio';
    render(<App />);

    window.location.hash = '#tienda';

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Tienda de Divisas' })
    ).toBeTruthy();
  });
});

describe('App - flujo del carrito', () => {
  beforeEach(() => {
    localStorage.clear();
    window.location.hash = '#tienda';
    localStorage.setItem('poe_current_user', JSON.stringify({ id: 1, name: 'Ana', email: 'ana@mail.com', role: 'ROLE_USER' }));
    setupApiMock();
  });

  async function comprarYVerCarrito() {
    window.location.hash = '#tienda';
    render(<App />);
    const buyButtons = await screen.findAllByRole('button', { name: 'Comprar' });
    fireEvent.click(buyButtons[0]);
    await screen.findByText('🛒 Carrito (1)');

    window.location.hash = '#carrito';
    await screen.findByRole('heading', { level: 1, name: 'Mi Carrito' });
  }

  it('lo comprado aparece en la página del carrito', async () => {
    await comprarYVerCarrito();
    expect(await screen.findByText('Divine Orb')).toBeTruthy();
  });

  it('Vaciar carrito elimina todo', async () => {
    await comprarYVerCarrito();
    fireEvent.click(await screen.findByRole('button', { name: 'Vaciar carrito' }));
    expect(await screen.findByText(/Tu carrito está vacío/)).toBeTruthy();
  });

  it('− con una sola unidad deja el carrito vacío', async () => {
    await comprarYVerCarrito();
    fireEvent.click(await screen.findByRole('button', { name: '−' }));
    expect(await screen.findByText(/Tu carrito está vacío/)).toBeTruthy();
  });

  it('+ aumenta la cantidad en el contador del navbar', async () => {
    await comprarYVerCarrito();
    fireEvent.click(await screen.findByRole('button', { name: '+' }));
    expect(await screen.findByText('🛒 Carrito (2)')).toBeTruthy();
  });

  it('Finalizar compra inicia pago en PayPal, vacía el carrito y completa al cerrar la pestaña', async () => {
    const alertSpy = spyOn(window, 'alert');
    const fakePayPalWin = { closed: false };
    const openSpy = spyOn(window, 'open').and.returnValue(fakePayPalWin);

    await comprarYVerCarrito();
    fireEvent.click(await screen.findByRole('button', { name: 'Finalizar compra' }));

    await waitFor(() => {
      if (!openSpy.calls.any()) throw new Error('Esperando window.open de PayPal');
    });
    expect(openSpy).toHaveBeenCalledWith('https://www.paypal.com/signin', '_blank');
    expect(await screen.findByText('🛒 Carrito')).toBeTruthy();

    // Simulamos el cierre de la pestaña de PayPal
    fakePayPalWin.closed = true;

    await waitFor(() => {
      if (!alertSpy.calls.any()) throw new Error('Esperando confirmación de pago completado');
    });
    expect(alertSpy).toHaveBeenCalledWith('¡Pago completado con éxito! Orden ORD-001 confirmada.');
  });
});
