
import sys
import tempfile
import unittest
from pathlib import Path

# Add the backend folder to Python's import path.
BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

import database
import app as app_module


class AssetTrackerAPITests(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        # Create a separate temporary database for testing.
        cls.temp_directory = tempfile.TemporaryDirectory()

        database.DATABASE_PATH = (
            Path(cls.temp_directory.name) / "test.db"
        )

        app_module.init_db()

        cls.client = app_module.app.test_client()

    @classmethod
    def tearDownClass(cls):
        # Remove the temporary database after all tests.
        cls.temp_directory.cleanup()

    def setUp(self):
        # Start every test with two predictable assets.
        connection = database.get_db_connection()

        try:
            connection.execute("DELETE FROM assets")

            connection.executemany(
                """
                INSERT INTO assets
                (asset_name, reserved_by, reservation_date)
                VALUES (?, ?, ?)
                """,
                [
                    ("Test Laptop", None, None),
                    ("Test Projector", "Rahul", "2026-12-15")
                ]
            )

            connection.commit()

        finally:
            connection.close()

    def get_asset_id(self, asset_name):
        connection = database.get_db_connection()

        try:
            result = connection.execute(
                "SELECT id FROM assets WHERE asset_name = ?",
                (asset_name,)
            ).fetchone()

            return result["id"]

        finally:
            connection.close()

    def test_get_all_assets(self):
        response = self.client.get("/api/assets")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.get_json()), 2)

    def test_reserve_available_asset(self):
        asset_id = self.get_asset_id("Test Laptop")

        response = self.client.post(
            "/api/reserve-asset",
            json={
                "id": asset_id,
                "reserved_by": "Anwesha",
                "reservation_date": "2026-12-20"
            }
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(
            response.get_json()["asset"]["reserved_by"],
            "Anwesha"
        )

    def test_prevent_duplicate_reservation(self):
        asset_id = self.get_asset_id("Test Projector")

        response = self.client.post(
            "/api/reserve-asset",
            json={
                "id": asset_id,
                "reserved_by": "Priya",
                "reservation_date": "2026-12-20"
            }
        )

        self.assertEqual(response.status_code, 409)

    def test_reject_invalid_reservation_data(self):
        response = self.client.post(
            "/api/reserve-asset",
            json={
                "id": 1,
                "reserved_by": "",
                "reservation_date": "2026-12-20"
            }
        )

        self.assertEqual(response.status_code, 400)

    def test_release_reserved_asset(self):
        asset_id = self.get_asset_id("Test Projector")

        response = self.client.post(
            "/api/release-asset",
            json={"id": asset_id}
        )

        self.assertEqual(response.status_code, 200)
        self.assertIsNone(
            response.get_json()["asset"]["reserved_by"]
        )

    def test_prevent_releasing_available_asset(self):
        asset_id = self.get_asset_id("Test Laptop")

        response = self.client.post(
            "/api/release-asset",
            json={"id": asset_id}
        )

        self.assertEqual(response.status_code, 409)

    def test_add_new_asset(self):
        response = self.client.post(
            "/api/add-asset",
            json={"asset_name": "Test Keyboard"}
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(
            response.get_json()["asset"]["asset_name"],
            "Test Keyboard"
        )

    def test_prevent_duplicate_asset_name(self):
        response = self.client.post(
            "/api/add-asset",
            json={"asset_name": "Test Laptop"}
        )

        self.assertEqual(response.status_code, 409)


if __name__ == "__main__":
    unittest.main()
