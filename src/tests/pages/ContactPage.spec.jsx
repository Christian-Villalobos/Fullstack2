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

  it('al enviar envía el mensaje al servidor y avisa al usuario', async () => {
    spyOn(api, 'request').and.resolveTo({ data: { id: 1 } });
    const alertSpy = spyOn(window, 'alert');
    render(<ContactPage navbar={{}} />);

    fireEvent.change(screen.getByLabelText('Nombre o IGN (In-Game Name)'), { target: { value: 'Ana' } });
    fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'ana@mail.com' } });
    fireEvent.change(screen.getByLabelText('Asunto'), { target: { value: 'Consulta' } });
    fireEvent.change(screen.getByLabelText('Mensaje'), { target: { value: 'Necesito ayuda con mi orden.' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Enviar Mensaje' }).closest('form'));

    await waitFor(() => {
      if (!alertSpy.calls.any()) throw new Error('Esperando alert');
    });
    expect(alertSpy).toHaveBeenCalledWith('¡Mensaje enviado con éxito al servidor!');
  });

  it('si el nombre es muy corto, muestra validación', async () => {
    const alertSpy = spyOn(window, 'alert');
    render(<ContactPage navbar={{}} />);

    fireEvent.submit(screen.getByRole('button', { name: 'Enviar Mensaje' }).closest('form'));

    await waitFor(() => {
      if (!alertSpy.calls.any()) throw new Error('Esperando alert');
    });
    expect(alertSpy).toHaveBeenCalledWith('El nombre debe tener al menos 2 caracteres.');
  });
});
