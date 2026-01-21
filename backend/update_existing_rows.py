"""
Script to update existing rows with default values for new columns.
"""
from sqlalchemy import create_engine, text
from database import DATABASE_URL

def update_existing_rows():
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
    
    with engine.connect() as conn:
        # Update NULL values to defaults
        try:
            # Set alert_enabled to 1 (True) where it's NULL
            conn.execute(text("UPDATE inventory_items SET alert_enabled = 1 WHERE alert_enabled IS NULL"))
            # Set price to 0.0 where it's NULL
            conn.execute(text("UPDATE inventory_items SET price = 0.0 WHERE price IS NULL"))
            conn.commit()
            print("[OK] Updated existing rows with default values")
        except Exception as e:
            print(f"[ERROR] Error updating rows: {e}")

if __name__ == "__main__":
    update_existing_rows()
