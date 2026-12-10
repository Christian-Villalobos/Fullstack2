import { Navbar } from '../organisms/Navbar';
import { Texts } from '../molecules/Texts';
import { CartList } from '../organisms/CartList';
import { Footer } from '../organisms/Footer';

export function CartTemplate({
    navbar,
    titles,
    cart,
    paymentMethods = [],
    onAdd,
    onRemove,
    onClear,
    onCheckout,
    footer,
}) {
    return (
        <div className="cart-template">
            {/* 1. Barra superior */}
            <Navbar {...navbar} />

            {/* Contenido principal */}
            <main className="main-content">
                {/* 2. Título */}
                {titles && (
                    <section>
                        <Texts texts={titles} />
                    </section>
                )}

                {/* 3. Lista del carrito */}
                <section>
                    <CartList
                        cart={cart}
                        paymentMethods={paymentMethods}
                        onAdd={onAdd}
                        onRemove={onRemove}
                        onClear={onClear}
                        onCheckout={onCheckout}
                    />
                </section>
            </main>

            {/* 4. Footer */}
            {footer && <Footer {...footer} />}
        </div>
    );
}