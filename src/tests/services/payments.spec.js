import { api } from '../../services/api';
import {
  initiatePayment,
  completePayment,
  getPaymentByOrder,
  openPaymentTabAndWaitClose,
} from '../../services/payments';

describe('payments service', () => {
  it('inicia pago con POST /api/v1/payments/initiate', async () => {
    const mockPayment = {
      id: 10,
      orderId: 5,
      status: 'PENDING',
      redirectUrl: 'https://www.paypal.com/signin',
    };
    const spy = spyOn(api, 'request').and.resolveTo({ data: mockPayment });

    const res = await initiatePayment({ userId: 1, orderId: 5, paymentMethodId: 2 });
    expect(res.ok).toBeTrue();
    expect(res.payment).toEqual(mockPayment);
    expect(spy).toHaveBeenCalledWith(jasmine.objectContaining({
      url: '/api/v1/payments/initiate',
      method: 'POST',
      data: { userId: 1, orderId: 5, paymentMethodId: 2 },
    }));
  });

  it('completa pago con PATCH /api/v1/payments/{paymentId}/complete y consulta por orden', async () => {
    const spy = spyOn(api, 'request').and.returnValues(
      Promise.resolve({ data: { id: 10, status: 'COMPLETED' } }),
      Promise.resolve({ data: { id: 10, orderId: 5, status: 'COMPLETED' } })
    );

    const compRes = await completePayment(10);
    expect(compRes.ok).toBeTrue();
    expect(compRes.payment.status).toBe('COMPLETED');

    const getRes = await getPaymentByOrder(5);
    expect(getRes.ok).toBeTrue();
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('abre redirectUrl y al cerrarse la pestaña llama a PATCH complete', async () => {
    const fakeWin = { closed: false };
    const openSpy = spyOn(window, 'open').and.returnValue(fakeWin);
    const apiSpy = spyOn(api, 'request').and.resolveTo({
      data: { id: 77, orderId: 5, status: 'COMPLETED' },
    });

    const onComplete = jasmine.createSpy('onComplete');
    const cancel = openPaymentTabAndWaitClose(
      { id: 77, redirectUrl: 'https://www.paypal.com/signin' },
      { onComplete, pollIntervalMs: 20 }
    );

    expect(openSpy).toHaveBeenCalledWith('https://www.paypal.com/signin', '_blank');
    expect(apiSpy).not.toHaveBeenCalled();

    fakeWin.closed = true;

    await new Promise((resolve) => setTimeout(resolve, 60));

    expect(apiSpy).toHaveBeenCalledWith(jasmine.objectContaining({
      url: '/api/v1/payments/77/complete',
      method: 'PATCH',
    }));
    expect(onComplete).toHaveBeenCalledWith(jasmine.objectContaining({ id: 77, status: 'COMPLETED' }));
    if (cancel) cancel();
  });

  it('notifica si el navegador bloquea la ventana emergente', () => {
    spyOn(window, 'open').and.returnValue(null);
    const onPopupBlocked = jasmine.createSpy('onPopupBlocked');

    const cancel = openPaymentTabAndWaitClose(
      { id: 77, redirectUrl: 'https://www.paypal.com/signin' },
      { onPopupBlocked }
    );

    expect(cancel).toBeNull();
    expect(onPopupBlocked).toHaveBeenCalled();
  });
});
