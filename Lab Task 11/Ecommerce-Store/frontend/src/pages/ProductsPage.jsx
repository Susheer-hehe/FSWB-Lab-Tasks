import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { api, renderStars } from '../api/store';
import { useStore } from '../context/StoreContext';

export default function ProductsPage() {
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addItemToCart } = useStore();

  useEffect(() => {
    Promise.all([api('/products/categories'), api('/products')])
      .then(([cats, prods]) => {
        setCategories(cats);
        setAllProducts(prods);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredProducts = useMemo(() => {
    let list =
      activeCategory === 'all'
        ? [...allProducts]
        : allProducts.filter((p) => p.category === activeCategory);

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'asc') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'desc') list.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating')
      list.sort((a, b) => b.rating.rate - a.rating.rate);

    return list;
  }, [allProducts, activeCategory, searchQuery, sortBy]);

  const handleAdd = async (id) => {
    try {
      await addItemToCart(id, 1);
    } catch (err) {
      window.alert(err.message);
    }
  };

  return (
    <>
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <main className="container py-5">
        <div className="row g-4">
          <div className="col-lg-3">
            <div className="card shadow-sm">
              <div className="card-body">
                <h2 className="h6 mb-3">Categories</h2>
                {loading ? (
                  <div
                    className="spinner-border spinner-border-sm"
                    role="status"
                  />
                ) : (
                  <div>
                    <div className="form-check mb-1">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="cat"
                        id="cat-all"
                        checked={activeCategory === 'all'}
                        onChange={() => setActiveCategory('all')}
                      />
                      <label className="form-check-label" htmlFor="cat-all">
                        All
                      </label>
                    </div>
                    {categories.map((cat, idx) => (
                      <div className="form-check mb-1" key={cat}>
                        <input
                          className="form-check-input"
                          type="radio"
                          name="cat"
                          id={`cat-${idx}`}
                          checked={activeCategory === cat}
                          onChange={() => setActiveCategory(cat)}
                        />
                        <label
                          className="form-check-label text-capitalize"
                          htmlFor={`cat-${idx}`}
                        >
                          {cat}
                        </label>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="card shadow-sm mt-3">
              <div className="card-body">
                <h2 className="h6 mb-3">Sort by Price</h2>
                <select
                  className="form-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="default">Featured</option>
                  <option value="asc">Price: Low to High</option>
                  <option value="desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>
          </div>

          <div className="col-lg-9">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h1 className="h4 mb-0">All Products</h1>
              <span className="text-muted small">
                {loading ? 'Loading...' : `${filteredProducts.length} products`}
              </span>
            </div>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border" role="status" />
              </div>
            ) : error ? (
              <div className="alert alert-danger">{error}</div>
            ) : !filteredProducts.length ? (
              <p className="text-muted">No products found.</p>
            ) : (
              <div className="row row-cols-1 row-cols-sm-2 row-cols-xl-3 g-4">
                {filteredProducts.map((p) => (
                  <div className="col" key={p.id}>
                    <article className="card h-100 shadow-sm">
                      <img
                        src={p.image}
                        className="card-img-top p-3"
                        style={{ height: '180px', objectFit: 'contain' }}
                        alt={p.title}
                      />
                      <div className="card-body">
                        <span className="badge bg-secondary mb-1">
                          {p.category}
                        </span>
                        <h3 className="h6 card-title">
                          <Link
                            className="text-decoration-none text-reset"
                            to={`/product/${p.id}`}
                          >
                            {p.title}
                          </Link>
                        </h3>
                        <p className="mb-1 text-warning small">
                          {renderStars(p.rating.rate)}{' '}
                          <span className="text-muted">({p.rating.count})</span>
                        </p>
                        <p className="fw-bold fs-5 mb-0">
                          ${p.price.toFixed(2)}
                        </p>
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
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
