import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-dark text-light mt-5">
      <div className="container py-4">
        <div className="row g-3">
          <div className="col-md-6">
            <h2 className="h6">Harbor &amp; Pine</h2>
            <p className="small text-secondary mb-0">
              412 Alder Street, Portland, OR 97204
              <br />
              Support: help@harborandpine.example
            </p>
          </div>
          <div className="col-md-6">
            <ul className="list-inline small mb-0 text-md-end">
              <li className="list-inline-item">
                <Link className="link-light" to="/products">
                  Shop
                </Link>
              </li>
              <li className="list-inline-item">
                <Link className="link-light" to="/cart">
                  Cart
                </Link>
              </li>
              <li className="list-inline-item">
                <Link className="link-light" to="/login">
                  Log in
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <hr className="border-secondary" />
        <p className="small text-secondary mb-0">
          &copy; 2026 Harbor &amp; Pine Home Goods LLC.
        </p>
      </div>
    </footer>
  );
}
