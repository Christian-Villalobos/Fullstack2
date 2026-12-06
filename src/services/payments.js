import { apiRequest } from './api';

// Iniciar pago simulado: POST /api/v1/payments/initiate
export async function initiatePayment({ userId, orderId, paymentMethodId } = {}) {
  if (!userId || !orderId) {
    return { ok: false, message: 'Usuario u orden inválida para iniciar el pago.' };
  }

  const payload = { userId, orderId };
  if (paymentMethodId) {
    payload.paymentMethodId = paymentMethodId;
  }

  try {
    const payment = await apiRequest('/api/v1/payments/initiate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return { ok: true, payment };
  } catch (error) {
    return { ok: false, message: error.message };
  }
}

// Confirmar pago al cerrar la pestaña de PayPal: PATCH /api/v1/payments/{paymentId}/complete
export async function completePayment(paymentId) {
  if (!paymentId) {
    return { ok: false, message: 'ID de pago inválido.' };
  }

  try {
    const payment = await apiRequest(`/api/v1/payments/${paymentId}/complete`, {
      method: 'PATCH',
    });
    return { ok: true, payment };
  } catch (error) {
    return { ok: false, message: error.message };
  }
}

// Consultar último pago de una orden: GET /api/v1/payments/order/{orderId}
export async function getPaymentByOrder(orderId) {
  if (!orderId) {
    return { ok: false, message: 'Orden inválida.' };
  }

  try {
    const payment = await apiRequest(`/api/v1/payments/order/${orderId}`);
    return { ok: true, payment };
  } catch (error) {
    return { ok: false, message: error.message };
  }
}

/**
 * Abre la URL de PayPal en una nueva pestaña y monitorea su cierre con setInterval.
 * Al detectar win.closed === true, invoca PATCH /api/v1/payments/{paymentId}/complete.
 * Devuelve una función de limpieza para cancelar el intervalo si el componente se desmonta.
 */
export function openPaymentTabAndWaitClose(
  payment,
  { onComplete, onError, onPopupBlocked, pollIntervalMs = 500 } = {}
) {
  if (!payment?.id || !payment?.redirectUrl) {
    onError?.('No se recibió una URL de pago válida.');
    return null;
  }

  const win = window.open(payment.redirectUrl, '_blank');
  if (!win) {
    onPopupBlocked?.(payment);
    return null;
  }

  let finished = false;
  const intervalId = window.setInterval(async () => {
    if (finished || !win.closed) return;

    finished = true;
    window.clearInterval(intervalId);

    const completeRes = await completePayment(payment.id);
    if (completeRes.ok) {
      onComplete?.(completeRes.payment);
    } else {
      onError?.(completeRes.message || 'No se pudo confirmar el pago.');
    }
  }, pollIntervalMs);

  return () => {
    finished = true;
    window.clearInterval(intervalId);
  };
}
