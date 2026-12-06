import { CartItem } from '../molecules/CartItem';
import { Text } from '../atoms/Text';
import { Button } from '../atoms/Button';
import { useState } from 'react';

// Organismo: lista completa del carrito + selector de método de pago + acciones
export function CartList({
    cart = [],
    paymentMethods = [],
    onAdd,
    onRemove,
    onClear,
    onCheckout,
}) {
    const [isCheckingOut, setIsCheckingOut] = useState(false);
    const [selectedMethodId, setSelectedMethodId] = useState('');

    // Calcula el total sumando precio * qty de cada producto
    const total = cart.reduce((sum, item) => {
        const raw = typeof item.price === 'number' ? item.price : item.price.replace('$', '').replace(' USD', '');
        const price = parseFloat(raw) || 0;
        return sum + price * item.qty;
    }, 0);

    // Si el carrito está vacío, mostramos un mensaje
    if (cart.length === 0) {
        return (
            <div className="cart-empty">
                <Text variant="p" className="cart-empty-text">
                    Tu carrito está vacío. ¡Ve a la tienda y agrega algunos orbes!
                </Text>
                <Button
                    className="btn-gold"
                    onClick={() => { window.location.hash = '#tienda'; }}
                >
                    Ir a la Tienda
                </Button>
            </div>
        );
    }

    const defaultMethod = paymentMethods.find((m) => m.isDefault) || paymentMethods[0];
    const effectiveMethodId = selectedMethodId || (defaultMethod ? String(defaultMethod.id) : '');

    const handleCheckoutClick = async () => {
        if (!onCheckout) return;
        setIsCheckingOut(true);
        try {
            await onCheckout(effectiveMethodId ? Number(effectiveMethodId) : undefined);
        } finally {
            setIsCheckingOut(false);
        }
    };

    return (
        <div className="cart-list">
            {/* Fila por cada producto */}
            {cart.map((item) => (
                <CartItem
                    key={item.name}
                    src={item.src}
                    alt={item.alt}
                    name={item.name}
                    price={item.price}
                    qty={item.qty}
                    onAdd={() => onAdd(item)}
                    onRemove={() => onRemove(item.name)}
                />
            ))}

            {/* Selector de método de pago si el usuario tiene métodos cargados */}
            {paymentMethods.length > 0 && (
                <div className="cart-payment-method">
                    <label htmlFor="cart-payment-select" className="cart-payment-label">
                        💳 Método de pago:
                    </label>
                    <select
                        id="cart-payment-select"
                        value={effectiveMethodId}
                        onChange={(e) => setSelectedMethodId(e.target.value)}
                        className="cart-payment-select"
                        disabled={isCheckingOut}
                    >
                        {paymentMethods.map((method) => (
                            <option key={method.id} value={String(method.id)}>
                                {method.provider || 'PAYPAL'} — {method.alias} ({method.accountLabel})
                                {method.isDefault ? ' [Predeterminado]' : ''}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {/* Total y acciones */}
            <div className="cart-summary">
                <Text variant="p" className="cart-total">
                    Total: <strong>${total.toFixed(2)} USD</strong>
                </Text>
                <div className="cart-actions">
                    <Button className="btn-white" onClick={onClear} disabled={isCheckingOut}>
                        Vaciar carrito
                    </Button>
                    <Button
                        className="btn-gold"
                        onClick={handleCheckoutClick}
                        disabled={isCheckingOut}
                    >
                        {isCheckingOut ? 'Procesando pago...' : 'Finalizar compra'}
                    </Button>
                </div>
            </div>
        </div>
    );
}
