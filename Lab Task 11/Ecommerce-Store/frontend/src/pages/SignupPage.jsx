import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/store';

export default function SignupPage() {
  const [firstname, setFirstname] = useState('');
  const [lastname, setLastname] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAlert(null);
    const payload = {
      email,
      username,
      password,
      name: { firstname, lastname },
      phone: phone || '000-000-0000',
    };
    try {
      const data = await api('/users', 'POST', payload);
      setAlert({
        type: 'success',
        text: `Account created! Your user ID is ${data.id}. Redirecting to login...`,
      });
      setTimeout(() => navigate('/login'), 2000);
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
          <div className="col-md-6">
            <div className="card shadow-sm">
              <div className="card-body p-4">
                <h1 className="h4 fw-bold mb-1">Create an account</h1>
                <p className="text-muted small mb-4">
                  Join Harbor &amp; Pine for faster checkout and order tracking.
                </p>
                {alert && (
                  <div className={`alert alert-${alert.type}`}>{alert.text}</div>
                )}
                <form onSubmit={handleSubmit}>
                  <div className="row g-3">
                    <div className="col-6">
                      <label className="form-label">First Name</label>
                      <input
                        className="form-control"
                        required
                        value={firstname}
                        onChange={(e) => setFirstname(e.target.value)}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label">Last Name</label>
                      <input
                        className="form-control"
                        required
                        value={lastname}
                        onChange={(e) => setLastname(e.target.value)}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Email</label>
                      <input
                        className="form-control"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Username</label>
                      <input
                        className="form-control"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Password</label>
                      <input
                        className="form-control"
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label">Phone</label>
                      <input
                        className="form-control"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                  </div>
                  <button
                    className="btn btn-dark w-100 mt-4"
                    type="submit"
                    disabled={loading}
                  >
                    {loading ? 'Creating account...' : 'Create Account'}
                  </button>
                </form>
                <hr />
                <p className="text-center small mb-0">
                  Already have an account? <Link to="/login">Log in</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
