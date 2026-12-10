import { useState } from 'react';
import { Text } from '../atoms/Text';
import { Button } from '../atoms/Button';
import { Input } from '../atoms/Input';

export function PaymentMethodList({
  methods = [],
  onAddMethod,
  onSetDefault,
  onDeleteMethod,
}) {
  const [alias, setAlias] = useState('');
  const [accountLabel, setAccountLabel] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [feedback, setFeedback] = useState({ text: '', type: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!onAddMethod) return;

    setFeedback({ text: '', type: '' });
    setIsSubmitting(true);
    try {
      const res = await onAddMethod({ alias, accountLabel, isDefault });
      if (res?.ok) {
        setFeedback({ text: res.message || 'Método de pago agregado.', type: 'success' });
        setAlias('');
        setAccountLabel('');
        setIsDefault(false);
      } else {
        setFeedback({ text: res?.message || 'No se pudo guardar el método de pago.', type: 'error' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="admin-panel-card">
      <Text variant="h2" className="text-xl text-[#f3caa1] font-bold mb-2">
        💳 Mis Métodos de Pago ({methods.length})
      </Text>
      <Text variant="p" className="text-sm text-gray-400 mb-4">
        Administra tus cuentas de PayPal para completar tus compras rápidamente.
      </Text>

      {feedback.text && (
        <div
          className={`p-3 mb-4 rounded text-sm ${
            feedback.type === 'success'
              ? 'bg-green-900/60 text-green-200 border border-green-600'
              : 'bg-red-900/60 text-red-200 border border-red-600'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {onAddMethod && (
        <form
          onSubmit={handleSubmit}
          className="mb-6 bg-[#12100e] p-4 rounded border border-[#524434]/50"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
            <div>
              <label htmlFor="payment-alias" className="block text-xs text-[#ceaa7b] mb-1 font-semibold">
                Alias (Ej. PayPal Principal)
              </label>
              <Input
                id="payment-alias"
                name="alias"
                type="text"
                autoComplete="off"
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                placeholder="PayPal Personal"
                maxLength={80}
                required
                className="w-full bg-[#181614] border border-[#524434] text-white p-2.5 rounded text-base sm:text-sm outline-none focus:border-[#a37938]"
              />
            </div>

            <div>
              <label htmlFor="payment-account" className="block text-xs text-[#ceaa7b] mb-1 font-semibold">
                Cuenta / Correo PayPal
              </label>
              <Input
                id="payment-account"
                name="accountLabel"
                type="text"
                autoComplete="email"
                value={accountLabel}
                onChange={(e) => setAccountLabel(e.target.value)}
                placeholder="tu@paypal.com"
                maxLength={120}
                required
                className="w-full bg-[#181614] border border-[#524434] text-white p-2.5 rounded text-base sm:text-sm outline-none focus:border-[#a37938]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
              />
              Usar como predeterminado
            </label>

            <Button
              type="submit"
              className="btn-gold text-sm w-full sm:w-auto"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Guardando...' : '+ Agregar PayPal'}
            </Button>
          </div>
        </form>
      )}

      {methods.length === 0 ? (
        <p className="text-gray-400 italic text-sm">
          No tienes métodos de pago guardados.
        </p>
      ) : (
        <div className="table-scroll-wrapper">
          <table className="responsive-table w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#524434] text-[#ceaa7b]">
                <th className="pb-3 px-2">Proveedor</th>
                <th className="pb-3 px-2">Alias</th>
                <th className="pb-3 px-2">Cuenta</th>
                <th className="pb-3 px-2">Estado</th>
                <th className="pb-3 px-2 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {methods.map((method) => (
                <tr
                  key={method.id}
                  className="border-b border-[#524434]/40 hover:bg-[#201d19]"
                >
                  <td data-label="Proveedor" className="py-3 px-2 font-semibold text-[#f3caa1]">
                    {method.provider || 'PAYPAL'}
                  </td>
                  <td data-label="Alias" className="py-3 px-2 text-white">
                    {method.alias}
                  </td>
                  <td data-label="Cuenta" className="py-3 px-2 text-gray-300">
                    {method.accountLabel}
                  </td>
                  <td data-label="Estado" className="py-3 px-2">
                    {method.isDefault ? (
                      <span className="bg-green-900/60 text-green-300 border border-green-600 px-2 py-0.5 rounded text-xs whitespace-nowrap">
                        Predeterminado
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400">Secundario</span>
                    )}
                  </td>
                  <td data-label="Acciones" className="py-3 px-2 text-right cell-actions">
                    <div className="flex flex-wrap gap-2 justify-end">
                      {!method.isDefault && onSetDefault && (
                        <Button
                          className="btn-white text-xs py-1 px-2"
                          onClick={() => onSetDefault(method.id)}
                        >
                          Predeterminar
                        </Button>
                      )}
                      {onDeleteMethod && (
                        <Button
                          className="btn-danger text-xs py-1 px-2"
                          onClick={() => onDeleteMethod(method.id)}
                        >
                          Eliminar
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
