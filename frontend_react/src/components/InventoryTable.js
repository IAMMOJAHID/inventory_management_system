import { useState, useEffect } from "react";
import { deleteItem, updateQuantity, updateAlertSettings, getCategories } from "../services/api";

export default function InventoryTable({ items, refresh, onEdit }) {
  const [editingQuantity, setEditingQuantity] = useState({});
  const [quantityValue, setQuantityValue] = useState({});
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [filterCategory, setFilterCategory] = useState("");
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    loadCategories();
  }, []);

  async function loadCategories() {
    try {
      const cats = await getCategories();
      setCategories(cats);
    } catch (err) {
      console.error("Failed to load categories:", err);
    }
  }

  async function handleDelete(id, name) {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        await deleteItem(id);
        refresh();
      } catch (err) {
        alert("Failed to delete item: " + err.message);
      }
    }
  }

  async function handleQuantityUpdate(id, newQuantity) {
    try {
      const result = await updateQuantity(id, parseInt(newQuantity));
      if (result.alert) {
        alert(result.alert);
      }
      setEditingQuantity({ ...editingQuantity, [id]: false });
      refresh();
    } catch (err) {
      alert("Failed to update quantity: " + err.message);
    }
  }

  async function handleAlertToggle(id, currentValue) {
    try {
      await updateAlertSettings(id, !currentValue);
      refresh();
    } catch (err) {
      alert("Failed to update alert settings: " + err.message);
    }
  }

  function startEditQuantity(id, currentQuantity) {
    setEditingQuantity({ ...editingQuantity, [id]: true });
    setQuantityValue({ ...quantityValue, [id]: currentQuantity });
  }

  function cancelEditQuantity(id) {
    setEditingQuantity({ ...editingQuantity, [id]: false });
  }

  function handleSort(key) {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  }

  function getSortedItems() {
    if (!sortConfig.key) return items;

    return [...items].sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

      if (typeof aVal === "string") {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }

      if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
  }

  function getFilteredItems() {
    let filtered = getSortedItems();
    if (filterCategory) {
      filtered = filtered.filter(item => item.category === filterCategory);
    }
    return filtered;
  }

  const filteredItems = getFilteredItems();
  const isLowStock = (item) => item.alert_enabled && item.quantity < item.threshold;

  return (
    <div className="inventory-table-container">
      <div className="table-header">
        <h3>📋 Inventory Items</h3>
        <div className="table-filters">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="filter-select"
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="empty-state">No items found</div>
      ) : (
        <div className="table-wrapper">
          <table className="inventory-table">
            <thead>
              <tr>
                <th onClick={() => handleSort("name")} className="sortable">
                  Name {sortConfig.key === "name" && (sortConfig.direction === "asc" ? "↑" : "↓")}
                </th>
                <th onClick={() => handleSort("category")} className="sortable">
                  Category {sortConfig.key === "category" && (sortConfig.direction === "asc" ? "↑" : "↓")}
                </th>
                <th onClick={() => handleSort("quantity")} className="sortable">
                  Quantity {sortConfig.key === "quantity" && (sortConfig.direction === "asc" ? "↑" : "↓")}
                </th>
                <th onClick={() => handleSort("threshold")} className="sortable">
                  Threshold {sortConfig.key === "threshold" && (sortConfig.direction === "asc" ? "↑" : "↓")}
                </th>
                <th onClick={() => handleSort("price")} className="sortable">
                  Price {sortConfig.key === "price" && (sortConfig.direction === "asc" ? "↑" : "↓")}
                </th>
                <th>Supplier</th>
                <th>Alerts</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map(item => (
                <tr key={item.id} className={isLowStock(item) ? "low-stock-row" : ""}>
                  <td className="item-name">{item.name}</td>
                  <td>{item.category || "-"}</td>
                  <td>
                    {editingQuantity[item.id] ? (
                      <div className="quantity-edit">
                        <input
                          type="number"
                          min="0"
                          value={quantityValue[item.id] || item.quantity}
                          onChange={(e) => setQuantityValue({ ...quantityValue, [item.id]: e.target.value })}
                          className="quantity-input"
                          autoFocus
                        />
                        <button
                          onClick={() => handleQuantityUpdate(item.id, quantityValue[item.id] || item.quantity)}
                          className="btn-icon btn-save"
                          title="Save"
                        >
                          ✓
                        </button>
                        <button
                          onClick={() => cancelEditQuantity(item.id)}
                          className="btn-icon btn-cancel"
                          title="Cancel"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <div className="quantity-display">
                        <span className={isLowStock(item) ? "low-stock" : ""}>
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => startEditQuantity(item.id, item.quantity)}
                          className="btn-icon btn-edit"
                          title="Edit quantity"
                        >
                          ✏️
                        </button>
                      </div>
                    )}
                  </td>
                  <td>{item.threshold}</td>
                  <td>${item.price ? item.price.toFixed(2) : "0.00"}</td>
                  <td>{item.supplier || "-"}</td>
                  <td>
                    <button
                      onClick={() => handleAlertToggle(item.id, item.alert_enabled)}
                      className={`alert-toggle ${item.alert_enabled ? "enabled" : "disabled"}`}
                      title={item.alert_enabled ? "Disable alerts" : "Enable alerts"}
                    >
                      {item.alert_enabled ? "🔔" : "🔕"}
                    </button>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => onEdit(item.id)}
                        className="btn-icon btn-edit-item"
                        title="Edit item"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDelete(item.id, item.name)}
                        className="btn-icon btn-delete"
                        title="Delete item"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
