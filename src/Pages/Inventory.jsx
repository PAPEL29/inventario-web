
import { useCallback, useEffect, useState } from 'react';
import {
  Search,
  Plus,
  ArrowDownToLine,
  ArrowUpFromLine,
  Package,
  Boxes,
  AlertTriangle,
  RefreshCw,
  LoaderCircle
} from 'lucide-react';

import { supabase } from '../services/supabase';
import Header from '../components/Header';
import ProductForm from '../components/ProductForm';
import MovementForm from '../components/MovementForm';

export default function Inventory({ user, onLogout }) {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showProductForm, setShowProductForm] = useState(false);
  const [showMovement, setShowMovement] = useState(false);
  const [movementType, setMovementType] = useState('entrada');

  const loadProducts = useCallback(async () => {
    setError('');

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('activo', true)
      .order('nombre', { ascending: true });

    if (error) {
      console.error(error);
      setError('No se pudieron cargar los productos.');
    } else {
      setProducts(data || []);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const filteredProducts = products.filter((product) => {
    const term = search.toLowerCase();

    return (
      product.nombre.toLowerCase().includes(term) ||
      (product.codigo || '').toLowerCase().includes(term)
    );
  });

  const totalUnits = products.reduce(
    (total, product) => total + Number(product.existencia || 0),
    0
  );

  const lowStock = products.filter(
    (product) => Number(product.existencia) <= Number(product.stock_minimo)
  ).length;

  const openMovement = (type) => {
    setMovementType(type);
    setShowMovement(true);
  };

  return (
    <div className="inventory-page">
      <Header user={user} onLogout={onLogout} />

      <main className="inventory-container">

        <section className="inventory-heading">
          <div>
            <h2>Inventario</h2>
            <p>Controla las existencias de tus productos.</p>
          </div>

          <button
            className="refresh-button"
            onClick={loadProducts}
            disabled={loading}
            title="Actualizar inventario"
          >
            <RefreshCw size={17} />
          </button>
        </section>

        <section className="inventory-stats">

          <div className="stat-card">
            <div className="stat-icon blue">
              <Package size={22} />
            </div>

            <div>
              <span>Productos</span>
              <strong>{products.length}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <Boxes size={22} />
            </div>

            <div>
              <span>Unidades disponibles</span>
              <strong>{totalUnits}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <AlertTriangle size={22} />
            </div>

            <div>
              <span>Stock bajo</span>
              <strong>{lowStock}</strong>
            </div>
          </div>

        </section>

        <section className="movement-actions">

          <button
            className="action-button entry-action"
            onClick={() => openMovement('entrada')}
          >
            <ArrowDownToLine size={21} />
            Registrar entrada
          </button>

          <button
            className="action-button exit-action"
            onClick={() => openMovement('salida')}
          >
            <ArrowUpFromLine size={21} />
            Registrar salida
          </button>

          <button
            className="action-button add-product-action"
            onClick={() => setShowProductForm(true)}
          >
            <Plus size={21} />
            Nuevo producto
          </button>

        </section>

        <section className="products-section">

          <div className="products-heading">
            <div>
              <h3>Productos registrados</h3>
              <p>{products.length} productos en inventario</p>
            </div>
          </div>

          <div className="search-box">
            <Search size={19} />

            <input
              type="text"
              placeholder="Buscar por nombre o código..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {error && (
            <div className="form-error">
              {error}
              <button onClick={loadProducts}>Reintentar</button>
            </div>
          )}

          {loading ? (
            <div className="inventory-loading">
              <LoaderCircle className="spin" size={28} />
              <p>Cargando inventario...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="inventory-empty">
              <Package size={38} />

              <h3>
                {search
                  ? 'No se encontraron productos'
                  : 'Todavía no hay productos'}
              </h3>

              <p>
                {search
                  ? 'Prueba con otro nombre o código.'
                  : 'Agrega tu primer producto para comenzar.'}
              </p>

              {!search && (
                <button
                  className="btn-primary"
                  onClick={() => setShowProductForm(true)}
                >
                  <Plus size={18} />
                  Agregar producto
                </button>
              )}
            </div>
          ) : (
            <div className="products-list">

              {filteredProducts.map((product) => {
                const isLow =
                  Number(product.existencia) <=
                  Number(product.stock_minimo);

                return (
                  <article className="product-row" key={product.id}>

                    <div className="product-info">
                      <div className="product-icon">
                        <Package size={21} />
                      </div>

                      <div>
                        <strong>{product.nombre}</strong>

                        <span>
                          {product.codigo || 'Sin código'}
                        </span>
                      </div>
                    </div>

                    <div className="product-stock">
                      <strong>{product.existencia}</strong>
                      <span>Unidades</span>
                    </div>

                    <div className="product-status">
                      <span className={isLow ? 'stock-low' : 'stock-ok'}>
                        {isLow ? 'Stock bajo' : 'Disponible'}
                      </span>
                    </div>

                  </article>
                );
              })}

            </div>
          )}

        </section>
      </main>

      {showProductForm && (
        <ProductForm
          onClose={() => setShowProductForm(false)}
          onProductAdded={loadProducts}
        />
      )}

      {showMovement && (
        <MovementForm
          products={products}
          type={movementType}
          onClose={() => setShowMovement(false)}
          onMovementSaved={loadProducts}
        />
      )}

    </div>
  );
}
