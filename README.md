# Asset Reservation Tracker

**Assignment ID:** 114

## 1. Project Overview

The Asset Reservation Tracker is a web-based application designed to manage and reserve shared organizational assets such as laptops, projectors, monitors, and other equipment.

Users can view available and reserved assets, make reservations, release reservations, and add new assets to the inventory.

The application provides a simple dashboard with asset statistics and a booking matrix to make asset availability easy to understand.

## 2. Technologies Used

### Frontend
- React.js
- Vite
- CSS

### Backend
- Python
- Flask
- Flask-CORS

### Database
- SQLite

### Testing
- Python unittest
- Flask test client

## 3. Project Structure

```text
Simpsoft_Asset_Tracker_Enhanced/
│
├── backend/
│   ├── app.py
│   ├── database.py
│   ├── schema.sql
│   ├── requirements.txt
│   └── tests/
│       ├── __init__.py
│       └── test_api.py
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── index.html
│
├── app.db
└── README.md
```

## 4. Installation and Setup

### Prerequisites
- Python 3.10 or later
- Node.js and npm

### Backend Setup

Open a terminal in the project directory.

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the Flask server:

```bash
python app.py
```

Backend URL:

`http://127.0.0.1:5000`

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

`http://localhost:5173`

## 5. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/assets` | Retrieve all assets |
| POST | `/api/reserve-asset` | Reserve an available asset |
| POST | `/api/release-asset` | Release a reservation |
| POST | `/api/add-asset` | Add a new asset |

### Example: Reserve an Asset

**POST** `/api/reserve-asset`

Request body:

```json
{
  "id": 1,
  "reserved_by": "Anwesha",
  "reservation_date": "2026-12-20"
}
```

### Example: Release an Asset

**POST** `/api/release-asset`

```json
{
  "id": 1
}
```

### Example: Add an Asset

**POST** `/api/add-asset`

```json
{
  "asset_name": "Laptop 05"
}
```

## 6. Database Structure

The application uses an SQLite database with a single table named `assets`.

| Field | Data Type | Description |
|---|---|---|
| id | INTEGER | Primary key |
| asset_name | TEXT | Name of the asset |
| reserved_by | TEXT | Name of the person reserving the asset; nullable |
| reservation_date | DATE | Reservation date; nullable |

An asset is considered available when `reserved_by` and `reservation_date` are NULL.

The database initialization process creates the table and inserts sample assets when they are missing.

## 7. Automated Testing

The backend includes automated API tests using Python's built-in `unittest` framework.

To execute the tests, open a terminal inside the `backend` directory and run:

```bash
python -m unittest discover -s tests -v
```

The test suite covers asset retrieval, reservation, duplicate reservation prevention, input validation, releasing assets, and adding new assets.

## 8. Key Features

- Dashboard with total, available, and reserved asset statistics.
- Booking matrix with visual availability indicators.
- Reserve available assets.
- Release existing reservations.
- Add new assets to the inventory.
- Prevent duplicate reservations.
- Prevent duplicate asset names.
- Input validation and error handling.
- SQLite database persistence.
- Reservation date validation: only today's date and future dates are accepted.

## 9. Assumptions and Limitations

- Each asset can have only one active reservation at a time.
- Reservation dates are stored but do not automatically expire.
- The application does not currently implement user authentication or role-based access control.
- The release and add-asset features are prototype management enhancements. Anyone with access to the application or its API can currently use these operations.
- The application is intended as a demonstration project, not a production-ready asset management system.

---

**Assignment:** Asset Reservation Tracker  
**Assignment ID:** 114