# Path of Exile - Currency Exchange (Frontend)

Frontend de la tienda online **Path of Exile Currency Exchange**, desarrollado en React para la asignatura **Desarrollo Fullstack II (DSY1104)**. Permite explorar el catálogo de divisas y orbes, gestionar el carrito de compras, administrar métodos de pago, realizar checkout y operar un panel de administración según el rol del usuario.

Se conecta mediante API REST con el backend monolito en Spring Boot:
- Repositorio backend: https://github.com/Ferreira0818/Backend-Parcial-3-Monolito

---

## Tecnologías

- **React 19** + **Vite 8**
- **Tailwind CSS v4** (`@tailwindcss/vite`) + hojas de estilo modulares en `src/styles/`
- **Axios** para consumo de la API REST e interceptores JWT
- **ImgBB API** para subida de imágenes de productos desde el panel de administración
- **Karma + Jasmine + Testing Library** para pruebas unitarias de componentes, páginas y servicios
- **ESLint** para análisis estático

---

## Requisitos previos

- Node.js 18 o superior (recomendado Node 20+) y npm
- Google Chrome instalado si vas a ejecutar los tests con Karma (`ChromeHeadless`)
- Backend corriendo en local (`http://localhost:8080`) o acceso al servicio desplegado en Render

---

## Configuración y ejecución local

1. Instalar dependencias:

```bash
npm install
```

2. Configurar el archivo `.env` en la raíz del proyecto (`Fullstack2ev2/.env`):

```env
VITE_API_URL=http://localhost:8080
VITE_IMGBB_API_KEY=tu_api_key_de_imgbb
```

> Si no defines `VITE_API_URL`, el cliente HTTP en `src/services/api.js` usa `http://localhost:8080` por defecto. Para apuntar al backend desplegado puedes usar `https://backend-parcial-3-monolito.onrender.com`.

3. Levantar el servidor de desarrollo:

```bash
npm run dev
```

La aplicación quedará disponible en `http://localhost:5173`.

---

## Scripts disponibles

- `npm run dev` — Inicia Vite en modo desarrollo.
- `npm run build` — Genera el bundle de producción en `dist/`.
- `npm run preview` — Sirve localmente el build de producción.
- `npm run lint` — Ejecuta ESLint sobre todo el proyecto.
- `npm test` — Corre la suite de pruebas unitarias una sola vez con Karma (`ChromeHeadlessCI`).
- `npm run test:watch` — Corre Karma en modo observación usando Chrome.

---

## Funcionalidades implementadas

- **Autenticación y sesión con JWT**: registro, inicio de sesión, restablecimiento de contraseña y cierre de sesión. El token se guarda junto a la sesión del usuario en `localStorage` (`poe_current_user`) y se adjunta automáticamente como `Authorization: Bearer <token>` en `src/services/api.js`. Si el backend responde `401`, se limpia la sesión y redirige a `#login`.
- **Catálogo y tienda (`#tienda`)**: listado de productos activos obtenidos desde `/api/v1/products`, con precios formateados en USD y botón de compra conectado al carrito remoto.
- **Carrito y checkout (`#carrito`)**: sincronización persistente con el backend (agregar, restar/quitar ítems, vaciar carrito), selección de método de pago y creación de orden + inicio de flujo de pago simulado con PayPal en nueva pestaña.
- **Perfil de usuario (`#perfil`, `#editar-perfil`)**: edición de nombre, cambio de contraseña, historial de órdenes (con opción de reintentar pagos pendientes) y administración de métodos de pago PayPal (agregar, marcar predeterminado y eliminar).
- **Panel de administrador (`#admin-productos` y secciones admin en `#perfil`)**: restringido a usuarios con `ROLE_ADMIN`. Permite crear productos (subiendo imagen a ImgBB o usando imágenes locales), actualizar stock, eliminar productos, cambiar el estado de órdenes, eliminar usuarios no administradores y revisar/rotar/eliminar mensajes de contacto.
- **Páginas informativas y soporte**: inicio (`#inicio`), quiénes somos (`#quienes-somos`), contacto (`#contacto`), términos (`#terminos`) y privacidad (`#privacidad`).

---

## Estructura del proyecto

El frontend está organizado siguiendo **Atomic Design**:

```text
src/
├── components/
│   ├── atoms/        # Button, Image, Input, Link, Text
│   ├── molecules/    # FormField, ProductCard, CartItem, ImageCard, etc.
│   ├── organisms/    # Navbar, Footer, Formulario, ProductList, CartList, OrderList, PaymentMethodList, ProductManager, UserList, ContactRequestList
│   └── templates/    # Layouts de cada vista
├── constants/        # Rutas de imágenes estáticas
├── pages/            # Lógica de estado, efectos y llamadas a servicios
├── services/         # Cliente Axios (api.js) y servicios (auth, products, cart, orders, payments, paymentMethods, contact, imageUpload)
├── styles/           # Estilos globales y CSS por átomo/molécula/organismo/template
└── tests/            # Specs de Jasmine + Testing Library y punto de entrada Karma
```

---

## Pruebas unitarias

Las pruebas están ubicadas en `src/tests/` y cubren átomos, moléculas, organismos, templates, páginas, navegación y servicios (incluyendo interceptores JWT y flujos de pago).

Para ejecutarlas:

```bash
npm test
```

Actualmente pasan **145 pruebas (`TOTAL: 145 SUCCESS`)** en Karma + Jasmine.
