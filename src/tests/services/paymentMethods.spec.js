import { api } from '../../services/api';
import {
  getPaymentMethods,
  addPaymentMethod,
  setDefaultPaymentMethod,
  deletePaymentMethod,
} from '../../services/paymentMethods';

describe('paymentMethods service', () => {
  it('lista métodos de pago del usuario', async () => {
    spyOn(api, 'request').and.resolveTo({
      data: [
        { id: 1, alias: 'Principal', accountLabel: 'ana@paypal.com', provider: 'PAYPAL', isDefault: true },
      ],
    });

    const list = await getPaymentMethods(1);
    expect(list.length).toBe(1);
    expect(list[0].isDefault).toBeTrue();
  });

  it('agrega un nuevo método de pago PAYPAL', async () => {
    const spy = spyOn(api, 'request').and.resolveTo({
      data: { id: 2, alias: 'Secundaria', accountLabel: 'ana2@paypal.com', provider: 'PAYPAL', isDefault: false },
    });

    const res = await addPaymentMethod(1, {
      alias: 'Secundaria',
      accountLabel: 'ana2@paypal.com',
      isDefault: false,
    });

    expect(res.ok).toBeTrue();
    expect(res.method.id).toBe(2);
    expect(spy).toHaveBeenCalledWith(jasmine.objectContaining({
      url: '/api/v1/payment-methods/user/1',
      method: 'POST',
    }));
  });

  it('marca método como predeterminado y elimina método', async () => {
    const spy = spyOn(api, 'request').and.returnValues(
      Promise.resolve({ data: { id: 2, alias: 'Secundaria', accountLabel: 'ana2@paypal.com', isDefault: true } }),
      Promise.resolve({ data: { message: 'Método de pago eliminado correctamente' } })
    );

    const defRes = await setDefaultPaymentMethod(1, 2);
    expect(defRes.ok).toBeTrue();
    expect(defRes.method.isDefault).toBeTrue();

    const delRes = await deletePaymentMethod(1, 2);
    expect(delRes.ok).toBeTrue();
    expect(spy).toHaveBeenCalledTimes(2);
  });
});
