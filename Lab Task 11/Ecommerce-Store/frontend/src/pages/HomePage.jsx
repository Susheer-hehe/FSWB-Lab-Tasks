import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { api, renderStars } from '../api/store';
import { useStore } from '../context/StoreContext';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addItemToCart } = useStore();

  useEffect(() => {
    api('/products')
      .then((data) => setProducts(data.slice(0, 6)))
      .catch(() => setError('Failed to load products.'))
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (id) => {
    try {
      await addItemToCart(id, 1);
    } catch (err) {
      window.alert(err.message);
    }
  };

  return (
    <>
      <Navbar />
      <main>
        <section className="bg-white border-bottom">
          <div className="container py-5">
            <div className="row align-items-center g-4">
              <div className="col-lg-6">
                <p className="text-muted mb-2">
                  Autumn sale: up to 25% off kitchen and linens
                </p>
                <h1 className="display-5 fw-bold">
                  Everyday home goods, made to last past the season
                </h1>
                <p className="lead text-muted">
                  Stoneware, cast iron, linen and candles from small workshops.
                  Free standard shipping on orders over $75.
                </p>
                <div className="d-flex gap-2">
                  <Link className="btn btn-dark btn-lg" to="/products">
                    Shop the sale
                  </Link>
                  <Link className="btn btn-outline-secondary btn-lg" to="/signup">
                    Create an account
                  </Link>
                </div>
              </div>
              <div className="col-lg-6">
                <img
                  src="https://placehold.co/800x500?text=Autumn+Kitchen+Collection"
                  className="img-fluid rounded shadow-sm"
                  alt="Hero"
                />
              </div>
            </div>
            <div className="row row-cols-1 row-cols-md-3 g-3 mt-4 text-center">
              <div className="col">
                <div className="border rounded p-3 h-100">
                  <h2 className="h6 mb-1">Free shipping over $75</h2>
                  <p className="small text-muted mb-0">
                    Delivered in 3 to 5 business days.
                  </p>
                </div>
              </div>
              <div className="col">
                <div className="border rounded p-3 h-100">
                  <h2 className="h6 mb-1">30-day returns</h2>
                  <p className="small text-muted mb-0">
                    Unused items refunded to your original payment method.
                  </p>
                </div>
              </div>
              <div className="col">
                <div className="border rounded p-3 h-100">
                  <h2 className="h6 mb-1">Made by small workshops</h2>
                  <p className="small text-muted mb-0">
                    Every maker is named on the product page.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="container py-5">
          <div className="d-flex justify-content-between align-items-end mb-4">
            <div>
              <h2 className="h3 mb-1">Bestsellers</h2>
              <p className="text-muted mb-0">
                {loading
                  ? 'Loading products...'
                  : `Showing ${products.length} featured products`}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border" role="status" />
            </div>
          ) : error ? (
            <p className="text-danger">{error}</p>
          ) : (
            <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
              {products.map((p) => (
                <div className="col" key={p.id}>
                  <article className="card h-100 shadow-sm">
                    <img
                      src={p.image}
                      className="card-img-top p-3"
                      style={{ height: '200px', objectFit: 'contain' }}
                      alt={p.title}
                    />
                    <div className="card-body">
                      <h3 className="h6 card-title">
                        <Link
                          className="text-decoration-none text-reset"
                          to={`/product/${p.id}`}
                        >
                          {p.title}
                        </Link>
                      </h3>
                      <p className="card-text text-muted small text-truncate">
                        {p.description}
                      </p>
                      <p className="mb-1 text-warning small">
                        {renderStars(p.rating.rate)}{' '}
                        <span className="text-muted">({p.rating.count})</span>
                      </p>
                      <p className="fw-bold fs-5 mb-0">${p.price.toFixed(2)}</p>
                    </div>
                    <div className="card-footer bg-white border-0 pb-3">
                      <button
                        className="btn btn-dark w-100"
                        onClick={() => handleAdd(p.id)}
                      >
                        Add to Cart
                      </button>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          )}

          <div className="text-center mt-4">
            <Link to="/products" className="btn btn-outline-dark">
              View all products
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
