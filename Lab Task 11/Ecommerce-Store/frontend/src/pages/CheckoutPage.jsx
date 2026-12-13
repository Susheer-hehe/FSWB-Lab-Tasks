import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, getCartItems, shippingCost } from '../api/store';
import { useStore } from '../context/StoreContext';

export default function CheckoutPage() {
  const { user, refreshCartCount } = useStore();
  const [lines, setLines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [placing, setPlacing] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const cart = await getCartItems();
        if (!cart.length) {
          setLines([]);
          return;
        }
        const loaded = await Promise.all(
          cart.map(async (item) => {
            const product = await api('/products/' + item.productId);
            return {
              title: product.title,
              quantity: item.quantity,
              total: product.price * item.quantity,
            };
          })
        );
        setLines(loaded);
      } catch (err) {
        setMessage(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const subtotal = lines.reduce((sum, l) => sum + l.total, 0);
  const shipping = lines.length ? shippingCost(subtotal) : 0;
  const total = subtotal + shipping;

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!user || placing || !lines.length) return;
    setPlacing(true);
    setMessage('');
    try {
      const order = await api('/orders/checkout', 'POST', { userId: user.id });
      setPlacedOrderId(order.id);
      await refreshCartCount();
    } catch (err) {
      setMessage(err.message);
      setPlacing(false);
    }
  };

  return (
    <>
      <header className="sticky-top">
        <nav className="navbar navbar-dark bg-dark">
          <div className="container">
            <Link className="navbar-brand fw-bold" to="/">
              Harbor &amp; Pine
            </Link>
            <span className="text-light small">Lab Checkout</span>
          </div>
        </nav>
      </header>

      <main className="container py-5">
        <h1 className="h3 fw-bold mb-4">Checkout</h1>
        <div className="row g-5">
          <div className="col-lg-7">
            <div className="card shadow-sm mb-4">
              <div className="card-body">
                <h2 className="h5 mb-3">Place a test order</h2>
                <p className="text-muted">
                  This lab checkout records a test order. No payment details are
                  needed.
                </p>
                {!user && !loading && lines.length > 0 && (
                  <p role="status">
                    <Link to="/login?next=checkout">Log in</Link> to place the
                    order.
                  </p>
                )}
                {message && (
                  <p className="text-danger" role="status">
                    {message}
                  </p>
                )}
                <form onSubmit={handleCheckout}>
                  <button
                    className="btn btn-dark btn-lg w-100"
                    type="submit"
                    disabled={!user || !lines.length || placing || placedOrderId !== null}
                  >
                    {placedOrderId !== null
                      ? 'Order placed'
                      : placing
                      ? 'Placing order...'
                      : 'Place Order'}
                  </button>
                </form>
              </div>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="card shadow-sm">
              <div className="card-body">
                <h2 className="h5 mb-3">Order Summary</h2>
                {loading ? (
                  <div className="text-center">
                    <div className="spinner-border spinner-border-sm" />
                  </div>
                ) : !lines.length ? (
                  <ul className="list-group list-group-flush">
                    <li className="list-group-item text-muted">
                      Cart is empty.
                    </li>
                  </ul>
                ) : (
                  <ul className="list-group list-group-flush">
                    {lines.map((line, i) => (
                      <li
                        key={i}
                        className="list-group-item d-flex justify-content-between"
                      >
                        <span className="small">
                          {line.title} ×{line.quantity}
                        </span>
                        <span className="small fw-semibold">
                          ${line.total.toFixed(2)}
                        </span>
                      </li>
                    ))}
                    <li className="list-group-item d-flex justify-content-between">
                      <span>Shipping</span>
                      <span>${shipping.toFixed(2)}</span>
                    </li>
                  </ul>
                )}
                <hr />
                <div className="d-flex justify-content-between fw-bold fs-5">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {placedOrderId !== null && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          tabIndex="-1"
        >
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-body text-center py-5">
                <div className="display-1 mb-3">&#10003;</div>
                <h2 className="h4 fw-bold">Order Placed!</h2>
                <p className="text-muted">
                  Your order ID is #{placedOrderId}. Thank you for shopping with
                  Harbor &amp; Pine!
                </p>
                <Link to="/" className="btn btn-dark">
                  Back to Home
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
