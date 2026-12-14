# Asset Reservation Tracker

**Assignment ID:** 114  
**Project Name:** Asset Reservation Tracker  
**Technology Stack:** React, Flask, SQLite

---

## 1. Problem Statement

Organizations use different hardware resources and equipment, such as laptops, projectors, monitors, and other shared assets. Managing the availability and reservations of these resources manually can lead to confusion, duplicate bookings, and difficulty tracking who has reserved an asset.

The objective of this project is to develop a simple Asset Reservation Tracker that allows users to view available assets, reserve an asset for a particular date, and manage existing reservations through a centralized interface.

The system aims to prevent duplicate reservations and provide clear visibility of asset availability.

## 2. Introduction to the Proposed Solution

The Asset Reservation Tracker is a web-based application developed using React, Flask, and SQLite.

It provides a centralized dashboard where users can view the asset catalogue, check reservation status, make reservations, add new assets, and release previously reserved assets.

### Main Features

- **Dashboard:** Displays total assets, available assets, and reserved assets.
- **Asset Booking Matrix:** Provides a visual representation of asset availability.
- **Do Reservation:** Allows users to select an available asset, enter their name, and choose a reservation date.
- **Date Validation:** Prevents past dates. Today's date and future dates are accepted.
- **Add New Asset:** Allows users to add new assets to the catalogue while preventing duplicate asset names.
- **Release Asset:** Allows a reserved asset to be released and made available again.
- **Asset Inventory:** Displays asset details and their current reservation status.
- **Conflict Prevention:** Prevents an already-reserved asset from being reserved again.
- **Responsive Navigation:** Provides sidebar navigation with active-section highlighting.

### Reservation Workflow

1. Open the Asset Booking Matrix to view available and reserved assets.
2. Select an available asset.
3. Open the Do Reservation form.
4. Enter the reserver's name and select a reservation date.
5. Submit the reservation.
6. The asset status changes to reserved and is displayed in amber.
7. After the reservation is no longer required, the asset can be released.

## 3. Hardware and Software Requirements for Development and Usage

### Hardware Requirements

| Component | Minimum Requirement | Recommended |
|---|---|---|
| Processor | Dual-core processor | Intel Core i3 or equivalent |
| RAM | 4 GB | 8 GB or more |
| Storage | 500 MB free space | 1 GB or more |
| Display | Standard display | 1366 × 768 or higher |
| Internet | Required for initial dependency installation | Stable internet connection |

These are practical development and usage recommendations; the application does not require dedicated GPU hardware.

### Software Requirements

| Software | Requirement |
|---|---|
| Operating System | Windows, Linux, or macOS |
| Python | 3.10 or above |
| Node.js | 18 or above |
| npm | Installed with Node.js |
| Database | SQLite |
| Code Editor | Visual Studio Code (recommended) |
| Browser | Chrome, Edge, Firefox, or another modern browser |
| API Testing Tool | Postman (optional) |
| Version Control | Git and GitHub (optional) |

## 4. List of Dependencies

The project uses the following dependencies.

### Backend Dependencies

| Dependency | Purpose |
|---|---|
| Python | Backend programming language |
| Flask | REST API development |
| Flask-CORS | Allows communication between frontend and backend |
| SQLite3 | Database management |
| unittest | Backend unit testing |

The Python packages are listed in `backend/requirements.txt`.

Install them using:

```bash
pip install -r backend/requirements.txt
```

### Frontend Dependencies

| Dependency | Purpose |
|---|---|
| React | Building the user interface |
| React DOM | Rendering React components |
| Vite | Frontend development server and build tool |
| CSS | Styling and responsive layout |

The frontend dependencies and their versions are maintained in `frontend/package.json`.

Install them using:

```bash
cd frontend
npm install
```

## 5. Configuration and Implementation Guide

### 5.1 Project Structure

```text
Asset-Reservation-Tracker/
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
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   ├── package-lock.json
│   └── index.html
│
├── app.db
├── README.md
└── .gitignore
```

### 5.2 Database Configuration

The application uses SQLite as its database.

The database contains a single table named `assets`.

**Table: assets**

| Column | Data Type | Description |
|---|---|---|
| id | INTEGER | Primary key, auto-increment |
| asset_name | TEXT | Name of the asset |
| reserved_by | TEXT | Name of the person reserving the asset; nullable |
| reservation_date | DATE | Reservation date; nullable |

