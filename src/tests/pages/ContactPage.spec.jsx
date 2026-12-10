import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ContactPage } from '../../pages/ContactPage';
import { api } from '../../services/api';

describe('ContactPage', () => {
  it('muestra el título, las tarjetas y los campos del formulario', () => {
    render(<ContactPage navbar={{}} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Contacto y Soporte' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 3, name: 'Soporte 24/7' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 3, name: 'Comunidad Oficial' })).toBeTruthy();

    expect(screen.getByLabelText('Nombre o IGN (In-Game Name)')).toBeTruthy();
    expect(screen.getByLabelText('Correo electrónico')).toBeTruthy();
    expect(screen.getByLabelText('Asunto')).toBeTruthy();
    expect(screen.getByLabelText('Mensaje')).toBeTruthy();
  });

  it('al enviar envía el mensaje al servidor y muestra confirmación inline', async () => {
    spyOn(api, 'request').and.resolveTo({ data: { id: 1 } });
    render(<ContactPage navbar={{}} />);

    fireEvent.change(screen.getByLabelText('Nombre o IGN (In-Game Name)'), { target: { value: 'Ana' } });
    fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'ana@mail.com' } });
    fireEvent.change(screen.getByLabelText('Asunto'), { target: { value: 'Consulta' } });
    fireEvent.change(screen.getByLabelText('Mensaje'), { target: { value: 'Necesito ayuda con mi orden.' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Enviar Mensaje' }).closest('form'));

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain('¡Mensaje enviado con éxito al servidor!');
    });
  });

  it('si faltan campos obligatorios, muestra validación contextual por campo', async () => {
    render(<ContactPage navbar={{}} />);

    fireEvent.submit(screen.getByRole('button', { name: 'Enviar Mensaje' }).closest('form'));

    await waitFor(() => {
      const alerts = screen.getAllByRole('alert');
      expect(alerts.length).toBeGreaterThan(1);
    });
  });
});
