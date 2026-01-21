"""
Fix the database by ensuring the table matches the model definition.
"""
import os
from sqlalchemy import create_engine, inspect, text
from database import Base, engine, DATABASE_URL
from models import InventoryItem

# First, let's check what columns the model actually has
print("Model definition columns:")
for col_name in InventoryItem.__table__.columns.keys():
    print(f"  - {col_name}")

# Drop the table completely
print("\nDropping table...")
Base.metadata.drop_all(bind=engine)

# Clear any cached metadata
Base.metadata.clear()

# Recreate from model definition
print("Creating table from model definition...")
Base.metadata.create_all(bind=engine)

# Verify
inspector = inspect(engine)
tables = inspector.get_table_names()
print(f"\nTables in database: {tables}")
if 'inventory_items' in tables:
    cols = inspector.get_columns('inventory_items')
    print("\nDatabase columns after recreation:")
    for col in cols:
        print(f"  - {col['name']}: {col['type']}")
else:
    print("ERROR: Table was not created!")
    # Try to create it again
    Base.metadata.create_all(bind=engine)
    tables = inspector.get_table_names()
    if 'inventory_items' in tables:
        print("Table created on second attempt!")
        cols = inspector.get_columns('inventory_items')
        for col in cols:
            print(f"  - {col['name']}: {col['type']}")

# Verify model columns again
print("\nModel columns after recreation:")
for col_name in InventoryItem.__table__.columns.keys():
    print(f"  - {col_name}")
