import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { api, renderStars } from '../api/store';
import { useStore } from '../context/StoreContext';

export default function ProductDetailPage() {
  const { id: paramId } = useParams();
  const [searchParams] = useSearchParams();
  const id = paramId || searchParams.get('id') || '1';

  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const { addItemToCart } = useStore();

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    api('/products/' + encodeURIComponent(id))
      .then((p) => setProduct(p))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAdd = async () => {
    try {
      await addItemToCart(product.id, Number(qty));
    } catch (err) {
      window.alert(err.message);
    }
  };

  return (
    <>
      <Navbar />
      <main className="container py-5">
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <Link to="/">Home</Link>
            </li>
            <li className="breadcrumb-item">
              <Link to="/products">Shop</Link>
            </li>
            <li className="breadcrumb-item active">
              {product ? product.title : 'Product'}
            </li>
          </ol>
        </nav>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : notFound || !product ? (
          <div className="alert alert-danger">Product not found.</div>
        ) : (
          <div className="row g-5">
            <div className="col-md-5 text-center">
              <img
                src={product.image}
                alt={product.title}
                className="img-fluid rounded shadow-sm"
                style={{ maxHeight: '400px', objectFit: 'contain' }}
              />
            </div>
            <div className="col-md-7">
              <span className="badge bg-secondary mb-2">
                {product.category}
              </span>
              <h1 className="h3 fw-bold">{product.title}</h1>
              <div className="d-flex align-items-center gap-2 mb-3">
                <span className="text-warning">
                  {renderStars(product.rating.rate)}
                </span>
                <span className="text-muted small">
                  {product.rating.rate} / 5 ({product.rating.count} reviews)
                </span>
              </div>
              <p className="fs-3 fw-bold text-dark">
                ${product.price.toFixed(2)}
              </p>
              <p className="text-muted">{product.description}</p>
              <div className="d-flex align-items-center gap-3 mb-3">
                <label className="fw-semibold" htmlFor="qty">
                  Qty:
                </label>
                <input
                  type="number"
                  id="qty"
                  className="form-control w-auto"
                  value={qty}
                  min={1}
                  max={10}
                  onChange={(e) => setQty(Number(e.target.value))}
                />
              </div>
              <button
                className="btn btn-dark btn-lg w-100 mb-2"
                onClick={handleAdd}
              >
                Add to Cart
              </button>
              <Link to="/cart" className="btn btn-outline-secondary w-100">
                View Cart
              </Link>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
