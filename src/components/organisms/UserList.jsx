import { Text } from '../atoms/Text';
import { Button } from '../atoms/Button';
import { isAdminUser } from '../../services/auth';

// Organismo: tabla con todos los usuarios registrados (solo la ve el admin)
// users: [{ name, email, role }, ...]
// onDelete: función que se ejecuta al presionar "Eliminar" (recibe el correo del usuario)
export function UserList({ users = [], onDelete }) {
    return (
        <div className="user-list">
            <Text variant="h2" className="user-list-title">
                Usuarios registrados ({users.length})
            </Text>

            <div className="table-scroll-wrapper">
                <table className="responsive-table">
                    <thead>
                        <tr>
                            <th>Nombre</th>
                            <th>Correo</th>
                            <th>Rol</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {/* Una fila por usuario; el correo es único, por eso sirve como key */}
                        {users.map((user) => (
                            <tr key={user.email}>
                                <td data-label="Nombre">{user.name}</td>
                                <td data-label="Correo">{user.email}</td>
                                <td data-label="Rol">{user.role}</td>
                                <td data-label="Acciones" className="cell-actions">
                                    {isAdminUser(user) ? (
                                        '—'
                                    ) : (
                                        <Button className="btn-danger" onClick={() => onDelete(user.email)}>
                                            Eliminar
                                        </Button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
