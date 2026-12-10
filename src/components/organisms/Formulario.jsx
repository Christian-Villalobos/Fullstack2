import { FormField } from '../molecules/FormField';
import { Button } from '../atoms/Button';
import { useState } from 'react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Valida un campo individual según las reglas declaradas en su configuración
function validateField(field, rawValue) {
    const value = String(rawValue || '').trim();
    const label = field.label || field.name;

    if (field.required && !value) {
        return field.requiredMessage || `El campo "${label}" es obligatorio.`;
    }

    if (value && field.type === 'email' && !EMAIL_REGEX.test(value)) {
        return 'Ingresa un correo electrónico válido (ej. nombre@dominio.com).';
    }

    if (value && field.minLength && value.length < field.minLength) {
        return field.minLengthMessage || `"${label}" debe tener al menos ${field.minLength} caracteres.`;
    }

    if (typeof field.validate === 'function') {
        return field.validate(value) || '';
    }

    return '';
}

export function Formulario({
    fields = [],
    onSubmit,
    buttonText = "Enviar",
    className = "form",
    resetOnSuccess = false,
    children
}) {
    const [formData, setFormData] = useState({});
    // Errores por campo y mensaje general del formulario
    const [errors, setErrors] = useState({});
    const [feedback, setFeedback] = useState({ text: '', type: '' });

    const handleChange = (name) => (e) => {
        const nextValue = e.target.value;
        setFormData(prev => ({
            ...prev,
            [name]: nextValue
        }));

        // Limpia el error del campo apenas el usuario vuelve a escribir
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
        if (feedback.text) {
            setFeedback({ text: '', type: '' });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault(); // evita la recarga de la página
        setFeedback({ text: '', type: '' });

        // Validar todos los campos antes de llamar al padre
        const nextErrors = {};
        fields.forEach((field) => {
            const errorMsg = validateField(field, formData[field.name]);
            if (errorMsg) {
                nextErrors[field.name] = errorMsg;
            }
        });

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            setFeedback({
                text: 'Revisa los campos marcados antes de continuar.',
                type: 'error'
            });
            return;
        }

        // entrega los datos al padre y muestra feedback si devuelve { ok, message }
        const result = await onSubmit?.(formData);
        if (result && result.message) {
            setFeedback({
                text: result.message,
                type: result.ok ? 'success' : 'error'
            });
            if (result.ok && resetOnSuccess) {
                setFormData({});
            }
        }
    };

    return (
        // noValidate evita el tooltip nativo para mostrar nuestros mensajes inline en JS
        <form onSubmit={handleSubmit} className={className} noValidate>
            {feedback.text && (
                <div
                    role="alert"
                    className={`form-feedback ${
                        feedback.type === 'success' ? 'form-feedback-success' : 'form-feedback-error'
                    }`}
                >
                    {feedback.text}
                </div>
            )}

            {fields.map((field, index) => {
                // Separamos las reglas de validación JS para no pasarlas como atributos HTML al <input>
                const inputFieldProps = { ...field };
                delete inputFieldProps.validate;
                delete inputFieldProps.requiredMessage;
                delete inputFieldProps.minLengthMessage;
                return (
                    <FormField
                        key={field.name || index}
                        {...inputFieldProps}
                        value={formData[field.name] || ''}
                        onChange={handleChange(field.name)}
                        error={errors[field.name]}
                    />
                );
            })}

            <Button className="btn-gold" type="submit">
                {buttonText}
            </Button>
            {children}
        </form>
    );
}