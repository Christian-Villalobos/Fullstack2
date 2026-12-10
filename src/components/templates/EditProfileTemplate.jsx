import { useState } from 'react';
import { Text } from '../atoms/Text';
import { Button } from '../atoms/Button';
import { Input } from '../atoms/Input';

export function EditProfileTemplate({
  navbar,
  user,
  onUpdateProfile,
  onChangePassword,
  footer
}) {
  const [name, setName] = useState(user?.name || '');
  const [email] = useState(user?.email || '');
  const [profileMsg, setProfileMsg] = useState({ text: '', type: '' });

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passMsg, setPassMsg] = useState({ text: '', type: '' });

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMsg({ text: '', type: '' });
    const res = await onUpdateProfile({ name });
    setProfileMsg({ text: res.message, type: res.ok ? 'success' : 'error' });
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPassMsg({ text: '', type: '' });

    if (newPassword !== confirmPassword) {
      setPassMsg({ text: 'La nueva contraseña y la confirmación no coinciden.', type: 'error' });
      return;
    }

    const res = await onChangePassword(currentPassword, newPassword);
    setPassMsg({ text: res.message, type: res.ok ? 'success' : 'error' });
    if (res.ok) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <div className="profile-template">
      {navbar && <div className="nav-container">{navbar}</div>}

      <main className="page-content-wrapper">
        <div className="page-header-row">
          <div>
            <Text variant="h1" className="titulo-principal">Configuración de Cuenta</Text>
            <Text variant="p" className="subtitulo">Modifica tus datos personales y gestiona tu contraseña</Text>
          </div>
          <Button
            className="btn-white text-sm"
            onClick={() => { window.location.hash = '#perfil'; }}
          >
            ← Volver al Perfil
          </Button>
        </div>

        <div className="edit-profile-grid">
          {/* Bloque 1: Modificar Información Personal */}
          <section className="edit-profile-card">
            <Text variant="h2" className="text-xl text-[#f3caa1] font-bold mb-4">
              👤 Datos del Perfil
            </Text>

            {profileMsg.text && (
              <div className={`p-3 mb-4 rounded text-sm ${profileMsg.type === 'success' ? 'bg-green-900/60 text-green-200 border border-green-600' : 'bg-red-900/60 text-red-200 border border-red-600'}`}>
                {profileMsg.text}
              </div>
            )}

            <form onSubmit={handleProfileSubmit} className="flex flex-col gap-4">
              <div>
                <label htmlFor="edit-profile-name" className="block text-sm text-[#ceaa7b] mb-1">Nombre / IGN</label>
                <Input
                  id="edit-profile-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tu nombre o IGN"
                  required
                  className="w-full bg-[#100e0d] border border-[#524434] text-white p-2.5 rounded text-base focus:border-[#a37938] outline-none"
                />
              </div>

              <div>
                <label htmlFor="edit-profile-email" className="block text-sm text-[#ceaa7b] mb-1">Correo Electrónico (Registrado)</label>
                <Input
                  id="edit-profile-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  disabled
                  className="w-full bg-[#100e0d]/50 border border-[#524434] text-gray-400 p-2.5 rounded text-base cursor-not-allowed outline-none"
                />
              </div>

              <Button type="submit" className="btn-gold mt-2">
                Guardar Cambios
              </Button>
            </form>
          </section>

          {/* Bloque 2: Cambiar Contraseña */}
          <section className="edit-profile-card">
            <Text variant="h2" className="text-xl text-[#f3caa1] font-bold mb-4">
              🔒 Seguridad & Contraseña
            </Text>

            {passMsg.text && (
              <div className={`p-3 mb-4 rounded text-sm ${passMsg.type === 'success' ? 'bg-green-900/60 text-green-200 border border-green-600' : 'bg-red-900/60 text-red-200 border border-red-600'}`}>
                {passMsg.text}
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-4">
              <div>
                <label htmlFor="current-password" className="block text-sm text-[#ceaa7b] mb-1">Contraseña Actual</label>
                <Input
                  id="current-password"
                  name="currentPassword"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-[#100e0d] border border-[#524434] text-white p-2.5 rounded text-base focus:border-[#a37938] outline-none"
                />
              </div>

              <div>
                <label htmlFor="new-password" className="block text-sm text-[#ceaa7b] mb-1">Nueva Contraseña</label>
                <Input
                  id="new-password"
                  name="newPassword"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-[#100e0d] border border-[#524434] text-white p-2.5 rounded text-base focus:border-[#a37938] outline-none"
                />
              </div>

              <div>
                <label htmlFor="confirm-password" className="block text-sm text-[#ceaa7b] mb-1">Confirmar Nueva Contraseña</label>
                <Input
                  id="confirm-password"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-[#100e0d] border border-[#524434] text-white p-2.5 rounded text-base focus:border-[#a37938] outline-none"
                />
              </div>

              <Button type="submit" className="btn-gold mt-2">
                Actualizar Contraseña
              </Button>
            </form>
          </section>
        </div>
      </main>

      {footer && <div className="footer-container">{footer}</div>}
    </div>
  );
}
