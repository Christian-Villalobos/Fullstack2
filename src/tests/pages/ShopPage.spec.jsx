import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ShopPage } from '../../pages/ShopPage';
import { api } from '../../services/api';

const mockProducts = [
  { id: 1, name: 'Divine Orb', price: 2.0, description: 'Divisa principal', imageUrl: '/divine.png', stock: 10 },
  { id: 2, name: 'Chaos Orb', price: 0.15, description: 'Divisa común', imageUrl: '/chaos.png', stock: 50 },
  { id: 3, name: 'Exalted Orb', price: 0.5, description: 'Divisa rara', imageUrl: '/exalted.png', stock: 20 },
  { id: 4, name: 'Mirror of Kalandra', price: 150.0, description: 'Divisa suprema', imageUrl: '/mirror.png', stock: 1 },
];

describe('ShopPage', () => {
  beforeEach(() => {
    spyOn(api, 'request').and.resolveTo({ data: mockProducts });
  });

  it('muestra el título y los 4 productos', async () => {
    render(<ShopPage navbar={{}} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Tienda de Divisas' })).toBeTruthy();

    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: 'Comprar' }).length).toBe(4);
      expect(screen.getByText('Mirror of Kalandra')).toBeTruthy();
    });
  });

  it('Comprar entrega el producto a onAddToCart', async () => {
    const onAddToCart = jasmine.createSpy('onAddToCart');
    render(<ShopPage navbar={{}} onAddToCart={onAddToCart} />);

    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: 'Comprar' }).length).toBe(4);
    });

    fireEvent.click(screen.getAllByRole('button', { name: 'Comprar' })[0]);

    expect(onAddToCart).toHaveBeenCalledWith(
      jasmine.objectContaining({ name: 'Divine Orb', price: '$2.00 USD' })
    );
  });
});