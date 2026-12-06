import { apiRequest } from './api';

function normalizeMethod(method) {
  if (!method) return null;
  return {
    id: method.id,
    alias: method.alias,
    accountLabel: method.accountLabel,
    provider: method.provider || 'PAYPAL',
    isDefault: Boolean(method.isDefault ?? method.default),
  };
}

// Listar métodos de pago activos del usuario: GET /api/v1/payment-methods/user/{userId}
export async function getPaymentMethods(userId) {
  if (!userId) return [];

  try {
    const data = await apiRequest(`/api/v1/payment-methods/user/${userId}`);
    if (!Array.isArray(data)) return [];
    return data.map(normalizeMethod).filter(Boolean);
  } catch (error) {
    console.error('Error al obtener métodos de pago:', error.message);
    return [];
  }
}

// Guardar nuevo método de pago (PAYPAL): POST /api/v1/payment-methods/user/{userId}
export async function addPaymentMethod(userId, { alias = '', accountLabel = '', isDefault = false }) {
  const cleanAlias = alias.trim();
  const cleanLabel = accountLabel.trim();

  if (!userId) {
    return { ok: false, message: 'Debes iniciar sesión para agregar un método de pago.' };
  }
  if (!cleanAlias || cleanAlias.length > 80) {
    return { ok: false, message: 'El alias es obligatorio (máximo 80 caracteres).' };
  }
  if (!cleanLabel || cleanLabel.length > 120) {
    return { ok: false, message: 'La cuenta de PayPal es obligatoria (máximo 120 caracteres).' };
  }

  try {
    const created = await apiRequest(`/api/v1/payment-methods/user/${userId}`, {
      method: 'POST',
      body: JSON.stringify({
        alias: cleanAlias,
        accountLabel: cleanLabel,
        isDefault: Boolean(isDefault),
      }),
    });
    return {
      ok: true,
      message: 'Método de pago guardado con éxito.',
      method: normalizeMethod(created),
    };
  } catch (error) {
    return { ok: false, message: error.message };
  }
}

// Marcar método como predeterminado: PATCH /api/v1/payment-methods/user/{userId}/{methodId}/default
export async function setDefaultPaymentMethod(userId, methodId) {
  if (!userId || !methodId) {
    return { ok: false, message: 'Usuario o método de pago inválido.' };
  }

  try {
    const updated = await apiRequest(`/api/v1/payment-methods/user/${userId}/${methodId}/default`, {
      method: 'PATCH',
    });
    return {
      ok: true,
      message: 'Método predeterminado actualizado.',
      method: normalizeMethod(updated),
    };
  } catch (error) {
    return { ok: false, message: error.message };
  }
}

// Eliminar método de pago (soft-delete): DELETE /api/v1/payment-methods/user/{userId}/{methodId}
export async function deletePaymentMethod(userId, methodId) {
  if (!userId || !methodId) {
    return { ok: false, message: 'Usuario o método de pago inválido.' };
  }

  try {
    const res = await apiRequest(`/api/v1/payment-methods/user/${userId}/${methodId}`, {
      method: 'DELETE',
    });
    return {
      ok: true,
      message: res?.message || 'Método de pago eliminado correctamente.',
    };
  } catch (error) {
    return { ok: false, message: error.message };
  }
}