The database is initialized through the backend database configuration. The supplied `app.db` contains sample asset records.

### 5.3 Backend Setup

**Step 1: Open the project directory**

```bash
cd Asset-Reservation-Tracker
```

**Step 2: Create a Python virtual environment**

```bash
python -m venv venv
```

**Step 3: Activate the virtual environment**

For Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

**Step 4: Install backend dependencies**

```bash
pip install -r backend/requirements.txt
```

**Step 5: Start the Flask server**

```bash
cd backend
python app.py
```

The backend server will run at:

`http://127.0.0.1:5000`

### 5.4 Frontend Setup

Open a second terminal.

**Step 1: Navigate to the frontend directory**

```bash
cd frontend
```

**Step 2: Install dependencies**

```bash
npm install
```

**Step 3: Start the React development server**

```bash
npm run dev
```

The frontend will be available at:

`http://localhost:5173`

Open this address in your browser to use the application.

### 5.5 API Endpoints

The Flask backend provides the following REST API endpoints.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/assets` | Retrieves all assets and their reservation status |
| POST | `/api/reserve-asset` | Reserves an available asset |
| POST | `/api/release-asset` | Releases a reserved asset |
| POST | `/api/add-asset` | Adds a new asset to the catalogue |

**Example: Reserve an Asset**

Endpoint:

`POST http://127.0.0.1:5000/api/reserve-asset`

Request Body:

```json
{
  "id": 1,
  "reserved_by": "Anwesha",
  "reservation_date": "2026-12-20"
}
```

**Example: Release an Asset**

Endpoint:

`POST http://127.0.0.1:5000/api/release-asset`

Request Body:

```json
{
  "id": 1
}
```

**Example: Add a New Asset**

Endpoint:

`POST http://127.0.0.1:5000/api/add-asset`

Request Body:

```json
{
  "asset_name": "Laptop 05"
}
```

### 5.6 Running Backend Unit Tests

The backend includes unit tests for important API operations and validations.

From the backend directory, run:

```bash
python -m unittest discover -s tests -v
```

The tests use a temporary database to avoid modifying the application's actual database.

## 6. Frequently Asked Questions (FAQ)

**Q1. What is the purpose of the Asset Reservation Tracker?**

It helps users view asset availability, reserve assets, add new assets, and manage existing reservations through a centralized application.

**Q2. Which technologies are used in this project?**

React and Vite are used for the frontend, Flask is used for the backend API, and SQLite is used for database storage.

**Q3. Can an already-reserved asset be reserved again?**

No. The application checks the current reservation status and prevents duplicate reservations.

**Q4. Can users select a past reservation date?**

No. The application accepts only today's date or a future date. Past dates are rejected by both frontend and backend validation.

**Q5. What does the amber colour indicate?**

Amber indicates that an asset is currently reserved and unavailable for another reservation.

**Q6. How can a reserved asset become available again?**

The user can use the Release Asset option. This clears the reservation details and makes the asset available again.

**Q7. Can new assets be added?**

Yes. Users can add new assets through the Add New Asset section. Duplicate asset names are not accepted.

**Q8. Does the application support multiple time-slot bookings?**

No. The current implementation supports one reservation record per asset with a reservation date. It does not implement hourly or multiple time-slot bookings.

**Q9. Does the application have user authentication?**

No. Authentication and role-based access control are not included in the current assignment implementation.

**Q10. Which ports are used by the application?**

The Flask backend uses port `5000`, and the Vite frontend development server uses port `5173`.

**Q11. Is Postman required to run the application?**

No. Postman is optional and can be used to test the backend API endpoints independently.

## 7. Assumptions and Limitations

- Each asset can have only one active reservation at a time.
- Reservation dates are stored in `YYYY-MM-DD` format.
- Past reservation dates are not accepted.
- The application does not automatically release assets based on the reservation date.
- Time-slot-based reservations and booking duration management are not implemented.
- User authentication and role-based permissions are not included.
- The application is developed as a lightweight assignment solution and is not intended to be a production-ready enterprise asset management system.

---

**Assignment ID: 114 – The Asset Reservation Tracker**

**Developed using React, Flask, and SQLite.**
