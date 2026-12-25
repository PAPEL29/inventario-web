
import { useState } from 'react';
import { supabase } from '../services/supabase';
import { X, PackagePlus, LoaderCircle } from 'lucide-react';

export default function ProductForm({ onClose, onProductAdded }) {
  const [form, setForm] = useState({
    nombre: '',
    codigo: '',
    descripcion: '',
    existencia: 0,
    stock_minimo: 0,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.nombre.trim()) {
      setError('El nombre del producto es obligatorio.');
      return;
    }

    if (Number(form.existencia) < 0 || Number(form.stock_minimo) < 0) {
      setError('Las cantidades no pueden ser negativas.');
      return;
    }

    setLoading(true);

    try {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error('Debes iniciar sesión.');

      const { error: insertError } = await supabase
        .from('products')
        .insert({
          nombre: form.nombre.trim(),
          codigo: form.codigo.trim() || null,
          descripcion: form.descripcion.trim() || null,
          existencia: Number(form.existencia),
          stock_minimo: Number(form.stock_minimo),
        });

      if (insertError) throw insertError;

      if (onProductAdded) {
        await onProductAdded();
      }

      onClose();
    } catch (err) {
      console.error('Error al registrar producto:', err);
      setError(
        err.code === '23505'
          ? 'Ya existe un producto con ese código.'
          : err.message || 'No se pudo registrar el producto.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="product-modal">
        <div className="modal-header">
          <div>
            <h2>Nuevo producto</h2>
            <p>Registra un producto en tu inventario.</p>
          </div>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={loading}
            aria-label="Cerrar"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nombre del producto *</label>
            <input
              type="text"
              name="nombre"
              value={form.nombre}
              onChange={handleChange}
              placeholder="Ej. Tornillo de 1/2"
              required
            />
          </div>

          <div className="form-group">
            <label>Código del producto</label>
            <input
              type="text"
              name="codigo"
              value={form.codigo}
              onChange={handleChange}
              placeholder="Ej. TOR-001"
            />
          </div>

          <div className="form-group">
            <label>Descripción</label>
            <textarea
              name="descripcion"
              value={form.descripcion}
              onChange={handleChange}
              placeholder="Descripción opcional"
              rows={3}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Existencia inicial *</label>
              <input
                type="number"
                name="existencia"
                min="0"
                step="1"
                value={form.existencia}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Stock mínimo</label>
              <input
                type="number"
                name="stock_minimo"
                min="0"
                step="1"
                value={form.stock_minimo}
                onChange={handleChange}
              />
            </div>
          </div>

          {error && (
            <div className="form-error">
              {error}
            </div>
          )}

          <div className="modal-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <LoaderCircle size={17} className="spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <PackagePlus size={17} />
                  Guardar producto
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
