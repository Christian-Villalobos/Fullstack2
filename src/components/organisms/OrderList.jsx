import { Text } from '../atoms/Text';
import { Button } from '../atoms/Button';

export function OrderList({ orders = [], onUpdateStatus, onPayOrder, isAdmin = false }) {
  const showActionsColumn = isAdmin || Boolean(onPayOrder);

  if (!orders || orders.length === 0) {
    return (
      <div className="admin-panel-card">
        <Text variant="h2" className="text-xl text-[#f3caa1] font-bold mb-2">
          📜 {isAdmin ? 'Gestión de Todas las Órdenes' : 'Mis Órdenes de Compra'}
        </Text>
        <p className="text-gray-400 italic text-sm">No hay órdenes registradas.</p>
      </div>
    );
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'COMPLETED':
        return <span className="bg-green-900/60 text-green-300 border border-green-600 px-2 py-0.5 rounded text-xs whitespace-nowrap">Entregado</span>;
      case 'CANCELLED':
        return <span className="bg-red-900/60 text-red-300 border border-red-600 px-2 py-0.5 rounded text-xs whitespace-nowrap">Cancelado</span>;
      case 'PENDING':
      default:
        return <span className="bg-yellow-900/60 text-yellow-300 border border-yellow-600 px-2 py-0.5 rounded text-xs whitespace-nowrap">Pendiente de Pago / Trade</span>;
    }
  };

  return (
    <div className="admin-panel-card">
      <Text variant="h2" className="text-xl text-[#f3caa1] font-bold mb-2">
        📜 {isAdmin ? 'Gestión de Todas las Órdenes' : 'Mis Órdenes de Compra'} ({orders.length})
      </Text>
      <Text variant="p" className="text-sm text-gray-400 mb-4">
        {isAdmin
          ? 'Revisa el historial de ventas y cambia el estado tras la entrega in-game.'
          : 'Consulta tus pedidos realizados, paga tus órdenes pendientes con PayPal o revisa el código de entrega.'}
      </Text>

      <div className="table-scroll-wrapper">
        <table className="responsive-table w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-[#524434] text-[#ceaa7b]">
              <th className="pb-3 px-2">Código</th>
              <th className="pb-3 px-2">Fecha</th>
              {isAdmin && <th className="pb-3 px-2">Cliente</th>}
              <th className="pb-3 px-2">Detalle Ítems</th>
              <th className="pb-3 px-2">Total</th>
              <th className="pb-3 px-2">Estado</th>
              {showActionsColumn && <th className="pb-3 px-2 text-right">Acción</th>}
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.orderNumber || order.id} className="border-b border-[#524434]/40 hover:bg-[#201d19]">
                <td data-label="Código" className="py-3 px-2 font-mono font-semibold text-[#f3caa1]">
                  {order.orderNumber}
                </td>
                <td data-label="Fecha" className="py-3 px-2 text-xs text-gray-400 whitespace-nowrap">
                  {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Hoy'}
                </td>
                {isAdmin && (
                  <td data-label="Cliente" className="py-3 px-2">
                    <div>
                      <div className="font-medium text-white">{order.userName}</div>
                      <div className="text-xs text-gray-400">{order.userEmail}</div>
                    </div>
                  </td>
                )}
                <td data-label="Detalle Ítems" className="py-3 px-2 text-xs text-gray-300 cell-stack">
                  <div>
                    {order.items?.map((it, idx) => (
                      <div key={idx}>
                        • {it.quantity}x {it.productName}
                      </div>
                    ))}
                  </div>
                </td>
                <td data-label="Total" className="py-3 px-2 font-semibold text-[#e5c285] whitespace-nowrap">
                  ${Number(order.totalAmount).toFixed(2)} USD
                </td>
                <td data-label="Estado" className="py-3 px-2">
                  {getStatusBadge(order.status)}
                </td>
                {showActionsColumn && (
                  <td data-label="Acción" className="py-3 px-2 text-right cell-actions">
                    {order.status === 'PENDING' ? (
                      <div className="flex flex-wrap gap-2 justify-end">
                        {onPayOrder && (
                          <Button
                            className="btn-gold text-xs py-1 px-2"
                            onClick={() => onPayOrder(order)}
                          >
                            💳 Pagar con PayPal
                          </Button>
                        )}
                        {isAdmin && onUpdateStatus && (
                          <>
                            <Button
                              className="btn-white text-xs py-1 px-2"
                              onClick={() => onUpdateStatus(order.id, 'COMPLETED')}
                            >
                              Entregar
                            </Button>
                            <Button
                              className="btn-danger text-xs py-1 px-2"
                              onClick={() => onUpdateStatus(order.id, 'CANCELLED')}
                            >
                              Cancelar
                            </Button>
                          </>
                        )}
                      </div>
                    ) : (
                      <span className="text-gray-500">—</span>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
