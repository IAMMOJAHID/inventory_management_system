import { useState, useEffect } from "react";
import { addItem, updateItem, getItem, getCategories } from "../services/api";

export default function ItemForm({ itemId, onSuccess, onCancel }) {
  const [form, setForm] = useState({
    name: "",
    category: "",
    quantity: "",
    threshold: "",
    price: "",
    supplier: "",
    alert_enabled: true
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadCategories();
    if (itemId) {
      loadItem();
    }
  }, [itemId]);

  async function loadCategories() {
    try {
      const cats = await getCategories();
      setCategories(cats);
    } catch (err) {
      console.error("Failed to load categories:", err);
    }
  }

  async function loadItem() {
    try {
      setLoading(true);
      const item = await getItem(itemId);
      setForm({
        name: item.name || "",
        category: item.category || "",
        quantity: item.quantity || "",
        threshold: item.threshold || "",
        price: item.price || "",
        supplier: item.supplier || "",
        alert_enabled: item.alert_enabled !== undefined ? item.alert_enabled : true
      });
    } catch (err) {
      setError("Failed to load item");
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const itemData = {
        ...form,
        quantity: parseInt(form.quantity) || 0,
        threshold: parseInt(form.threshold) || 10,
        price: parseFloat(form.price) || 0.0
      };

      if (itemId) {
        await updateItem(itemId, itemData);
      } else {
        await addItem(itemData);
      }
      
      onSuccess();
    } catch (err) {
      setError(err.message || "Failed to save item");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="item-form-container">
      <h3 className="form-title">{itemId ? "✏️ Edit Item" : "➕ Add New Item"}</h3>
      
      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit} className="item-form">
        <div className="form-group">
          <label htmlFor="name">Item Name *</label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="Enter item name"
            value={form.name}
            onChange={handleChange}
            required
            disabled={loading}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="category">Category</label>
            <input
              id="category"
              name="category"
              type="text"
              placeholder="e.g., Electronics, Tools"
              value={form.category}
              onChange={handleChange}
              list="categories-list"
              disabled={loading}
            />
            <datalist id="categories-list">
              {categories.map(cat => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          </div>

          <div className="form-group">
            <label htmlFor="supplier">Supplier</label>
            <input
              id="supplier"
              name="supplier"
              type="text"
              placeholder="Supplier name"
              value={form.supplier}
              onChange={handleChange}
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="quantity">Quantity *</label>
            <input
              id="quantity"
              name="quantity"
              type="number"
              min="0"
              placeholder="0"
              value={form.quantity}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="threshold">Reorder Threshold *</label>
            <input
              id="threshold"
              name="threshold"
              type="number"
              min="0"
              placeholder="10"
              value={form.threshold}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="price">Unit Price ($)</label>
            <input
              id="price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={form.price}
              onChange={handleChange}
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-group checkbox-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="alert_enabled"
              checked={form.alert_enabled}
              onChange={handleChange}
              disabled={loading}
            />
            <span>Enable low stock alerts</span>
          </label>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Saving..." : itemId ? "Update Item" : "Add Item"}
          </button>
          {onCancel && (
            <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
