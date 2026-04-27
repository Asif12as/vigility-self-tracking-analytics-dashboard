import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ClayButton } from "../components/ClayButton";
import { ClayCard } from "../components/ClayCard";
import { ClayInput, ClaySelect } from "../components/ClayInput";
import { useAuth } from "../context/AuthContext";

export function RegisterPage() {
  const navigate = useNavigate();
  const { register, authLoading } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Male");
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await register({ username, password, age: Number(age), gender });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Registration failed");
    }
  };

  return (
    <div className="page">
      <div className="auth-shell">
        <ClayCard className="auth-card">
          <div className="auth-title">
            <h1>Register</h1>
            <div className="auth-subtitle">Clay UI. Real analytics.</div>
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
              autoComplete="new-password"
              disabled={authLoading}
              onChange={(e) => setPassword(e.target.value)}
            />
            <ClayInput
              label="Age"
              type="number"
              min={1}
              max={120}
              value={age}
              disabled={authLoading}
              onChange={(e) => setAge(e.target.value)}
            />
            <ClaySelect
              label="Gender"
              value={gender}
              disabled={authLoading}
              onChange={(e) => setGender(e.target.value)}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </ClaySelect>
            {error ? <div className="error-banner">{error}</div> : null}
            <ClayButton className="primary" type="submit" disabled={authLoading}>
              Create account
            </ClayButton>
          </form>

          <div className="auth-footer">
            <span>Already have an account?</span> <Link to="/login">Login</Link>
          </div>
        </ClayCard>
      </div>
    </div>
  );
}

