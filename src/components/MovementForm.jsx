
import { useMemo, useState } from 'react';
import { supabase } from '../services/supabase';
import {
  Search,
  X,
  Package,
  ArrowDownToLine,
  ArrowUpFromLine,
  CheckCircle2,
  LoaderCircle,
} from 'lucide-react';

export default function MovementForm({
  products,
  type,
  onClose,
  onMovementSaved,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState('');
  const [notes, setNotes] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isEntry = type === 'entrada';

  const filteredProducts = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return products;

    return products.filter((product) => {
      const name = (product.nombre || '').toLowerCase();
      const code = (product.codigo || '').toLowerCase();

      return name.includes(search) || code.includes(search);
    });
  }, [products, searchTerm]);

  const handleSearch = (value) => {
    setSearchTerm(value);
    setSelectedProduct(null);
    setShowResults(true);
    setError('');
  };

  const handleSelectProduct = (product) => {
    setSelectedProduct(product);
    setSearchTerm(product.nombre);
    setShowResults(false);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedProduct) {
      setError('Selecciona un producto de la búsqueda.');
      return;
    }

    const amount = Number(quantity);

    if (!Number.isInteger(amount) || amount <= 0) {
      setError('Ingresa una cantidad entera mayor que cero.');
      return;
    }

    if (!isEntry && amount > selectedProduct.existencia) {
      setError(
        `No hay suficiente existencia. Disponible: ${selectedProduct.existencia}.`
      );
      return;
    }

    try {
      setLoading(true);

      let result;

      if (isEntry) {
        result = await supabase.rpc('register_stock_entry', {
          p_product_id: selectedProduct.id,
          p_quantity: amount,
          p_notes: notes.trim() || null,
        });
      } else {
        result = await supabase.rpc('register_sale', {
          p_product_id: selectedProduct.id,
          p_quantity: amount,
        });
      }

      if (result.error) {
        throw result.error;
      }

      await onMovementSaved?.();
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
    <div
      className="modal-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="product-modal movement-modal">
        <div className="modal-header">
          <div>
            <h2>
              {isEntry ? 'Registrar entrada' : 'Registrar salida'}
            </h2>
            <p>
              {isEntry
                ? 'Agrega unidades al inventario.'
                : 'Registra la salida de productos.'}
            </p>
          </div>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Cerrar"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="product-search">
              Buscar producto
            </label>

            <div className="product-search">
              <Search size={19} className="product-search-icon" />

              <input
                id="product-search"
                type="text"
                placeholder="Nombre o código del producto..."
                value={searchTerm}
                autoComplete="off"
                onChange={(e) => handleSearch(e.target.value)}
                onFocus={() => setShowResults(true)}
              />

              {searchTerm && (
                <button
                  type="button"
                  className="product-search-clear"
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedProduct(null);
                    setShowResults(true);
                  }}
                  aria-label="Limpiar búsqueda"
                >
                  <X size={17} />
                </button>
              )}

              {showResults && !selectedProduct && (
                <div className="product-search-results">
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map((product) => (
                      <button
                        type="button"
                        key={product.id}
                        className="product-search-item"
                        onClick={() => handleSelectProduct(product)}
                      >
                        <div className="product-search-item-icon">
                          <Package size={19} />
                        </div>

                        <div className="product-search-item-info">
                          <strong>{product.nombre}</strong>
                          <span>
                            Código: {product.codigo || 'Sin código'}
                          </span>
                        </div>

                        <span className="product-search-stock">
                          {product.existencia} uds.
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="product-search-empty">
                      No se encontraron productos.
                    </div>
                  )}
                </div>
              )}
            </div>

            {selectedProduct && (
              <div className="selected-product">
                <div className="selected-product-icon">
                  <CheckCircle2 size={21} />
                </div>

                <div className="selected-product-info">
                  <strong>{selectedProduct.nombre}</strong>
                  <span>
                    Código: {selectedProduct.codigo || 'Sin código'}
                  </span>
                  <span>
                    Existencia actual: {selectedProduct.existencia} unidades
                  </span>
                </div>

                <button
                  type="button"
                  className="selected-product-change"
                  onClick={() => {
                    setSelectedProduct(null);
                    setSearchTerm('');
                    setShowResults(true);
                  }}
                >
                  Cambiar
                </button>
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="movement-quantity">
              Cantidad de unidades
            </label>

            <input
              id="movement-quantity"
              type="number"
              min="1"
              step="1"
              placeholder="Ej. 10"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />

            {!isEntry && selectedProduct && (
              <small className="movement-stock-help">
                Disponible: {selectedProduct.existencia} unidades.
              </small>
            )}
          </div>

          {isEntry && (
            <div className="form-group">
              <label htmlFor="movement-notes">
                Notas (opcional)
              </label>

              <textarea
                id="movement-notes"
                rows="3"
                placeholder="Detalles de la entrada..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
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
              className={`btn-primary ${
                isEntry ? 'entry-button' : 'exit-button'
              }`}
              disabled={loading || !selectedProduct}
            >
              {loading ? (
                <>
                  <LoaderCircle size={17} className="spin" />
                  Registrando...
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
