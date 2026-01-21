import { useEffect, useState } from "react";
import Dashboard from "./components/Dashboard";
import ItemForm from "./components/ItemForm";
import InventoryTable from "./components/InventoryTable";
import AlertConfig from "./components/AlertConfig";
import SearchBar from "./components/SearchBar";
import { getItems } from "./services/api";
import "./App.css";

function App() {
  const [items, setItems] = useState([]);
  const [currentView, setCurrentView] = useState("dashboard"); // dashboard, inventory, add, edit, alerts
  const [editingItemId, setEditingItemId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);

  async function loadItems() {
    try {
      const data = await getItems(filterCategory || null, lowStockOnly || null, searchTerm || null);
      setItems(data);
    } catch (err) {
      console.error("Failed to load items:", err);
    }
  }

  useEffect(() => {
    loadItems();
  }, [searchTerm, filterCategory, lowStockOnly]);

  function handleAddClick() {
    setEditingItemId(null);
    setCurrentView("add");
  }

  function handleEditClick(itemId) {
    setEditingItemId(itemId);
    setCurrentView("edit");
  }

  function handleFormSuccess() {
    setCurrentView("inventory");
    setEditingItemId(null);
    loadItems();
  }

  function handleFormCancel() {
    setCurrentView("inventory");
    setEditingItemId(null);
  }

  function handleExport() {
    const csvContent = [
      ["Name", "Category", "Quantity", "Threshold", "Price", "Supplier", "Alert Enabled"].join(","),
      ...items.map(item => [
        item.name,
        item.category || "",
        item.quantity,
        item.threshold,
        item.price || 0,
        item.supplier || "",
        item.alert_enabled ? "Yes" : "No"
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `inventory_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">📦 Inventory Management System</h1>
        <nav className="app-nav">
          <button
            className={`nav-btn ${currentView === "dashboard" ? "active" : ""}`}
            onClick={() => setCurrentView("dashboard")}
          >
            📊 Dashboard
          </button>
          <button
            className={`nav-btn ${currentView === "inventory" ? "active" : ""}`}
            onClick={() => setCurrentView("inventory")}
          >
            📋 Inventory
          </button>
          <button
            className={`nav-btn ${currentView === "alerts" ? "active" : ""}`}
            onClick={() => setCurrentView("alerts")}
          >
            🔔 Alerts
          </button>
        </nav>
      </header>

      <main className="app-main">
        {currentView === "dashboard" && (
          <div className="view-container">
            <Dashboard />
          </div>
        )}

        {currentView === "inventory" && (
          <div className="view-container">
            <div className="inventory-header">
              <h2>📋 Inventory Management</h2>
              <div className="inventory-actions">
                <button className="btn btn-primary" onClick={handleAddClick}>
                  ➕ Add New Item
                </button>
                <button className="btn btn-secondary" onClick={handleExport}>
                  📥 Export CSV
                </button>
              </div>
            </div>

            <div className="inventory-filters">
              <SearchBar onSearch={setSearchTerm} placeholder="Search by name, category, or supplier..." />
              <div className="filter-controls">
                <label className="filter-checkbox">
                  <input
                    type="checkbox"
                    checked={lowStockOnly}
                    onChange={(e) => setLowStockOnly(e.target.checked)}
                  />
                  <span>Show low stock only</span>
                </label>
              </div>
            </div>

            <InventoryTable
              items={items}
              refresh={loadItems}
              onEdit={handleEditClick}
            />
          </div>
        )}

        {(currentView === "add" || currentView === "edit") && (
          <div className="view-container">
            <ItemForm
              itemId={editingItemId}
              onSuccess={handleFormSuccess}
              onCancel={handleFormCancel}
            />
          </div>
        )}

        {currentView === "alerts" && (
          <div className="view-container">
            <AlertConfig />
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>© 2024 Inventory Management System | Built with React & FastAPI</p>
      </footer>
    </div>
  );
}

export default App;
