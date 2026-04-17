"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

export default function LoginPage(): React.ReactElement {
  const [email, setEmail] = useState("customer@example.com");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await signIn("credentials", {
      email,
      redirect: false,
    });
    setLoading(false);
    if (!res || res.error) {
      setError("Unknown email. Try customer@example.com or admin@example.com.");
      return;
    }
    window.location.href = "/";
  };

  return (
    <main className="container">
      <div className="card">
        <div className="logo">🔑</div>
        <h1 className="title">Sign in</h1>
        <p className="subtitle">
          Use <code>customer@example.com</code> or <code>admin@example.com</code>. Any password works.
        </p>

        <form onSubmit={onSubmit} className="form">
          <label htmlFor="email" className="label">
            Email address
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="input"
            placeholder="you@example.com"
          />

          {error && <div className="error">{error}</div>}

          <button type="submit" disabled={loading} className="button">
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="footer">
          By signing in, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>

      {/* Internal CSS */}
      <style jsx>{`
  .container {
    display: flex;
    min-height: 100vh;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #f0f4ff, #ffffff, #e6f0ff);
    font-family: system-ui, -apple-system, sans-serif;
  }
  .card {
    background: #fff;
    border-radius: 16px;
    padding: 2rem;
    max-width: 400px;
    width: 100%;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
    text-align: center;
  }
  .logo {
    font-size: 2rem;
    background: #2563eb;
    color: #fff;
    width: 60px;
    height: 60px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 1rem;
  }
  .title {
    font-size: 1.75rem;
    font-weight: bold;
    color: #111827;
  }
  .subtitle {
    font-size: 0.9rem;
    color: #6b7280;
    margin-top: 0.5rem;
  }
  .form {
    margin-top: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  .label {
    text-align: left;
    font-size: 0.85rem;
    font-weight: 500;
    color: #374151;
  }
  .input {
    padding: 0.6rem;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    font-size: 0.95rem;
    transition: border-color 0.2s;
  }
  .input:focus {
    outline: none;
    border-color: #2563eb;
    box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.2);
  }
  .error {
    background: #fee2e2;
    color: #b91c1c;
    padding: 0.75rem;
    border-radius: 8px;
    font-size: 0.85rem;
    border: 1px solid #fca5a5;
  }
  .button {
    background: #2563eb;
    color: #fff;
    padding: 0.75rem;
    border: none;
    border-radius: 8px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s;
  }
  .button:hover:not(:disabled) {
    background: #1e40af;
  }
  .button:disabled {
    background: #93c5fd;
    cursor: not-allowed;
  }
  .footer {
    margin-top: 1.5rem;
    font-size: 0.75rem;
    color: #9ca3af;
  }
`}</style>
    </main>
  );
}
