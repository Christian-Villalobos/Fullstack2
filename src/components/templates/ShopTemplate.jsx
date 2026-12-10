import { Navbar } from '../organisms/Navbar';
import { Texts } from '../molecules/Texts';
import { ProductList } from '../organisms/ProductList';
import { Footer } from '../organisms/Footer';

// Template: solo define DÓNDE va cada pieza. No tiene datos propios.
// onAddToCart se pasa hacia abajo hasta ProductCard
export function ShopTemplate({ navbar, titles, products, onAddToCart, footer }) {
    return (
        <div className="home">
            {/* 1. Barra superior */}
            <Navbar {...navbar} />

            {/* Contenido principal */}
            <main className="main-content">
                {/* 2. Título y subtítulo */}
                <section>
                    <Texts texts={titles} />
                </section>

                {/* 3. Lista de productos */}
                <section>
                    <ProductList products={products} onAddToCart={onAddToCart} />
                </section>
            </main>

            {/* 4. Footer */}
            {footer && <Footer {...footer} />}
        </div>
    );
}