import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LoginPage } from '../../pages/LoginPage';
import { api } from '../../services/api';

describe('LoginPage', () => {
  beforeEach(() => {
    localStorage.clear();
    window.location.hash = '';
  });

  it('con credenciales correctas guarda sesión y va al perfil', async () => {
    spyOn(api, 'request').and.resolveTo({
      data: { id: 1, name: 'Ana', email: 'ana@mail.com', role: 'ROLE_USER' },
    });
    render(<LoginPage navbar={{}} />);

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ana@mail.com' } });
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: '1234' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Iniciar sesión' }).closest('form'));

    await waitFor(() => {
      if (window.location.hash !== '#perfil') throw new Error('Esperando redirección a #perfil');
    });
    expect(window.location.hash).toBe('#perfil');
  });

  it('con credenciales incorrectas muestra error contextual y no navega', async () => {
    spyOn(api, 'request').and.rejectWith(new Error('Correo o contraseña incorrectos.'));
    render(<LoginPage navbar={{}} />);

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'x@mail.com' } });
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'mala' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Iniciar sesión' }).closest('form'));

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain('Correo o contraseña incorrectos.');
    });
    expect(window.location.hash).not.toBe('#perfil');
  });
});
