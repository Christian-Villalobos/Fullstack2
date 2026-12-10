import { Navbar } from '../organisms/Navbar';
import { Texts } from '../molecules/Texts';
import { ProfileCard } from '../organisms/ProfileCard';
import { UserList } from '../organisms/UserList';
import { ContactRequestList } from '../organisms/ContactRequestList';
import { OrderList } from '../organisms/OrderList';
import { PaymentMethodList } from '../organisms/PaymentMethodList';
import { Footer } from '../organisms/Footer';
import { Button } from '../atoms/Button';
import { isAdminUser } from '../../services/auth';

export function ProfileTemplate({
    navbar,
    titles,
    user,
    users,
    onDeleteUser,
    contactMessages = [],
    onToggleContactStatus,
    onDeleteContactMessage,
    orders = [],
    onUpdateOrderStatus,
    onPayOrder,
    paymentMethods = [],
    onAddPaymentMethod,
    onSetDefaultPaymentMethod,
    onDeletePaymentMethod,
    footer
}) {
    const isAdmin = isAdminUser(user);

    return (
        <div className="profile-template">
            {/* 1. Barra superior */}
            <Navbar {...navbar} />

            <main className="page-content-wrapper">
                {/* 2. Título y subtítulo */}
                {titles && <Texts texts={titles} />}

                {/* 3. Tarjeta con los datos del usuario */}
                <section className="profile-header-block">
                    <ProfileCard user={user} />

                    {/* Botones de acción según rol */}
                    <div className="profile-actions">
                        <Button
                            className="btn-gold text-sm shadow-md"
                            onClick={() => { window.location.hash = '#editar-perfil'; }}
                        >
                            ⚙️ Editar Perfil y Cambiar Contraseña
                        </Button>

                        {/* Botón exclusivo para admin */}
                        {isAdmin && (
                            <Button
                                className="btn-white text-sm shadow-md"
                                onClick={() => { window.location.hash = '#admin-productos'; }}
                            >
                                📦 Administrar Productos de la Tienda
                            </Button>
                        )}
                    </div>
                </section>

                {/* 4. HISTORIAL DE ÓRDENES (Para usuarios y admin) */}
                <OrderList
                    orders={orders}
                    isAdmin={isAdmin}
                    onUpdateStatus={onUpdateOrderStatus}
                    onPayOrder={onPayOrder}
                />

                {/* 5. MÉTODOS DE PAGO (PayPal) */}
                <PaymentMethodList
                    methods={paymentMethods}
                    onAddMethod={onAddPaymentMethod}
                    onSetDefault={onSetDefaultPaymentMethod}
                    onDeleteMethod={onDeletePaymentMethod}
                />

                {/* 6. SECCIÓN EXCLUSIVA DE ADMINISTRADOR */}
                {isAdmin && (
                    <section className="profile-admin-sections">
                        {/* Tabla de usuarios */}
                        <UserList users={users} onDelete={onDeleteUser} />

                        {/* Gestión de solicitudes de contacto */}
                        <ContactRequestList
                            messages={contactMessages}
                            onToggleStatus={onToggleContactStatus}
                            onDeleteMessage={onDeleteContactMessage}
                        />
                    </section>
                )}
            </main>

            {/* 7. Footer */}
            {footer && <Footer {...footer} />}
        </div>
    );
}
