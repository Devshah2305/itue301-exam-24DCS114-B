
import { useEffect, useState } from "react";
import { Package, MapPin, Weight, Truck, CheckCircle } from "lucide-react";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

const BookParcel = () => {
  const { token } = useAuth();

  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("1");
  const [serviceType, setServiceType] = useState("standard");

  const [loadingHubs, setLoadingHubs] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    const fetchHubs = async () => {
      try {
        const data = await apiRequest("/hubs");
        setHubs(data.hubs || []);

        if (data.hubs?.length > 0) {
          setOriginHubId(data.hubs[0]._id);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingHubs(false);
      }
    };

    fetchHubs();
  }, []);

  // Derived estimate: calculate during rendering.
  const estimatedCharge = Math.round(
    (50 + 20 * Number(weightKg)) *
    (serviceType === "express" ? 1.5 : 1)
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(null);
    setSubmitting(true);

    try {
      const data = await apiRequest(
        "/parcels",
        {
          method: "POST",
          body: JSON.stringify({
            originHubId,
            destinationCity,
            weightKg: Number(weightKg),
            serviceType
          })
        },
        token
      );

      setSuccess(data.parcel);
      setDestinationCity("");
      setWeightKg("1");
      setServiceType("standard");
    } catch (err) {
      if (err.status === 401) {
        setError("Your session has expired. Please sign in again.");
      } else {
        setError(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-heading">
        <div>
          <span className="eyebrow">SHIP WITH SWIFTPARCEL</span>
          <h1>Book a Parcel</h1>
          <p>Create a new shipment and get your tracking ID instantly.</p>
        </div>
        <div className="heading-icon"><Package size={27} /></div>
      </div>

      {success && (
        <div className="success-panel">
          <CheckCircle size={23} />
          <div>
            <strong>Parcel booked successfully!</strong>
            <p>Your tracking ID: <b>{success.trackingId}</b></p>
            <p>Final charge: ₹{success.charge}</p>
          </div>
        </div>
      )}

      <div className="booking-layout">
        <form className="booking-form" onSubmit={handleSubmit}>
          <h2>Shipment details</h2>
          <p className="muted">Enter the details of your package below.</p>

          <label>Origin hub</label>
          <div className="form-field">
            <MapPin size={18} />
            <select
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              required
              disabled={loadingHubs || hubs.length === 0}
            >
              {loadingHubs && <option>Loading hubs...</option>}
              {!loadingHubs && hubs.length === 0 && (
                <option value="">No operational hubs available</option>
              )}
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} — {hub.city}
                </option>
              ))}
            </select>
          </div>

          <label>Destination city</label>
          <div className="form-field">
            <MapPin size={18} />
            <input
              type="text"
              placeholder="Enter destination city"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              required
            />
          </div>

          <label>Package weight (kg)</label>
          <div className="form-field">
            <Weight size={18} />
            <input
              type="number"
              min="0.1"
              max="30"
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </div>

          <label>Delivery service</label>
          <div className="service-options">
            <button
              type="button"
              className={serviceType === "standard" ? "service-option selected" : "service-option"}
              onClick={() => setServiceType("standard")}
            >
              <Truck size={20} />
              <strong>Standard</strong>
              <span>Regular delivery</span>
            </button>

            <button
              type="button"
              className={serviceType === "express" ? "service-option selected" : "service-option"}
              onClick={() => setServiceType("express")}
            >
              <Package size={20} />
              <strong>Express</strong>
              <span>Priority delivery</span>
            </button>
          </div>

          {error && <div className="error-message">{error}</div>}

          <button
            className="primary-button submit-booking"
            type="submit"
            disabled={submitting || loadingHubs || hubs.length === 0}
          >
            {submitting ? "Booking parcel..." : "Confirm Booking"}
          </button>
        </form>

        <aside className="price-summary">
          <span className="eyebrow">BOOKING SUMMARY</span>
          <h2>Estimated charges</h2>

          <div className="summary-line">
            <span>Base charge</span>
            <strong>₹50</strong>
          </div>

          <div className="summary-line">
            <span>Weight charge</span>
            <strong>₹{(20 * Number(weightKg)).toFixed(2)}</strong>
          </div>

          <div className="summary-line">
            <span>Service</span>
            <strong>{serviceType === "express" ? "Express × 1.5" : "Standard"}</strong>
          </div>

          <div className="summary-total">
            <span>Estimated total</span>
            <strong>₹{Number.isFinite(estimatedCharge) ? estimatedCharge : 0}</strong>
          </div>

          <p className="summary-note">
            Final shipping charges are calculated and verified by the server.
          </p>
        </aside>
      </div>
    </div>
  );
};

export default BookParcel;
