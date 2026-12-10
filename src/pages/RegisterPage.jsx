import { RegisterTemplate } from "../components/templates/RegisterTemplate";
import { registerUser } from "../services/auth";

const textos = [
    { variant: "h1", content: "Registro", className: "titulo-principal" },
    { variant: "p", content: "Compra y vende los mejores orbes y objetos de Path of Exile con entrega inmediata", className: "subtitulo" }
];

// Configuración del formulario de registro con sugerencias, autocomplete y validaciones
const registerForm = {
    fields: [
        {
            label: "Nombre",
            type: "text",
            name: "name",
            placeholder: "Tu nombre o IGN",
            hint: "Entre 2 y 100 caracteres.",
            autoComplete: "name",
            required: true,
            minLength: 2
        },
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
            placeholder: "Mínimo 4 caracteres",
            hint: "Usa al menos 4 caracteres.",
            autoComplete: "new-password",
            required: true,
            minLength: 4
        }
    ],
    buttonText: "Registrarse",
    onSubmit: async (data) => {
        const result = await registerUser(data);

        if (result.ok) {
            window.location.hash = '#login';
        }
        return result;
    }
};

export function RegisterPage({ navbar, footer }) {
    return (
        <RegisterTemplate
            navbar={navbar}
            texts={textos}
            form={registerForm}
            footer={footer}
        />
    );
}