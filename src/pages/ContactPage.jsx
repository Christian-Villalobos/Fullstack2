import { ContactTemplate } from '../components/templates/ContactTemplate';
import { saveContactMessage } from '../services/contact';
import { IMAGES } from '../constants/images';

const contactTitles = [
  { variant: "h1", content: "Contacto y Soporte", className: "titulo-principal" },
  { variant: "p", content: "¿Tienes dudas sobre un intercambio, una entrega o problemas con tu cuenta? Déjanos un mensaje.", className: "subtitulo" }
];

const contactCards = [
  {
    src: IMAGES.poe2Soldier,
    alt: 'Soporte 24/7',
    title: 'Soporte 24/7',
    description: 'Atención personalizada para que tus orbes lleguen a salvo y a tiempo a tu alijo.'
  },
  {
    src: IMAGES.poeLogo,
    alt: 'Comunidad Oficial',
    title: 'Comunidad Oficial',
    description: 'Únete a nuestra comunidad para verificar cotizaciones y reputación en tiempo real.'
  }
];

export function ContactPage({ navbar, footer }) {
  // Configuración del formulario de soporte; valida largos mínimos antes de llamar a la API
  const contactForm = {
    resetOnSuccess: true,
    fields: [
      {
        label: "Nombre o IGN (In-Game Name)",
        type: "text",
        name: "name",
        placeholder: "Ej. Marauder99",
        autoComplete: "name",
        required: true,
        minLength: 2,
        minLengthMessage: "El nombre debe tener al menos 2 caracteres."
      },
      {
        label: "Correo electrónico",
        type: "email",
        name: "email",
        placeholder: "tu@correo.com",
        autoComplete: "email",
        required: true
      },
      {
        label: "Asunto",
        type: "text",
        name: "subject",
        placeholder: "¿En qué podemos ayudarte?",
        autoComplete: "off",
        required: true,
        minLength: 3,
        minLengthMessage: "El asunto debe tener al menos 3 caracteres."
      },
      {
        label: "Mensaje",
        type: "text",
        name: "message",
        placeholder: "Describe los detalles de tu consulta u orden...",
        hint: "Mínimo 10 caracteres.",
        autoComplete: "off",
        required: true,
        minLength: 10,
        minLengthMessage: "El mensaje debe tener al menos 10 caracteres."
      }
    ],
    buttonText: "Enviar Mensaje",
    onSubmit: async (data) => {
      return await saveContactMessage(data);
    }
  };

  return (
    <ContactTemplate
      navbar={navbar}
      titles={contactTitles}
      contactCards={contactCards}
      form={contactForm}
      footer={footer}
    />
  );
}