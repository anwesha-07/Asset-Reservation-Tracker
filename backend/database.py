
import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATABASE_PATH = BASE_DIR / "app.db"


def get_db_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def init_db():
    connection = get_db_connection()

    try:
        schema_path = Path(__file__).parent / "schema.sql"

        with open(schema_path, "r", encoding="utf-8") as file:
            schema = file.read()

        connection.executescript(schema)

        # Sample records for the asset inventory.
        sample_assets = [
            ("Laptop 01", "Rahul", "2026-12-15"),
            ("Laptop 02", None, None),
            ("Projector 01", "Priya", "2026-12-16"),
            ("Desktop 01", None, None),
            ("Laptop 03", None, None),
            ("Monitor 01", "Amit", "2026-12-17"),
            ("Keyboard 01", None, None),
            ("Mouse 01", None, None),
            ("Printer 01", "Sneha", "2026-12-18"),
            ("Conference Room 01", None, None),
            ("Webcam 01", None, None),
            ("Projector 02", None, None),
            ("Laptop 04", None, None),
            ("Microphone 01", "Rohan", "2026-12-19"),
            ("Tablet 01", None, None),
        ]

        # Insert only missing assets.
        # Existing reservations will never be overwritten.
        for asset_name, reserved_by, reservation_date in sample_assets:

            existing_asset = connection.execute(
                "SELECT id FROM assets WHERE asset_name = ?",
                (asset_name,)
            ).fetchone()

            if existing_asset is None:
                connection.execute(
                    """
                    INSERT INTO assets
                    (asset_name, reserved_by, reservation_date)
                    VALUES (?, ?, ?)
                    """,
                    (asset_name, reserved_by, reservation_date)
                )

        connection.commit()

    except sqlite3.Error:
        connection.rollback()
        raise

    finally:
        connection.close()


def get_all_assets():
    connection = get_db_connection()

    try:
        cursor = connection.execute(
            "SELECT * FROM assets ORDER BY id"
        )

        return [dict(row) for row in cursor.fetchall()]

    finally:
        connection.close()


if __name__ == "__main__":
    init_db()

    print("Database initialized successfully!")

    assets = get_all_assets()

    print(f"Total assets: {len(assets)}")

    for asset in assets:
        print(asset)
