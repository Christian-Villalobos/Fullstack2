import { CartTemplate } from '../components/templates/CartTemplate';

const cartTitles = [
    { variant: "h1", content: "Mi Carrito", className: "titulo-principal" },
    { variant: "p", content: "Revisa tus orbes antes de finalizar el intercambio", className: "subtitulo" }
];

export function CartPage({ navbar, footer, cart, paymentMethods = [], onAdd, onRemove, onClear, onCheckout }) {
    return (
        <CartTemplate
            navbar={navbar}
            titles={cartTitles}
            cart={cart}
            paymentMethods={paymentMethods}
            onAdd={onAdd}
            onRemove={onRemove}
            onClear={onClear}
            onCheckout={onCheckout}
            footer={footer}
        />
    );
}
