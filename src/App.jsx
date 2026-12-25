
import { useEffect, useState } from 'react';
import { LoaderCircle } from 'lucide-react';

import { supabase } from './services/supabase';
import Login from './Pages/Login';
import Inventory from './Pages/Inventory';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Recuperar sesión existente
    const getSession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error('Error recuperando sesión:', error);
      }

      setUser(data?.session?.user ?? null);
      setLoading(false);
    };

    getSession();

    // Escuchar cambios de autenticación
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Cerrar sesión
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  if (loading) {
    return (
      <div className="app-loading">
        <LoaderCircle size={35} className="spin" />
        <p>Iniciando inventario...</p>
      </div>
    );
  }

  // Usuario no autenticado
  if (!user) {
    return <Login />;
  }

  // Usuario autenticado
  return (
    <Inventory
      user={user}
      onLogout={handleLogout}
    />
  );
}
