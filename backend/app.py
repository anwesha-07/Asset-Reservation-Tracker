
from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime
import sqlite3

from database import (
    get_db_connection,
    init_db
)

# Create Flask application
app = Flask(__name__)

# Allow requests from our React development server
CORS(
    app,
    resources={
        r"/api/*": {
            "origins": "http://localhost:5173"
        }
    }
)

# Initialize database when the backend starts
init_db()


# -----------------------------------------
# API 1: GET ALL ASSETS
# -----------------------------------------

@app.route("/api/assets", methods=["GET"])
def get_assets():

    connection = get_db_connection()

    try:
        cursor = connection.execute(
            "SELECT * FROM assets ORDER BY id"
        )

        assets = [
            dict(row) for row in cursor.fetchall()
        ]

        return jsonify(assets), 200

    except sqlite3.Error:
        app.logger.exception("Failed to retrieve assets")

        return jsonify({
            "error": "Unable to retrieve assets"
        }), 500

    finally:
        connection.close()


# -----------------------------------------
# API 2: RESERVE AN ASSET
# -----------------------------------------

@app.route("/api/reserve-asset", methods=["POST"])
def reserve_asset():

    # Read JSON data sent by the frontend
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "Request must contain valid JSON"
        }), 400

    # Extract required information
    asset_id = data.get("id")
    reserved_by = data.get("reserved_by")
    reservation_date = data.get("reservation_date")

    # Validate asset ID
    if (
        isinstance(asset_id, bool)
        or not isinstance(asset_id, int)
        or asset_id <= 0
    ):
        return jsonify({
            "error": "A valid positive asset ID is required"
        }), 400

    # Validate reserver name
    if (
        not isinstance(reserved_by, str)
        or not reserved_by.strip()
    ):
        return jsonify({
            "error": "Reserved by name is required"
        }), 400

    reserved_by = reserved_by.strip()

    # Validate reservation date
    if not isinstance(reservation_date, str):
        return jsonify({
            "error": "Reservation date is required"
        }), 400

    try:
        parsed_date = datetime.strptime(
            reservation_date, "%Y-%m-%d"
        )

        # Ensure the date follows YYYY-MM-DD format
        if parsed_date.strftime("%Y-%m-%d") != reservation_date:
            raise ValueError("Invalid date format")

    except ValueError:
        return jsonify({
            "error": "Invalid date. Use YYYY-MM-DD format"
        }), 400


        # Prevent reservation dates in the past
    if parsed_date.date() < datetime.today().date():
        return jsonify({
            "error": "Reservation date cannot be in the past"
        }), 400
    connection = get_db_connection()

    try:
        # Lock the database for this transaction
        connection.execute("BEGIN IMMEDIATE")

        # Check whether the asset exists
        cursor = connection.execute(
            "SELECT * FROM assets WHERE id = ?",
            (asset_id,)
        )

        asset = cursor.fetchone()

        if asset is None:
            connection.rollback()

            return jsonify({
                "error": "Asset not found"
            }), 404

        # Check whether the asset is already reserved
        if asset["reserved_by"] is not None:
            connection.rollback()

            return jsonify({
                "error": "Asset is already reserved"
            }), 409

        # Update reservation information
        connection.execute(
            """
            UPDATE assets
            SET reserved_by = ?,
                reservation_date = ?
            WHERE id = ?
            """,
            (reserved_by, reservation_date, asset_id)
        )

        # Save the transaction
        connection.commit()

        # Retrieve updated asset information
        cursor = connection.execute(
            "SELECT * FROM assets WHERE id = ?",
            (asset_id,)
        )

        updated_asset = dict(cursor.fetchone())

        return jsonify({
            "message": "Asset reserved successfully",
            "asset": updated_asset
        }), 201

    except sqlite3.Error:
        connection.rollback()

        app.logger.exception("Asset reservation failed")

        return jsonify({
            "error": "Unable to reserve asset"
        }), 500

    finally:
        connection.close()



@app.route("/api/release-asset", methods=["POST"])
def release_asset():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "Request must contain valid JSON"
        }), 400

    asset_id = data.get("id")

    if (
        isinstance(asset_id, bool)
        or not isinstance(asset_id, int)
        or asset_id <= 0
    ):
        return jsonify({
            "error": "A valid positive asset ID is required"
        }), 400

    connection = get_db_connection()

    try:
        connection.execute("BEGIN IMMEDIATE")

        asset = connection.execute(
            "SELECT * FROM assets WHERE id = ?",
            (asset_id,)
        ).fetchone()

        if asset is None:
            connection.rollback()
            return jsonify({
                "error": "Asset not found"
            }), 404

        if asset["reserved_by"] is None:
            connection.rollback()
            return jsonify({
                "error": "Asset is not currently reserved"
            }), 409

        connection.execute(
            """
            UPDATE assets
            SET reserved_by = NULL,
                reservation_date = NULL
            WHERE id = ?
            """,
            (asset_id,)
        )

        connection.commit()

        updated_asset = connection.execute(
            "SELECT * FROM assets WHERE id = ?",
            (asset_id,)
        ).fetchone()

        return jsonify({
            "message": "Reservation released successfully",
            "asset": dict(updated_asset)
        }), 200

    except sqlite3.Error:
        connection.rollback()
        app.logger.exception("Asset release failed")

        return jsonify({
            "error": "Unable to release asset"
        }), 500

    finally:
        connection.close()



@app.route("/api/add-asset", methods=["POST"])
def add_asset():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "Request must contain valid JSON"
        }), 400

    asset_name = data.get("asset_name")

    if (
        not isinstance(asset_name, str)
        or not asset_name.strip()
    ):
        return jsonify({
            "error": "Asset name is required"
        }), 400

    asset_name = asset_name.strip()

    if len(asset_name) > 100:
        return jsonify({
            "error": "Asset name cannot exceed 100 characters"
        }), 400

    connection = get_db_connection()

    try:
        connection.execute("BEGIN IMMEDIATE")

        existing_asset = connection.execute(
            """
            SELECT id FROM assets
            WHERE LOWER(asset_name) = LOWER(?)
            """,
            (asset_name,)
        ).fetchone()

        if existing_asset:
            connection.rollback()
            return jsonify({
                "error": "An asset with this name already exists"
            }), 409

        cursor = connection.execute(
            """
            INSERT INTO assets
            (asset_name, reserved_by, reservation_date)
            VALUES (?, NULL, NULL)
            """,
            (asset_name,)
        )

        asset_id = cursor.lastrowid
        connection.commit()

        new_asset = connection.execute(
            "SELECT * FROM assets WHERE id = ?",
            (asset_id,)
        ).fetchone()

        return jsonify({
            "message": "Asset added successfully",
            "asset": dict(new_asset)
        }), 201

    except sqlite3.Error:
        connection.rollback()
        app.logger.exception("Adding asset failed")

        return jsonify({
            "error": "Unable to add asset"
        }), 500

    finally:
        connection.close()


# -----------------------------------------
# RUN FLASK APPLICATION
# -----------------------------------------

if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
