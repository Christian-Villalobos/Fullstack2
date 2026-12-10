import { LoginTemplate } from '../components/templates/LoginTemplate';
import { loginUser } from '../services/auth';

const textos = [
    { variant: "h1", content: "Iniciar sesión", className: "titulo-principal" }
];

export function LoginPage({ navbar, footer, onLoginSuccess }) {
    // Configuración de campos con autocomplete y validación requerida
    const loginForm = {
        fields: [
            {
                label: "Email",
                type: "email",
                name: "email",
                placeholder: "tu@correo.com",
                autoComplete: "email",
                required: true
            },
            {
                label: "Contraseña",
                type: "password",
                name: "password",
                placeholder: "Ingresa tu contraseña",
                autoComplete: "current-password",
                required: true
            }
        ],
        buttonText: "Iniciar sesión",
        onSubmit: async (data) => {
            const result = await loginUser(data);

            if (result && result.ok && result.user) {
                if (onLoginSuccess) onLoginSuccess(result.user);
                window.location.hash = '#perfil';
                return { ok: true, message: `¡Bienvenido ${result.user.name}!` };
            }

            // Devuelve el error para mostrarlo dentro del formulario
            return {
                ok: false,
                message: result?.message || 'Correo o contraseña incorrectos.'
            };
        }
    };

    return (
        <LoginTemplate
            navbar={navbar}
            texts={textos}
            form={loginForm}
            footer={footer}
        />
    );
}