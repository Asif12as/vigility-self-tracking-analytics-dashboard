import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ClayButton } from "../components/ClayButton";
import { ClayCard } from "../components/ClayCard";
import { ClayInput } from "../components/ClayInput";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const navigate = useNavigate();
  const { login, authLoading } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await login({ username, password });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Login failed");
    }
  };

  return (
    <div className="page">
      <div className="auth-shell">
        <ClayCard className="auth-card">
          <div className="auth-title">
            <h1>Login</h1>
            <div className="auth-subtitle">Your dashboard tracks itself.</div>
          </div>

          <form className="auth-form" onSubmit={onSubmit}>
            <ClayInput
              label="Username"
              value={username}
              autoComplete="username"
              disabled={authLoading}
              onChange={(e) => setUsername(e.target.value)}
            />
            <ClayInput
              label="Password"
              type="password"
              value={password}
              autoComplete="current-password"
              disabled={authLoading}
              onChange={(e) => setPassword(e.target.value)}
            />
            {error ? <div className="error-banner">{error}</div> : null}
            <ClayButton className="primary" type="submit" disabled={authLoading}>
              Sign in
            </ClayButton>
          </form>

          <div className="auth-footer">
            <span>New here?</span> <Link to="/register">Create an account</Link>
          </div>
        </ClayCard>
      </div>
    </div>
  );
}

