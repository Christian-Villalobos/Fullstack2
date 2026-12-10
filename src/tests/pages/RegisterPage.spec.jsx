import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { RegisterPage } from '../../pages/RegisterPage';
import { api } from '../../services/api';

describe('RegisterPage', () => {
  beforeEach(() => {
    localStorage.clear();
    window.location.hash = '';
  });

  function llenarFormulario(nombre, email, password) {
    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: nombre } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: email } });
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: password } });
    fireEvent.submit(screen.getByRole('button', { name: 'Registrarse' }).closest('form'));
  }

  it('registra al usuario vía API y redirige al login', async () => {
    spyOn(api, 'request').and.resolveTo({ data: { id: 2, name: 'Ana', email: 'ana@mail.com', role: 'ROLE_USER' } });
    render(<RegisterPage navbar={{}} />);

    llenarFormulario('Ana', 'ana@mail.com', '1234');

    await waitFor(() => {
      if (window.location.hash !== '#login') throw new Error('Esperando redirección a #login');
    });
    expect(window.location.hash).toBe('#login');
  });

  it('muestra error contextual y no redirige si el correo ya está registrado', async () => {
    spyOn(api, 'request').and.rejectWith(new Error('El correo ya está registrado.'));
    render(<RegisterPage navbar={{}} />);
    llenarFormulario('Ana', 'admin@poe.com', '1234');

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain('El correo ya está registrado.');
    });
    expect(window.location.hash).not.toBe('#login');
  });
});
