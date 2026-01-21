"""
Script to recreate the inventory_items table with all columns.
This will DELETE all existing data!
"""
from database import Base, engine, DATABASE_URL
from models import InventoryItem
from sqlalchemy import create_engine

# Drop and recreate the table
print("Dropping existing table...")
Base.metadata.drop_all(bind=engine)
print("Creating new table with all columns...")
Base.metadata.create_all(bind=engine)
print("Table recreated successfully!")

# Verify columns
from sqlalchemy import inspect
inspector = inspect(engine)
cols = inspector.get_columns('inventory_items')
print("\nColumns in database:")
for col in cols:
    print(f"  - {col['name']}: {col['type']}")

# Verify model columns
mapper = inspect(InventoryItem)
print("\nColumns in model:")
for col in mapper.columns:
    print(f"  - {col.key}: {col.type}")
