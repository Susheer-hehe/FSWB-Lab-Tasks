import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api, mergeGuestCart } from '../api/store';
import { useStore } from '../context/StoreContext';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);
  const { login, refreshCartCount } = useStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAlert(null);
    try {
      const user = await api('/users/login', 'POST', { username, password });
      await mergeGuestCart(user.id);
      login(user);
      await refreshCartCount();
      setAlert({ type: 'success', text: 'Login successful! Redirecting...' });
      const next = searchParams.get('next');
      navigate(next === 'checkout' ? '/checkout' : '/products');
    } catch (err) {
      setAlert({ type: 'danger', text: err.message });
      setLoading(false);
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
          </div>
        </nav>
      </header>
      <main className="container py-5">
        <div className="row justify-content-center">
          <div className="col-md-5">
            <div className="card shadow-sm">
              <div className="card-body p-4">
                <h1 className="h4 fw-bold mb-1">Log in</h1>
                <p className="text-muted small mb-4">
                  Welcome back to Harbor &amp; Pine.
                </p>
                {alert && (
                  <div className={`alert alert-${alert.type}`}>{alert.text}</div>
                )}
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="username">
                      Username
                    </label>
                    <input
                      className="form-control"
                      id="username"
                      required
                      placeholder="e.g. johnd"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                    <div className="form-text">
                      Try: <code>johnd</code>
                    </div>
                  </div>
                  <div className="mb-4">
                    <label className="form-label" htmlFor="password">
                      Password
                    </label>
                    <input
                      className="form-control"
                      type="password"
                      id="password"
                      required
                      placeholder="e.g. m38rmF$"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <div className="form-text">
                      Try: <code>m38rmF$</code>
                    </div>
                  </div>
                  <button
                    className="btn btn-dark w-100"
                    type="submit"
                    disabled={loading}
                  >
                    {loading ? 'Logging in...' : 'Log in'}
                  </button>
                </form>
                <hr />
                <p className="text-center small mb-0">
                  Don&apos;t have an account? <Link to="/signup">Sign up</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
