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
    if (url.includes('/api/v1/cart') && method === 'DELETE') {
      cartItems = [];
      return { data: { items: [] } };
    }
    return { data: {} };
  });
}

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    window.location.hash = '#tienda';
    setupApiMock();
  });

  it('sin sesión, comprar avisa y redirige al login', async () => {
    spyOn(window, 'alert');
    render(<App />);

    const buyButtons = await screen.findAllByRole('button', { name: 'Comprar' });
    fireEvent.click(buyButtons[0]);

    expect(window.alert).toHaveBeenCalledWith('Debes iniciar sesión para comprar.');
    expect(window.location.hash).toBe('#login');
  });

  it('con sesión, comprar agrega al carrito y actualiza el contador', async () => {
    localStorage.setItem('poe_current_user', JSON.stringify({ id: 1, name: 'Ana', email: 'ana@mail.com', role: 'ROLE_USER' }));
    render(<App />);

    expect(screen.getByText('🛒 Carrito')).toBeTruthy();

    const buyButtons = await screen.findAllByRole('button', { name: 'Comprar' });
    fireEvent.click(buyButtons[0]);
    await screen.findByText('🛒 Carrito (1)');

    fireEvent.click(buyButtons[0]);
    await screen.findByText('🛒 Carrito (2)');
  });

  it('con sesión, el navbar muestra "Mi perfil" y "Cerrar sesión"', () => {
    localStorage.setItem('poe_current_user', JSON.stringify({ id: 1, name: 'Admin', email: 'admin@poe.com', role: 'ROLE_ADMIN' }));
    render(<App />);

    expect(screen.getByRole('button', { name: 'Mi perfil' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Cerrar sesión' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Iniciar sesión' })).toBeNull();
  });

  it('sin sesión, el navbar muestra "Iniciar sesión" y "Registrarse"', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Registrarse' })).toBeTruthy();
  });

  it('cerrar sesión limpia la sesión y manda al inicio', () => {
    localStorage.setItem('poe_current_user', JSON.stringify({ id: 1, name: 'Admin', email: 'admin@poe.com', role: 'ROLE_ADMIN' }));
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));

    expect(localStorage.getItem('poe_current_user')).toBeNull();
    expect(window.location.hash).toBe('#inicio');
  });

  it('cerrar sesión vacía el carrito guardado', async () => {
    localStorage.setItem('poe_current_user', JSON.stringify({ id: 1, name: 'Ana', email: 'ana@mail.com', role: 'ROLE_USER' }));
    render(<App />);

    const buyButtons = await screen.findAllByRole('button', { name: 'Comprar' });
    fireEvent.click(buyButtons[0]);
    await screen.findByText('🛒 Carrito (1)');

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    await waitFor(() => {
      if (!screen.queryByText('🛒 Carrito')) throw new Error('Esperando carrito vacío');
    });
    expect(screen.getByText('🛒 Carrito')).toBeTruthy();
  });
});
