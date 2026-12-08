
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Package, ArrowRight, Mail, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await login(email, password);
      navigate(data.customer.role === "agent" || data.customer.role === "admin"
        ? "/agent"
        : "/parcels");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-decoration">
        <div className="login-brand">
          <Package size={30} />
          <span>SwiftParcel</span>
        </div>
        <div className="login-message">
          <span className="eyebrow">SMART COURIER MANAGEMENT</span>
          <h1>Delivering more than just packages.</h1>
          <p>Track shipments, manage deliveries and stay connected with every parcel.</p>
          <div className="login-stat">
            <Package size={22} />
            <div>
              <strong>Every delivery, simplified.</strong>
              <span>One platform for your entire shipping journey.</span>
            </div>
          </div>
        </div>
      </div>

      <div className="login-form-side">
        <form className="login-form" onSubmit={handleSubmit}>
          <div className="mobile-brand">
            <Package size={27} /> SwiftParcel
          </div>

          <span className="eyebrow">WELCOME BACK</span>
          <h2>Sign in to your account</h2>
          <p className="muted">Enter your details to continue.</p>

          <label>Email address</label>
          <div className="input-wrapper">
            <Mail size={18} />
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <label>Password</label>
          <div className="input-wrapper">
            <Lock size={18} />
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button className="primary-button login-button" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
            {!loading && <ArrowRight size={18} />}
          </button>

          <p className="login-footer">
            Secure courier management powered by SwiftParcel.
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
