from fastapi import FastAPI, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from database import SessionLocal, engine
from models import InventoryItem
from schemas import ItemCreate, ItemUpdate, ItemResponse, InventorySummary, QuantityUpdate, AlertSettingsUpdate
from database import Base
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime
from typing import List, Optional

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Inventory Management System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# 📊 Get inventory summary
@app.get("/summary", response_model=InventorySummary)
def get_summary(db: Session = Depends(get_db)):
    total_items = db.query(func.count(InventoryItem.id)).scalar() or 0
    total_quantity = db.query(func.sum(InventoryItem.quantity)).scalar() or 0
    low_stock_items = db.query(func.count(InventoryItem.id)).filter(
        InventoryItem.quantity < InventoryItem.threshold,
        or_(InventoryItem.alert_enabled == True, InventoryItem.alert_enabled.is_(None))
    ).scalar() or 0
    total_value = db.query(func.sum(InventoryItem.quantity * InventoryItem.price)).scalar() or 0.0
    categories_count = db.query(func.count(func.distinct(InventoryItem.category))).scalar() or 0
    
    return InventorySummary(
        total_items=total_items,
        total_quantity=int(total_quantity),
        low_stock_items=low_stock_items,
        total_value=float(total_value) if total_value else 0.0,
        categories_count=categories_count
    )

# 📋 Get all items with filtering and search
@app.get("/items", response_model=List[ItemResponse])
def get_items(
    category: Optional[str] = Query(None),
    low_stock_only: Optional[bool] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(InventoryItem)
    
    if category:
        query = query.filter(InventoryItem.category == category)
    
    if low_stock_only:
        query = query.filter(
            InventoryItem.quantity < InventoryItem.threshold,
            or_(InventoryItem.alert_enabled == True, InventoryItem.alert_enabled.is_(None))
        )
    
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (InventoryItem.name.ilike(search_term)) |
            (InventoryItem.supplier.ilike(search_term)) |
            (InventoryItem.category.ilike(search_term))
        )
    
    items = query.order_by(InventoryItem.name).all()
    return items

# 📋 Get all categories
@app.get("/categories")
def get_categories(db: Session = Depends(get_db)):
    categories = db.query(func.distinct(InventoryItem.category)).filter(
        InventoryItem.category.isnot(None)
    ).all()
    return [cat[0] for cat in categories if cat[0]]

# ➕ Add item
@app.post("/items", response_model=ItemResponse)
def add_item(item: ItemCreate, db: Session = Depends(get_db)):
    # Check if item with same name exists
    existing = db.query(InventoryItem).filter(InventoryItem.name == item.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Item with this name already exists")
    
    db_item = InventoryItem(**item.dict())
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item

# 📖 Get single item
@app.get("/items/{item_id}", response_model=ItemResponse)
def get_item(item_id: int, db: Session = Depends(get_db)):
    item = db.query(InventoryItem).filter(InventoryItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return item

# ✏️ Update item (full update)
@app.put("/items/{item_id}", response_model=ItemResponse)
def update_item(item_id: int, item_update: ItemUpdate, db: Session = Depends(get_db)):
    item = db.query(InventoryItem).filter(InventoryItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    
    update_data = item_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(item, field, value)
    
    item.last_updated = datetime.utcnow()
    db.commit()
    db.refresh(item)
    return item

# ✏️ Update quantity only
@app.patch("/items/{item_id}/quantity")
def update_quantity(item_id: int, quantity_data: QuantityUpdate, db: Session = Depends(get_db)):
    item = db.query(InventoryItem).filter(InventoryItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    item.quantity = quantity_data.quantity
    item.last_updated = datetime.utcnow()
    db.commit()
    db.refresh(item)
    
    alert = None
    if item.alert_enabled and item.quantity < item.threshold:
        alert = f"⚠️ Low stock alert! {item.name} is below threshold ({item.quantity} < {item.threshold})"

    return {"message": "Quantity updated", "alert": alert, "item": item}

# 🔔 Get low stock alerts
@app.get("/alerts")
def get_alerts(db: Session = Depends(get_db)):
    items = db.query(InventoryItem).filter(
        InventoryItem.quantity < InventoryItem.threshold,
        or_(InventoryItem.alert_enabled == True, InventoryItem.alert_enabled.is_(None))
    ).all()
    return [
        {
            "id": item.id,
            "name": item.name,
            "quantity": item.quantity,
            "threshold": item.threshold,
            "category": item.category
        }
        for item in items
    ]

# 🔔 Update alert settings
@app.put("/items/{item_id}/alert")
def update_alert_settings(item_id: int, alert_data: AlertSettingsUpdate, db: Session = Depends(get_db)):
    item = db.query(InventoryItem).filter(InventoryItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    
    item.alert_enabled = alert_data.alert_enabled
    db.commit()
    return {"message": "Alert settings updated", "alert_enabled": alert_data.alert_enabled}

# ❌ Delete item
@app.delete("/items/{item_id}")
def delete_item(item_id: int, db: Session = Depends(get_db)):
    item = db.query(InventoryItem).filter(InventoryItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    db.delete(item)
    db.commit()
    return {"message": "Item deleted"}
