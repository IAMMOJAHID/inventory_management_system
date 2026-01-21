from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class ItemCreate(BaseModel):
    name: str
    category: str
    quantity: int = 0
    threshold: int = 10
    price: float = 0.0
    supplier: str = ""
    alert_enabled: bool = True

class ItemUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    quantity: Optional[int] = None
    threshold: Optional[int] = None
    price: Optional[float] = None
    supplier: Optional[str] = None
    alert_enabled: Optional[bool] = None

class ItemResponse(BaseModel):
    id: int
    name: str
    category: str
    quantity: int
    threshold: int
    price: float
    supplier: str
    alert_enabled: bool
    last_updated: Optional[datetime] = None

    class Config:
        from_attributes = True

class QuantityUpdate(BaseModel):
    quantity: int

class AlertSettingsUpdate(BaseModel):
    alert_enabled: bool

class InventorySummary(BaseModel):
    total_items: int
    total_quantity: int
    low_stock_items: int
    total_value: float
    categories_count: int
