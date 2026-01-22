# 📦 Advanced Inventory Management System

A modern, full-stack inventory management application with a beautiful UI, comprehensive CRUD operations, alert management, and advanced features.

## ✨ Features

### Core Features
- **📊 Dashboard**: Real-time inventory summary with key metrics
- **📋 Inventory Management**: Full CRUD operations (Create, Read, Update, Delete)
- **🔔 Alert System**: Configurable low-stock alerts with threshold management
- **🔍 Search & Filter**: Search by name, category, or supplier; filter by category and low stock
- **📈 Sorting**: Sort inventory by any column (name, category, quantity, price, etc.)
- **📥 Export**: Export inventory data to CSV format

### Additional Features
- **Modern UI**: Beautiful, responsive design with smooth animations
- **Real-time Updates**: Instant updates across all views
- **Category Management**: Automatic category suggestions
- **Price Tracking**: Track unit prices and calculate total inventory value
- **Supplier Information**: Store and display supplier details
- **Alert Toggle**: Enable/disable alerts per item
- **Low Stock Highlighting**: Visual indicators for items below threshold
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

## 📸 Screenshots

### Dashboard Analytics
![Dashboard Analytics](images/1.png)

### Inventory Management
![Inventory Management](images/2.png)

### Add Item UI
![Add Item UI](images/3.png)

### Alerts Dashboard
![Alerts Dashboard](images/4.png)

## 🚀 Getting Started

### Prerequisites
- Python 3.8+
- Node.js 14+ and npm

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Run the FastAPI server:
```bash
uvicorn main:app --reload
```

The backend API will be available at `http://127.0.0.1:8000`
API documentation available at `http://127.0.0.1:8000/docs`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend_react
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will be available at `http://localhost:3000`

## 📡 API Endpoints

### Summary & Statistics
- `GET /summary` - Get inventory summary statistics
- `GET /categories` - Get all categories

### Inventory Items
- `GET /items` - Get all items (supports query params: `category`, `low_stock_only`, `search`)
- `GET /items/{item_id}` - Get a specific item
- `POST /items` - Create a new item
- `PUT /items/{item_id}` - Update an item
- `PATCH /items/{item_id}/quantity` - Update item quantity
- `DELETE /items/{item_id}` - Delete an item

### Alerts
- `GET /alerts` - Get all low stock alerts
- `PUT /items/{item_id}/alert` - Update alert settings for an item

## 🎨 UI Components

### Dashboard
- Overview cards showing total items, quantity, low stock items, total value, and categories
- Active low stock alerts display

### Inventory Management
- Searchable and filterable table view
- Inline quantity editing
- Quick actions (edit, delete)
- Export to CSV functionality

### Alert Configuration
- View all items with alert status
- Toggle alerts on/off per item
- Filter by active alerts, all items, or disabled alerts
- Visual indicators for low stock items

## 🗄️ Database Schema

The application uses SQLite database with the following schema:

```python
InventoryItem:
  - id: Integer (Primary Key)
  - name: String (Unique, Indexed)
  - category: String (Indexed)
  - quantity: Integer
  - threshold: Integer (Reorder level)
  - price: Float
  - supplier: String
  - alert_enabled: Boolean
  - last_updated: DateTime
```

## 🛠️ Technology Stack

### Backend
- **FastAPI**: Modern Python web framework
- **SQLAlchemy**: ORM for database operations
- **Pydantic**: Data validation
- **SQLite**: Database

### Frontend
- **React**: UI library
- **Modern CSS**: Custom styling with CSS variables
- **Fetch API**: HTTP client

## 📝 Usage Tips

1. **Adding Items**: Use the "Add New Item" button in the Inventory view
2. **Editing Items**: Click the edit icon (✏️) next to any item
3. **Updating Quantity**: Click the edit icon next to the quantity in the table
4. **Managing Alerts**: Navigate to the Alerts tab to configure alert settings
5. **Searching**: Use the search bar to find items by name, category, or supplier
6. **Filtering**: Use the category dropdown or "Low stock only" checkbox
7. **Sorting**: Click column headers to sort the inventory table
8. **Exporting**: Click "Export CSV" to download inventory data

## 🎯 Future Enhancements

Potential features for future versions:
- User authentication and authorization
- Multi-warehouse support
- Purchase order management
- Sales tracking
- Reporting and analytics
- Email/SMS notifications for alerts
- Barcode scanning
- Inventory history and audit logs
- REST API authentication
- Docker containerization

## 📄 License

This project is open source and available for use.

## 🤝 Contributing

Feel free to submit issues and enhancement requests!
