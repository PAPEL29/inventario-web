
import { Package, LogOut, UserCircle } from 'lucide-react';

export default function Header({ user, onLogout }) {
  const userName =
    user?.user_metadata?.nombre ||
    user?.email?.split('@')[0] ||
    'Usuario';

  return (
    <header className="app-header">
      <div className="header-brand">
        <div className="header-logo">
          <Package size={23} />
        </div>

        <div className="header-title">
          <h1>Mi Inventario</h1>
          <span>Control de existencias</span>
        </div>
      </div>

      <div className="header-user">
        <div className="user-info">
          <UserCircle size={20} />
          <span>{userName}</span>
        </div>

        <button
          type="button"
          className="logout-button"
          onClick={onLogout}
          title="Cerrar sesión"
          aria-label="Cerrar sesión"
        >
          <LogOut size={18} />
          <span>Salir</span>
        </button>
      </div>
    </header>
  );
}
