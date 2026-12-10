import { Navbar } from '../organisms/Navbar';
import { Texts } from '../molecules/Texts';
import { Image } from '../atoms/Image';
import { TextsImages } from '../molecules/TextsImages';
import { Footer } from '../organisms/Footer';

// Template: solo define DÓNDE va cada pieza. No tiene datos propios.
// Cambio: la prop "intro" ahora se llama "intros" (plural) porque será una lista.
export function HomeTemplate({ navbar, titles, logo, intros, footer }) {
    return (
        <div className="home">
            {/* 1. Barra superior */}
            <Navbar {...navbar} />

            {/* Contenido principal de la página */}
            <main className="main-content">
                <section>
                    {/* 2. Título y subtítulo */}
                    <Texts texts={titles} />

                    {/* 3. Logo grande centrado */}
                    <Image src={logo.src} alt={logo.alt} className={logo.className} />
                </section>

                <section>
                    {/* 4. Lista de bloques texto + imagen.
                        TextsImages recorre el arreglo y crea un TextImage por cada elemento */}
                    <TextsImages textsImages={intros} />
                </section>
            </main>

            {/* 5. Footer */}
            {footer && <Footer {...footer} />}
        </div>
    );
}