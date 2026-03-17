import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    if (!email || !password) {
      setError("Enter email and password");
      setIsSubmitting(false);
      return;
    }

    try {
      const result = await login(email.trim(), password);
      if (result.success) {
        const u = JSON.parse(localStorage.getItem("user") || "{}");
        const r = (u.role || "").toLowerCase();
        if (r === "admin") navigate("/admin/clinic");
        else if (r === "doctor") navigate("/doctor/queue");
        else if (r === "receptionist") navigate("/queue");
        else navigate("/appointments");
      } else {
        setError(result.message || "Invalid credentials");
      }
    } catch (err) {
      setError(err?.message || "Login failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">CSM Login</h1>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="form-input"
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
            {isSubmitting ? "..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
