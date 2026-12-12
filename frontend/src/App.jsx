
import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:5000/api";

function App() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeSection, setActiveSection] = useState("dashboard");

  const [selectedAsset, setSelectedAsset] = useState("");
  const [reservedBy, setReservedBy] = useState("");
  const [reservationDate, setReservationDate] = useState("");

  const [newAssetName, setNewAssetName] = useState("");
  const [message, setMessage] = useState("");
  const [messageError, setMessageError] = useState(false);
  const [processing, setProcessing] = useState(false);

  // Fetch assets from Flask
  const fetchAssets = async () => {
    try {
      const response = await fetch(`${API_URL}/assets`);

      if (!response.ok) {
        throw new Error("Unable to retrieve assets.");
      }

      const data = await response.json();
      setAssets(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  // Automatically update sidebar highlight while scrolling
  useEffect(() => {
    const handleScroll = () => {
      const sectionIds = [
        "dashboard",
        "reservation-form",
        "booking",
        "add-asset",
        "inventory",
      ];

      const scrollPosition = window.scrollY + 160;
      let currentSection = "dashboard";

      sectionIds.forEach((sectionId) => {
        const section = document.getElementById(sectionId);

        if (section && section.offsetTop <= scrollPosition) {
          currentSection = sectionId;
        }
      });

      setActiveSection(currentSection);
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Display success or error messages
  const showMessage = (text, isError = false) => {
    setMessage(text);
    setMessageError(isError);
  };

  // Navigate to a dashboard section
  const navigateTo = (sectionId) => {
    setActiveSection(sectionId);

    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // Reserve an asset
  const handleReservation = async (event) => {
    event.preventDefault();
    setProcessing(true);
    showMessage("");

    try {
      const response = await fetch(`${API_URL}/reserve-asset`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: Number(selectedAsset),
          reserved_by: reservedBy.trim(),
          reservation_date: reservationDate,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Reservation failed.");
      }

      await fetchAssets();

      setSelectedAsset("");
      setReservedBy("");
      setReservationDate("");

      showMessage("Asset reserved successfully!");
    } catch (err) {
      showMessage(err.message, true);
    } finally {
      setProcessing(false);
    }
  };

  // Release an existing reservation
  const handleRelease = async (assetId) => {
    const confirmed = window.confirm(
      "Are you sure you want to release this reservation?"
    );

    if (!confirmed) return;

    setProcessing(true);
    showMessage("");

    try {
      const response = await fetch(`${API_URL}/release-asset`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: assetId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Release failed.");
      }

      await fetchAssets();
      showMessage("Reservation released successfully!");
    } catch (err) {
      showMessage(err.message, true);
    } finally {
      setProcessing(false);
    }
  };

  // Add a new asset
  const handleAddAsset = async (event) => {
    event.preventDefault();
    setProcessing(true);
    showMessage("");

    try {
      const response = await fetch(`${API_URL}/add-asset`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          asset_name: newAssetName.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to add asset.");
      }

      await fetchAssets();
      setNewAssetName("");
      showMessage("New asset added successfully!");
    } catch (err) {
      showMessage(err.message, true);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <div className="empty-state">Loading assets...</div>;
  }

  if (error) {
    return (
      <div className="empty-state">
        {error}
        <button onClick={fetchAssets}>Retry</button>
      </div>
    );
  }

  const availableAssets = assets.filter(
    (asset) => !asset.reserved_by
  );

  const reservedAssets = assets.filter(
    (asset) => asset.reserved_by
  );

  return (
    <div className="app-shell">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="brand">
          ASSET<span>FLOW</span>
        </h2>

        <p className="nav-label">WORKSPACE</p>

        <button
          className={`nav-item ${
            activeSection === "dashboard" ? "active" : ""
          }`}
          onClick={() => navigateTo("dashboard")}
        >
          <span className="nav-dot"></span>
          Dashboard
        </button>

        <button
          className={`nav-item ${
            activeSection === "reservation-form" ? "active" : ""
          }`}
          onClick={() => navigateTo("booking")}
        >
          <span className="nav-dot"></span>
          Reservations
        </button>

        <button
          className={`nav-item ${
            activeSection === "add-asset" ? "active" : ""
          }`}
          onClick={() => navigateTo("add-asset")}
        >
          <span className="nav-dot"></span>
          Add New Asset
        </button>

        <button
          className={`nav-item ${
            activeSection === "inventory" ? "active" : ""
          }`}
          onClick={() => navigateTo("inventory")}
        >
          <span className="nav-dot"></span>
          Asset Inventory
        </button>

        <div className="sidebar-note">
          ASSET MANAGEMENT
          <br />
          Manage resources, monitor availability and control
          reservations in one place.
        </div>
      </aside>

      {/* Main dashboard */}
      <main className="main-area">

        {/* Dashboard header */}
        <header className="topbar" id="dashboard">
          <div>
            <p className="eyebrow">OVERVIEW / DASHBOARD</p>
            <h1 className="page-title">Asset Dashboard</h1>
            <p className="page-subtitle">
              Monitor your assets and manage reservations.
            </p>
          </div>

          <div className="topbar-actions">
            <div className="date-label">
              {new Date().toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </div>

            <button
              className="do-reservation-button"
              onClick={() => navigateTo("reservation-form")}
            >
              + Do Reservation
            </button>
          </div>
        </header>

        {/* Success and error messages */}
        {message && (
          <div
            className={`message ${
              messageError ? "error" : ""
            }`}
            role="status"
          >
            {message}
          </div>
        )}

        {/* Statistics */}
        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-label">Total Assets</span>
              <span className="stat-icon icon-blue">▦</span>
            </div>
            <div className="stat-number">{assets.length}</div>
            <p className="stat-caption">Registered resources</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-label">Available Assets</span>
              <span className="stat-icon icon-green">✓</span>
            </div>
            <div className="stat-number">
              {availableAssets.length}
            </div>
            <p className="stat-caption">Ready for reservation</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-label">Reserved Assets</span>
              <span className="stat-icon icon-amber">▣</span>
            </div>
            <div className="stat-number">
              {reservedAssets.length}
            </div>
            <p className="stat-caption">Currently allocated</p>
          </div>
        </section>

        {/* Main reservation section */}
        <section
          className="content-card reservation-priority"
          id="reservation-form"
        >
          <div className="card-heading">
            <div>
              <span className="reservation-label">
                PRIMARY ACTION
              </span>
              <h2>Do Reservation</h2>
              <p>
                Select an available asset and complete your booking.
              </p>
            </div>
          </div>

          {availableAssets.length === 0 ? (
            <p className="no-available-assets">
              All assets are currently reserved. Please check again
              after an asset has been released.
            </p>
          ) : (
            <form onSubmit={handleReservation}>
              <div className="form-grid">

                <div className="form-group">
                  <label htmlFor="asset">Select Available Asset</label>
                  <select
                    id="asset"
                    value={selectedAsset}
                    onChange={(event) =>
                      setSelectedAsset(event.target.value)
                    }
                    required
                  >
                    <option value="">Choose an asset</option>

                    {availableAssets.map((asset) => (
                      <option key={asset.id} value={asset.id}>
                        {asset.asset_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="employee">Reserved By</label>
                  <input
                    id="employee"
                    type="text"
                    value={reservedBy}
                    onChange={(event) =>
                      setReservedBy(event.target.value)
                    }
                    placeholder="Enter employee name"
                    maxLength={100}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="date">Reservation Date</label>
                  <input
                    id="date"
                    type="date"
                    value={reservationDate}
                    onChange={(event) =>
                      setReservationDate(event.target.value)
                    }
                    min={new Date().toLocaleDateString("en-CA")}
                    required
                  />
                </div>

              </div>

              <button
                className="reserve-button"
                type="submit"
                disabled={processing}
              >
                {processing ? "Processing..." : "Confirm Reservation"}
              </button>
            </form>
          )}
        </section>

        {/* Booking matrix */}
        <section className="content-card" id="booking">
          <div className="card-heading">
            <div>
              <h2>Asset Booking Matrix</h2>
              <p>
                Check which assets are available before booking.
              </p>
            </div>
          </div>

          <div className="matrix-grid">
            {assets.map((asset) => (
              <div
                key={asset.id}
                className={`matrix-card ${
                  asset.reserved_by
                    ? "matrix-reserved"
                    : "matrix-available"
                }`}
              >
                <div className="matrix-card-top">
                  <span className="matrix-id">
                    #{String(asset.id).padStart(3, "0")}
                  </span>

                  <span
                    className={`status-pill ${
                      asset.reserved_by
                        ? "reserved"
                        : "available"
                    }`}
                  >
                    {asset.reserved_by ? "Reserved" : "Available"}
                  </span>
                </div>

                <h3>{asset.asset_name}</h3>

                <p className="matrix-detail">
                  {asset.reserved_by
                    ? `Reserved by ${asset.reserved_by}`
                    : "Ready for reservation"}
                </p>

                {!asset.reserved_by && (
                  <button
                    type="button"
                    className="matrix-reserve-link"
                    onClick={() => {
                      setSelectedAsset(String(asset.id));
                      navigateTo("reservation-form");
                    }}
                  >
                    Reserve this asset →
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Add asset form */}
        <section className="content-card" id="add-asset">
          <div className="card-heading">
            <div>
              <h2>Add New Asset</h2>
              <p>Register a new resource in your inventory.</p>
            </div>
          </div>

          <form onSubmit={handleAddAsset}>
            <div className="form-group add-asset-group">
              <label htmlFor="new-asset-name">Asset Name</label>
              <input
                id="new-asset-name"
                type="text"
                value={newAssetName}
                onChange={(event) =>
                  setNewAssetName(event.target.value)
                }
                placeholder="Example: Laptop 05"
                maxLength={100}
                required
              />
            </div>

            <button
              className="reserve-button"
              type="submit"
              disabled={processing}
            >
              {processing ? "Please wait..." : "+ Add Asset"}
            </button>
          </form>
        </section>

        {/* Inventory table */}
        <section className="content-card" id="inventory">
          <div className="card-heading">
            <div>
              <h2>Asset Inventory</h2>
              <p>Detailed information and reservation controls.</p>
            </div>

            <div className="table-tools">
              {assets.length} assets
            </div>
          </div>

          <div className="table-wrapper">
            <table className="asset-table">
              <thead>
                <tr>
                  <th>Asset ID</th>
                  <th>Asset Name</th>
                  <th>Status</th>
                  <th>Reserved By</th>
                  <th>Reservation Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {assets.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty-state">
                      No assets found.
                    </td>
                  </tr>
                ) : (
                  assets.map((asset) => (
                    <tr
                      key={asset.id}
                      className={
                        asset.reserved_by ? "reserved-row" : ""
                      }
                    >
                      <td className="asset-id">
                        #{String(asset.id).padStart(3, "0")}
                      </td>

                      <td className="asset-name">
                        {asset.asset_name}
                      </td>

                      <td>
                        <span
                          className={`status-pill ${
                            asset.reserved_by
                              ? "reserved"
                              : "available"
                          }`}
                        >
                          {asset.reserved_by
                            ? "Reserved"
                            : "Available"}
                        </span>
                      </td>

                      <td>{asset.reserved_by || "—"}</td>
                      <td>{asset.reservation_date || "—"}</td>

                      <td>
                        {asset.reserved_by ? (
                          <button
                            className="release-button"
                            type="button"
                            disabled={processing}
                            onClick={() => handleRelease(asset.id)}
                          >
                            Release
                          </button>
                        ) : (
                          <span className="no-action">—</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="footer-note">
          AssetFlow · Asset Reservation Management System
        </footer>

      </main>
    </div>
  );
}

export default App;
