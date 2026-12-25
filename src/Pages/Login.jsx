
import { useState } from 'react';
import {
  Package,
  LockKeyhole,
  Mail,
  Eye,
  EyeOff,
  LoaderCircle,
  LogIn
} from 'lucide-react';

import { supabase } from '../services/supabase';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Ingresa tu correo y contraseña.');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });

      if (error) throw error;

      if (onLogin) {
        onLogin(data.user);
      }

    } catch (err) {
      console.error('Error de autenticación:', err);

      setError(
        err.message === 'Invalid login credentials'
          ? 'Correo o contraseña incorrectos.'
          : err.message || 'No se pudo iniciar sesión.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-card">

        <div className="login-logo">
          <Package size={32} />
        </div>

        <div className="login-heading">
          <h1>Mi Inventario</h1>
          <p>Ingresa para administrar las existencias.</p>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label>Correo electrónico</label>

            <div className="login-input">
              <Mail size={18} />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Contraseña</label>

            <div className="login-input">
              <LockKeyhole size={18} />

              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresa tu contraseña"
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="form-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle size={19} className="spin" />
                Verificando...
              </>
            ) : (
              <>
                <LogIn size={19} />
                Iniciar sesión
              </>
            )}
          </button>

        </form>

        <p className="login-footer">
          Sistema de control de inventario
        </p>

      </section>
    </main>
  );
}
