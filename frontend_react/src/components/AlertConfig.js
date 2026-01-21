import { useEffect, useState } from "react";
import { getAlerts, getItems, updateAlertSettings } from "../services/api";

export default function AlertConfig() {
  const [alerts, setAlerts] = useState([]);
  const [allItems, setAllItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("active"); // active, all, disabled

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [alertsData, itemsData] = await Promise.all([
        getAlerts(),
        getItems()
      ]);
      setAlerts(alertsData);
      setAllItems(itemsData);
    } catch (err) {
      console.error("Failed to load alert data:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleAlert(itemId, currentValue) {
    try {
      await updateAlertSettings(itemId, !currentValue);
      loadData();
    } catch (err) {
      alert("Failed to update alert settings: " + err.message);
    }
  }

  function getFilteredItems() {
    if (filter === "active") {
      return allItems.filter(item => item.alert_enabled && item.quantity < item.threshold);
    } else if (filter === "disabled") {
      return allItems.filter(item => !item.alert_enabled);
    }
    return allItems;
  }

  const filteredItems = getFilteredItems();
  const isLowStock = (item) => item.alert_enabled && item.quantity < item.threshold;

  if (loading) {
    return <div className="alert-config-loading">Loading alert configuration...</div>;
  }

  return (
    <div className="alert-config-container">
      <h2 className="alert-config-title">🔔 Alert Configuration</h2>
      
      <div className="alert-stats">
        <div className="alert-stat">
          <span className="alert-stat-value">{alerts.length}</span>
          <span className="alert-stat-label">Active Alerts</span>
        </div>
        <div className="alert-stat">
          <span className="alert-stat-value">
            {allItems.filter(item => item.alert_enabled).length}
          </span>
          <span className="alert-stat-label">Alerts Enabled</span>
        </div>
        <div className="alert-stat">
          <span className="alert-stat-value">
            {allItems.filter(item => !item.alert_enabled).length}
          </span>
          <span className="alert-stat-label">Alerts Disabled</span>
        </div>
      </div>

      <div className="alert-filters">
        <button
          className={`filter-btn ${filter === "active" ? "active" : ""}`}
          onClick={() => setFilter("active")}
        >
          Active Alerts ({alerts.length})
        </button>
        <button
          className={`filter-btn ${filter === "all" ? "active" : ""}`}
          onClick={() => setFilter("all")}
        >
          All Items ({allItems.length})
        </button>
        <button
          className={`filter-btn ${filter === "disabled" ? "active" : ""}`}
          onClick={() => setFilter("disabled")}
        >
          Disabled ({allItems.filter(item => !item.alert_enabled).length})
        </button>
      </div>

      <div className="alert-items-list">
        {filteredItems.length === 0 ? (
          <div className="empty-state">No items match the selected filter</div>
        ) : (
          filteredItems.map(item => (
            <div
              key={item.id}
              className={`alert-item-card ${isLowStock(item) ? "low-stock" : ""}`}
            >
              <div className="alert-item-info">
                <div className="alert-item-header">
                  <h4 className="alert-item-name">{item.name}</h4>
                  <span className={`alert-status ${isLowStock(item) ? "active" : "inactive"}`}>
                    {isLowStock(item) ? "⚠️ Low Stock" : "✓ OK"}
                  </span>
                </div>
                <div className="alert-item-details">
                  <div className="detail-item">
                    <span className="detail-label">Category:</span>
                    <span className="detail-value">{item.category || "N/A"}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Quantity:</span>
                    <span className={`detail-value ${isLowStock(item) ? "low-stock-value" : ""}`}>
                      {item.quantity}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Threshold:</span>
                    <span className="detail-value">{item.threshold}</span>
                  </div>
                  {item.supplier && (
                    <div className="detail-item">
                      <span className="detail-label">Supplier:</span>
                      <span className="detail-value">{item.supplier}</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="alert-item-actions">
                <label className="alert-toggle-switch">
                  <input
                    type="checkbox"
                    checked={item.alert_enabled}
                    onChange={() => handleToggleAlert(item.id, item.alert_enabled)}
                  />
                  <span className="slider"></span>
                </label>
                <span className="toggle-label">
                  {item.alert_enabled ? "Alerts ON" : "Alerts OFF"}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
