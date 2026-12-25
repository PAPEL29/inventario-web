
import { useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  X,
  LoaderCircle,
  Package
} from 'lucide-react';

import { supabase } from '../services/supabase';

export default function MovementForm({
  products,
  type,
  onClose,
  onMovementSaved
}) {
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selectedProduct = products.find(
    (product) => product.id === productId
  );

  const isEntry = type === 'entrada';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!productId) {
      setError('Selecciona un producto.');
      return;
    }

    const amount = Number(quantity);

    if (!Number.isInteger(amount) || amount <= 0) {
      setError('Ingresa una cantidad válida.');
      return;
    }

    if (!isEntry && amount > selectedProduct.existencia) {
      setError('No hay suficientes unidades disponibles.');
      return;
    }

    setLoading(true);

    try {
      const { error: rpcError } = await supabase.rpc(
        isEntry ? 'register_stock_entry' : 'register_sale',
        isEntry
          ? {
              p_product_id: productId,
              p_quantity: amount,
              p_notes: notes.trim() || null,
            }
          : {
              p_product_id: productId,
              p_quantity: amount,
            }
      );

      if (rpcError) throw rpcError;

      if (onMovementSaved) {
        await onMovementSaved();
      }

      onClose();
    } catch (err) {
      console.error('Error al registrar movimiento:', err);

      setError(
        err.message || 'No se pudo registrar el movimiento.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="product-modal movement-modal">

        <div className="modal-header">
          <div>
            <h2>
              {isEntry ? 'Registrar entrada' : 'Registrar salida'}
            </h2>

            <p>
              {isEntry
                ? 'Agregar unidades al inventario.'
                : 'Retirar unidades del inventario.'}
            </p>
          </div>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={loading}
          >
            <X size={20} />
          </button>
        </div>

        <div className={`movement-indicator ${isEntry ? 'entry' : 'exit'}`}>
          {isEntry ? (
            <ArrowDownToLine size={26} />
          ) : (
            <ArrowUpFromLine size={26} />
          )}

          <span>
            {isEntry ? 'Entrada de mercancía' : 'Salida de mercancía'}
          </span>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Seleccionar producto *</label>

            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              required
            >
              <option value="">Selecciona un producto</option>

              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.nombre} — {product.existencia} disponibles
                </option>
              ))}
            </select>
          </div>

          {selectedProduct && (
            <div className="selected-product">
              <Package size={20} />

              <div>
                <strong>{selectedProduct.nombre}</strong>
                <span>
                  Existencias actuales: {selectedProduct.existencia}
                </span>
              </div>
            </div>
          )}

          <div className="form-group">
            <label>Cantidad *</label>

            <input
              type="number"
              min="1"
              step="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
          </div>

          {isEntry && (
            <div className="form-group">
              <label>Observaciones (opcional)</label>

              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ej. Reposición de mercancía"
              />
            </div>
          )}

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
              className={`btn-primary ${isEntry ? 'entry-button' : 'exit-button'}`}
              disabled={loading || products.length === 0}
            >
              {loading ? (
                <>
                  <LoaderCircle size={17} className="spin" />
                  Procesando...
                </>
              ) : (
                <>
                  {isEntry ? (
                    <ArrowDownToLine size={17} />
                  ) : (
                    <ArrowUpFromLine size={17} />
                  )}

                  {isEntry ? 'Registrar entrada' : 'Registrar salida'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
