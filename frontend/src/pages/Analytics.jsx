import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const API = "https://shortlink-backend-1bog.onrender.com";

function Analytics() {
  const { token } = useAuth();

  const [analytics, setAnalytics] = useState({
    totalClicks: 0,
    deviceStats: [],
    browserStats: [],
    dailyStats: []
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await fetch(`${API}/api/links/analytics`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error("Failed to load analytics");
        }

        const data = await response.json();
        setAnalytics(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchAnalytics();
  }, [token]);

  if (loading) return <h2>Loading analytics...</h2>;

  return (
    <div className="dashboard">
      <nav className="navbar">
        <h2>ShortLink Analytics</h2>
        <a href="/dashboard">Back to Dashboard</a>
      </nav>

      <div className="dashboard-content">
        <div className="stat-card">
          <h3>Total Clicks</h3>
          <h1>{analytics.totalClicks}</h1>
        </div>

        <div className="analytics-section">
          <h2>Clicks Per Day</h2>

          {analytics.dailyStats.length === 0 ? (
            <p>No click data available yet.</p>
          ) : (
            analytics.dailyStats.map((item) => (
              <div key={item._id} className="analytics-row">
                <span>{item._id}</span>
                <strong>{item.clicks} clicks</strong>
              </div>
            ))
          )}
        </div>

        <div className="analytics-section">
          <h2>Device Statistics</h2>

          {analytics.deviceStats.length === 0 ? (
            <p>No device data available yet.</p>
          ) : (
            analytics.deviceStats.map((item) => (
              <div key={item._id} className="analytics-row">
                <span>{item._id}</span>
                <strong>{item.count}</strong>
              </div>
            ))
          )}
        </div>

        <div className="analytics-section">
          <h2>Browser Statistics</h2>

          {analytics.browserStats.length === 0 ? (
            <p>No browser data available yet.</p>
          ) : (
            analytics.browserStats.map((item) => (
              <div key={item._id} className="analytics-row">
                <span>{item._id}</span>
                <strong>{item.count}</strong>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Analytics;