import Link from "next/link";

export default function Home(): React.ReactElement {
  return (
    <main className="landing-container">
      <style>{`
        .landing-container {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          font-family: system-ui, -apple-system, sans-serif;
          background-color: #f9fafb;
          padding: 2rem;
        }
        .hero-card {
          background: white;
          padding: 2.5rem;
          border-radius: 1.5rem;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
          max-width: 450px;
          width: 100%;
          border: 1px solid #e5e7eb;
        }
        .title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #111827;
          margin-bottom: 0.5rem;
        }
        .description {
          color: #6b7280;
          font-size: 0.95rem;
          line-height: 1.5;
          margin-bottom: 2rem;
        }
        .nav-list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .nav-link {
          display: flex;
          align-items: center;
          padding: 1rem;
          background: #f3f4f6;
          color: #374151;
          text-decoration: none;
          border-radius: 0.75rem;
          font-weight: 500;
          transition: all 0.2s;
        }
        .nav-link:hover {
          background: #e5e7eb;
          transform: translateX(4px);
        }
        .nav-link.primary {
          background: #2563eb;
          color: white;
        }
        .nav-link.primary:hover {
          background: #1d4ed8;
        }
        .icon { margin-right: 12px; font-size: 1.2rem; }
      `}</style>

      <div className="hero-card">
        <h1 className="title">Support Center</h1>
        <p className="description">
          Manage your service requests or access the administrative triage dashboard.
        </p>
        
        <nav>
          <ul className="nav-list">
            <li>
              <Link href="/login" className="nav-link">
                <span className="icon">🔑</span> Log in to your account
              </Link>
            </li>
            <li>
              <Link href="/portal" className="nav-link primary">
                <span className="icon">🏛️</span> Customer Portal
              </Link>
            </li>
            <li>
              <Link href="/admin" className="nav-link">
                <span className="icon">🛡️</span> Admin Dashboard
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </main>
  );
}