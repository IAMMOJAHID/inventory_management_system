"""
Migration script to add new columns to the inventory_items table.
Run this once to update your existing database schema.
"""
from sqlalchemy import create_engine, text, inspect
from database import DATABASE_URL

def migrate_database():
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
    
    with engine.connect() as conn:
        # Check if table exists
        inspector = inspect(engine)
        if "inventory_items" not in inspector.get_table_names():
            print("Table 'inventory_items' does not exist. Please run the main app first to create it.")
            return
        
        # Get existing columns
        existing_columns = [col['name'] for col in inspector.get_columns("inventory_items")]
        print(f"Existing columns: {existing_columns}")
        
        # Add missing columns
        columns_to_add = {
            'price': 'ALTER TABLE inventory_items ADD COLUMN price REAL DEFAULT 0.0',
            'alert_enabled': 'ALTER TABLE inventory_items ADD COLUMN alert_enabled INTEGER DEFAULT 1',
            'last_updated': 'ALTER TABLE inventory_items ADD COLUMN last_updated DATETIME'
        }
        
        for col_name, sql in columns_to_add.items():
            if col_name not in existing_columns:
                try:
                    conn.execute(text(sql))
                    conn.commit()
                    print(f"[OK] Added column '{col_name}'")
                except Exception as e:
                    print(f"[ERROR] Error adding column '{col_name}': {e}")
            else:
                print(f"[SKIP] Column '{col_name}' already exists")
        
        print("\nMigration completed!")

if __name__ == "__main__":
    migrate_database()
