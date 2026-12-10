import { Image } from '../atoms/Image';
import { Text } from '../atoms/Text';

// Molécula: tarjeta informativa independiente con imagen, título y descripción
export function ImageCard({ src, alt, title, description }) {
    return (
        <article className="image-card">
            <Image src={src} alt={alt} />
            <Text variant="h3">{title}</Text>
            <Text variant="p">{description}</Text>
        </article>
    );
}