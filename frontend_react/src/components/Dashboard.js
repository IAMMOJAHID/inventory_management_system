import { useEffect, useState } from "react";
import { getSummary, getAlerts } from "../services/api";

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [summaryData, alertsData] = await Promise.all([
        getSummary(),
        getAlerts()
      ]);
      setSummary(summaryData);
      setAlerts(alertsData);
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="dashboard-loading">Loading dashboard...</div>;
  }

  if (!summary) {
    return <div className="dashboard-error">Failed to load dashboard data</div>;
  }

  return (
    <div className="dashboard">
      <h2 className="dashboard-title">📊 Inventory Overview</h2>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div className="stat-content">
            <div className="stat-value">{summary.total_items}</div>
            <div className="stat-label">Total Items</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🔢</div>
          <div className="stat-content">
            <div className="stat-value">{summary.total_quantity.toLocaleString()}</div>
            <div className="stat-label">Total Quantity</div>
          </div>
        </div>

        <div className="stat-card stat-card-warning">
          <div className="stat-icon">⚠️</div>
          <div className="stat-content">
            <div className="stat-value">{summary.low_stock_items}</div>
            <div className="stat-label">Low Stock Items</div>
          </div>
        </div>

        <div className="stat-card stat-card-success">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <div className="stat-value">${summary.total_value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <div className="stat-label">Total Value</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🏷️</div>
          <div className="stat-content">
            <div className="stat-value">{summary.categories_count}</div>
            <div className="stat-label">Categories</div>
          </div>
        </div>
      </div>

      {alerts.length > 0 && (
        <div className="alerts-section">
          <h3 className="alerts-title">🚨 Low Stock Alerts</h3>
          <div className="alerts-list">
            {alerts.map(alert => (
              <div key={alert.id} className="alert-item">
                <span className="alert-name">{alert.name}</span>
                <span className="alert-details">
                  {alert.quantity} / {alert.threshold} ({alert.category})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
