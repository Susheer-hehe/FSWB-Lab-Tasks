import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  api,
  getCartItems,
  guestCart,
  saveGuestCart,
  shippingCost,
  signedInUser,
} from '../api/store';
import { useStore } from '../context/StoreContext';

export default function CartPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const { refreshCartCount } = useStore();

  const loadCart = useCallback(async () => {
    setLoading(true);
    try {
      const cart = await getCartItems();
      const loaded = await Promise.all(
        cart.map(async (item) => {
          const product = await api('/products/' + item.productId).catch((err) => {
            if (err.status === 404) return null;
            throw err;
          });
          return { ...item, product };
        })
      );
      setRows(loaded);
    } catch (err) {
      window.alert(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const changeCart = async (productId, quantity) => {
    try {
      const user = signedInUser();
      if (
        quantity !== undefined &&
        (!Number.isSafeInteger(quantity) || quantity < 1)
      ) {
        throw new Error('Enter a positive quantity.');
      }
      if (user) {
        const path = '/cart/' + user.id;
        if (productId === undefined) await api(path, 'DELETE');
        else if (quantity === undefined)
          await api(path + '/item/' + productId, 'DELETE');
        else await api(path + '/item/' + productId, 'PATCH', { quantity });
      } else if (productId === undefined) {
        saveGuestCart([]);
      } else {
        const items = guestCart();
        if (quantity === undefined) {
          saveGuestCart(items.filter((i) => i.productId !== productId));
        } else {
          const item = items.find((i) => i.productId === productId);
          if (item) item.quantity = quantity;
          saveGuestCart(items);
        }
      }
      await refreshCartCount();
      await loadCart();
    } catch (err) {
      window.alert(err.message);
    }
  };

  const subtotal = rows.reduce(
    (sum, r) => (r.product ? sum + r.product.price * r.quantity : sum),
    0
  );
  const shipping = shippingCost(subtotal);
  const total = subtotal + shipping;

  return (
    <>
      <Navbar />
      <main className="container py-5">
        <h1 className="h3 fw-bold mb-4">Your Cart</h1>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border" role="status" />
          </div>
        ) : !rows.length ? (
          <div className="text-center py-5">
            <p className="text-muted fs-5">Your cart is empty.</p>
            <Link to="/products" className="btn btn-dark">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="row g-4">
            <div className="col-lg-8">
              <div className="card shadow-sm">
                <div className="card-body p-0">
                  <table className="table mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Product</th>
                        <th className="text-center">Qty</th>
                        <th className="text-end">Price</th>
                        <th className="text-end">Subtotal</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((item) =>
                        !item.product ? (
                          <tr key={item.productId}>
                            <td colSpan="4" className="text-muted">
                              Product #{item.productId} is no longer available.
                            </td>
                            <td className="text-end">
                              <button
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => changeCart(item.productId)}
                              >
                                &times;
                              </button>
                            </td>
                          </tr>
                        ) : (
                          <tr key={item.product.id}>
                            <td>
                              <div className="d-flex align-items-center gap-3">
                                <img
                                  src={item.product.image}
                                  style={{
                                    width: '52px',
                                    height: '52px',
                                    objectFit: 'contain',
                                  }}
                                  alt={item.product.title}
                                />
                                <Link
                                  to={`/product/${item.product.id}`}
                                  className="text-decoration-none text-dark small"
                                >
                                  {item.product.title}
                                </Link>
                              </div>
                            </td>
                            <td className="text-center">
                              <input
                                type="number"
                                className="form-control form-control-sm text-center mx-auto"
                                style={{ width: '65px' }}
                                value={item.quantity}
                                min={1}
                                max={10}
                                onChange={(e) =>
                                  changeCart(
                                    item.product.id,
                                    Number(e.target.value)
                                  )
                                }
                              />
                            </td>
                            <td className="text-end small">
                              ${item.product.price.toFixed(2)}
                            </td>
                            <td className="text-end small fw-semibold">
                              ${(item.product.price * item.quantity).toFixed(2)}
                            </td>
                            <td className="text-end">
                              <button
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => changeCart(item.product.id)}
                              >
                                &times;
                              </button>
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="mt-3">
                <button
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => changeCart()}
                >
                  Clear Cart
                </button>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="card shadow-sm">
                <div className="card-body">
                  <h2 className="h5 mb-3">Order Summary</h2>
                  <dl className="row mb-1">
                    <dt className="col-7">Subtotal</dt>
                    <dd className="col-5 text-end">${subtotal.toFixed(2)}</dd>
                    <dt className="col-7">Shipping</dt>
                    <dd className="col-5 text-end">
                      {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                    </dd>
                  </dl>
                  <hr />
                  <dl className="row mb-3">
                    <dt className="col-7 fs-5">Total</dt>
                    <dd className="col-5 text-end fs-5 fw-bold">
                      ${total.toFixed(2)}
                    </dd>
                  </dl>
                  <Link to="/checkout" className="btn btn-dark w-100">
                    Proceed to Checkout
                  </Link>
                  <Link
                    to="/products"
                    className="btn btn-link w-100 text-muted"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
