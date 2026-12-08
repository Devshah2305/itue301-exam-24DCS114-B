
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Package, Search, RefreshCw } from "lucide-react";

import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import ParcelCard from "../components/ParcelCard";

const MyParcels = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  // Fetch parcels when the component loads.
  useEffect(() => {
    const fetchParcels = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest(
          "/parcels/my",
          {},
          token
        );

        setParcels(data.parcels || []);
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate("/login");
          return;
        }

        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchParcels();
  }, [token, logout, navigate]);

  // Cancel a parcel using its tracking ID.
  const handleCancel = async (trackingId) => {
    const selectedParcel = parcels.find(
      (parcel) => parcel.trackingId === trackingId
    );

    if (!selectedParcel) return;

    const confirmed = window.confirm(
      `Are you sure you want to cancel ${trackingId}?`
    );

    if (!confirmed) return;

    try {
      const data = await apiRequest(
        `/parcels/${selectedParcel._id}/cancel`,
        { method: "PATCH" },
        token
      );

      // Update local state without fetching all parcels again.
      const updatedParcel = data.parcel;

      setParcels((previousParcels) =>
        previousParcels.map((parcel) =>
          parcel._id === selectedParcel._id
            ? { ...parcel, ...updatedParcel }
            : parcel
        )
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/login");
        return;
      }

      setError(err.message);
    }
  };

  // Client-side filtering.
  const filteredParcels = parcels.filter((parcel) => {
    const matchesStatus =
      filter === "all" || parcel.status === filter;

    const matchesSearch =
      parcel.trackingId.toLowerCase().includes(search.toLowerCase()) ||
      parcel.destinationCity.toLowerCase().includes(search.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const activeCount = parcels.filter(
    (parcel) => !["delivered", "cancelled"].includes(parcel.status)
  ).length;

  const deliveredCount = parcels.filter(
    (parcel) => parcel.status === "delivered"
  ).length;

  return (
    <div>
      <div className="page-heading">
        <div>
          <span className="eyebrow">SHIPMENT OVERVIEW</span>
          <h1>My Parcels</h1>
          <p>Track and manage all your courier shipments.</p>
        </div>

        <div className="heading-icon">
          <Package size={27} />
        </div>
      </div>

      <div className="parcel-stats">
        <div className="stat-card">
          <span>Total parcels</span>
          <strong>{parcels.length}</strong>
        </div>

        <div className="stat-card">
          <span>Active shipments</span>
          <strong>{activeCount}</strong>
        </div>

        <div className="stat-card">
          <span>Delivered</span>
          <strong>{deliveredCount}</strong>
        </div>
      </div>

      <div className="parcel-toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search tracking ID or destination..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="filter-select"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="booked">Booked</option>
          <option value="in-transit">In Transit</option>
          <option value="out-for-delivery">Out for Delivery</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <div className="empty-state">
          <RefreshCw className="loading-icon" size={25} />
          <p>Loading your parcels...</p>
        </div>
      ) : filteredParcels.length === 0 ? (
        <div className="empty-state">
          <Package size={38} />
          <h3>No parcels found</h3>
          <p>
            {parcels.length === 0
              ? "You haven't booked any parcels yet."
              : "Try changing your search or filter."}
          </p>
        </div>
      ) : (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyParcels;
