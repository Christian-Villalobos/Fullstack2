import { useEffect, useRef, useState, useCallback } from 'react';
import { ProfileTemplate } from '../components/templates/ProfileTemplate';
import { getCurrentUser, fetchUsers, deleteUser, isAdminUser } from '../services/auth';
import { getContactMessages, toggleMessageStatus, deleteContactMessage } from '../services/contact';
import { getUserOrders, getAllOrders, updateOrderStatus } from '../services/orders';
import {
    getPaymentMethods,
    addPaymentMethod,
    setDefaultPaymentMethod,
    deletePaymentMethod,
} from '../services/paymentMethods';
import { initiatePayment, openPaymentTabAndWaitClose } from '../services/payments';

export function ProfilePage({ navbar, footer }) {
    // Se lee una sola vez: así el objeto no cambia en cada render
    const [user] = useState(getCurrentUser);
    const isAdmin = isAdminUser(user);

    const [users, setUsers] = useState([]);
    const [contactMessages, setContactMessages] = useState([]);
    const [orders, setOrders] = useState([]);
    const [paymentMethods, setPaymentMethods] = useState([]);
    const paymentCleanupRef = useRef([]);

    const loadOrders = useCallback(async () => {
        if (!user) return;
        const data = isAdmin ? await getAllOrders() : await getUserOrders(user);
        setOrders(data);
    }, [user, isAdmin]);

    const loadPaymentMethods = useCallback(async () => {
        if (!user?.id) return;
        const methods = await getPaymentMethods(user.id);
        setPaymentMethods(methods);
    }, [user]);

    useEffect(() => {
        if (!user) {
            window.location.hash = '#login';
            return;
        }

        let isMounted = true;

        (async () => {
            const data = isAdmin ? await getAllOrders() : await getUserOrders(user);
            if (isMounted) setOrders(data);
        })();

        if (user.id) {
            getPaymentMethods(user.id).then((methods) => {
                if (isMounted) setPaymentMethods(methods);
            });
        }

        if (isAdmin) {
            fetchUsers().then((list) => {
                if (isMounted) setUsers(list);
            });
            getContactMessages().then((msgs) => {
                if (isMounted) setContactMessages(msgs);
            });
        }

        const handleOrdersUpdated = () => {
            loadOrders();
        };
        window.addEventListener('poe-orders-updated', handleOrdersUpdated);

        const cleanups = paymentCleanupRef.current;
        return () => {
            isMounted = false;
            window.removeEventListener('poe-orders-updated', handleOrdersUpdated);
            cleanups.forEach((cancel) => cancel());
            cleanups.length = 0;
        };
    }, [user, isAdmin, loadOrders]);

    if (!user) {
        return null;
    }

    const handleDeleteUser = async (email) => {
        if (!isAdmin) return;
        const confirmed = window.confirm(`¿Seguro que quieres eliminar a ${email}?`);
        if (!confirmed) return;

        const result = await deleteUser(email);
        alert(result.message);
        if (result.ok) setUsers(await fetchUsers());
    };

    const handleToggleContactStatus = async (id) => {
        const res = await toggleMessageStatus(id);
        if (res.ok) {
            setContactMessages(res.messages);
        } else {
            alert(res.message);
        }
    };

    const handleDeleteContactMessage = async (id) => {
        const confirmed = window.confirm('¿Deseas eliminar este mensaje de contacto?');
        if (!confirmed) return;

        const res = await deleteContactMessage(id);
        if (res.ok) {
            setContactMessages(res.messages);
        } else {
            alert(res.message);
        }
    };

    const handleUpdateOrderStatus = async (orderId, newStatus) => {
        const res = await updateOrderStatus(orderId, newStatus);
        if (res.ok) {
            await loadOrders();
        } else {
            alert(res.message);
        }
    };

    const handlePayOrder = async (order) => {
        if (!user?.id || !order?.id) return;

        const defaultMethod = paymentMethods.find((m) => m.isDefault) || paymentMethods[0];
        const res = await initiatePayment({
            userId: user.id,
            orderId: order.id,
            paymentMethodId: defaultMethod?.id,
        });

        if (!res.ok || !res.payment?.redirectUrl) {
            alert(res.message || 'No se pudo iniciar el pago.');
            return;
        }

        const cancelMonitor = openPaymentTabAndWaitClose(res.payment, {
            onComplete: async () => {
                alert(`¡Pago completado con éxito! Orden ${order.orderNumber || ''} confirmada.`);
                await loadOrders();
            },
            onError: (msg) => {
                alert(msg || 'No se pudo completar el pago.');
            },
            onPopupBlocked: () => {
                alert('El navegador bloqueó la ventana de PayPal. Permite ventanas emergentes e intenta nuevamente.');
            },
        });

        if (cancelMonitor) {
            paymentCleanupRef.current.push(cancelMonitor);
        }
    };

    const handleAddPaymentMethod = async (data) => {
        const res = await addPaymentMethod(user.id, data);
        if (res.ok) {
            await loadPaymentMethods();
        }
        return res;
    };

    const handleSetDefaultPaymentMethod = async (methodId) => {
        const res = await setDefaultPaymentMethod(user.id, methodId);
        if (res.ok) {
            await loadPaymentMethods();
        } else {
            alert(res.message);
        }
    };

    const handleDeletePaymentMethod = async (methodId) => {
        const confirmed = window.confirm('¿Deseas eliminar este método de pago?');
        if (!confirmed) return;

        const res = await deletePaymentMethod(user.id, methodId);
        if (res.ok) {
            await loadPaymentMethods();
        } else {
            alert(res.message);
        }
    };

    const titles = [
        {
            variant: 'h1',
            content: isAdmin ? 'Panel de Administrador' : 'Mi Perfil',
            className: 'titulo-principal',
        },
        { variant: 'p', content: `Bienvenido, ${user.name}`, className: 'subtitulo' },
    ];

    return (
        <ProfileTemplate
            navbar={navbar}
            titles={titles}
            user={user}
            users={users}
            onDeleteUser={handleDeleteUser}
            contactMessages={contactMessages}
            onToggleContactStatus={handleToggleContactStatus}
            onDeleteContactMessage={handleDeleteContactMessage}
            orders={orders}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onPayOrder={handlePayOrder}
            paymentMethods={paymentMethods}
            onAddPaymentMethod={handleAddPaymentMethod}
            onSetDefaultPaymentMethod={handleSetDefaultPaymentMethod}
            onDeletePaymentMethod={handleDeletePaymentMethod}
            footer={footer}
        />
    );
}
