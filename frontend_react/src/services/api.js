const API_BASE = "http://127.0.0.1:8000";

export async function getSummary() {
  const res = await fetch(`${API_BASE}/summary`);
  return res.json();
}

export async function getItems(category = null, lowStockOnly = null, search = null) {
  const params = new URLSearchParams();
  if (category) params.append("category", category);
  if (lowStockOnly) params.append("low_stock_only", "true");
  if (search) params.append("search", search);
  
  const url = `${API_BASE}/items${params.toString() ? `?${params.toString()}` : ""}`;
  const res = await fetch(url);
  return res.json();
}

export async function getCategories() {
  const res = await fetch(`${API_BASE}/categories`);
  return res.json();
}

export async function getItem(id) {
  const res = await fetch(`${API_BASE}/items/${id}`);
  if (!res.ok) {
    throw new Error("Item not found");
  }
  return res.json();
}

export async function addItem(item) {
  const res = await fetch(`${API_BASE}/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item)
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || "Failed to add item");
  }
  return data;
}

export async function updateItem(id, item) {
  const res = await fetch(`${API_BASE}/items/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item)
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || "Failed to update item");
  }
  return data;
}

export async function updateQuantity(id, quantity) {
  const res = await fetch(`${API_BASE}/items/${id}/quantity`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ quantity })
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || "Failed to update quantity");
  }
  return data;
}

export async function deleteItem(id) {
  const res = await fetch(`${API_BASE}/items/${id}`, {
    method: "DELETE"
  });
  if (!res.ok) {
    throw new Error("Failed to delete item");
  }
  return res.json();
}

export async function getAlerts() {
  const res = await fetch(`${API_BASE}/alerts`);
  return res.json();
}

export async function updateAlertSettings(id, alertEnabled) {
  const res = await fetch(`${API_BASE}/items/${id}/alert`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ alert_enabled: alertEnabled })
  });
  if (!res.ok) {
    throw new Error("Failed to update alert settings");
  }
  return res.json();
}
