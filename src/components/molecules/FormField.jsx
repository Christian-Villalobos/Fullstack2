import { Text } from '../atoms/Text';
import { Input } from '../atoms/Input';

// CAMBIO: ahora sacamos "name" de las props para poder usarlo también como id
export function FormField({
    label,
    name,
    type,
    value,
    onChange,
    placeholder,
    hint,
    error,
    className = "",
    ...props
}) {
    // Id único para vincular el mensaje de error con aria-describedby
    const errorId = error && name ? `${name}-error` : undefined;

    return (
        <div className={className}>
            {/* CAMBIO: htmlFor conecta la etiqueta con el input que tenga ese mismo id.
                Text pasa "htmlFor" al <label> gracias a ...props */}
            {label && <Text variant="label" htmlFor={name}>{label}</Text>}

            {/* CAMBIO: el input recibe id (para el label) y name (para el formulario) */}
            <Input
                id={name}
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                aria-invalid={error ? 'true' : undefined}
                aria-describedby={errorId}
                {...props}
            />

            {/* Sugerencia de formato cuando el campo no tiene error */}
            {hint && !error && <span className="field-hint">{hint}</span>}

            {/* Mensaje de error contextual asociado al campo */}
            {error && (
                <span id={errorId} role="alert" className="field-error">
                    {error}
                </span>
            )}
        </div>
    );
}