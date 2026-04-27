import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart } from "../components/BarChart";
import { ClayButton } from "../components/ClayButton";
import { ClayCard } from "../components/ClayCard";
import { Filters } from "../components/Filters";
import { LineChart } from "../components/LineChart";
import { useAnalytics } from "../context/AnalyticsContext";
import { useAuth } from "../context/AuthContext";

export function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout, setUser } = useAuth();
  const { loading, error, refresh, track } = useAnalytics();

  useEffect(() => {
    track("dashboard_view");
  }, [track]);

  useEffect(() => {
    if (user) refresh();
  }, [user, refresh]);

  useEffect(() => {
    if (error === "Unauthorized") {
      setUser(null);
      navigate("/login");
    }
  }, [error, navigate, setUser]);

  return (
    <div className="page">
      <div className="container">
        <div className="topbar">
          <div>
            <h1 className="title">Interactive Product Analytics</h1>
            <div className="subtitle">
              {user ? `Signed in as ${user.username}` : "Sign in required"}
            </div>
          </div>
          <div className="topbar-actions">
            <ClayButton
              onClick={() => refresh()}
              disabled={loading}
              className="ghost"
              type="button"
            >
              Refresh
            </ClayButton>
            <ClayButton
              onClick={async () => {
                await logout();
                navigate("/login");
              }}
              className="danger"
              type="button"
            >
              Logout
            </ClayButton>
          </div>
        </div>

        {error && error !== "Unauthorized" ? (
          <ClayCard className="error-card">
            <div className="error-banner">{error}</div>
          </ClayCard>
        ) : null}

        <Filters />

        <div className="grid">
          <BarChart />
          <LineChart />
        </div>
      </div>
    </div>
  );
}
