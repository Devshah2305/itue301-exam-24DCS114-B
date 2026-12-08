
import { useState } from "react";
import {
  Truck,
  Package,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  RefreshCw
} from "lucide-react";

import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

const AgentPanel = () => {
  const { token } = useAuth();

  const [parcelId, setParcelId] = useState("");
  const [status, setStatus] = useState("in-transit");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  const statusOptions = {
    booked: ["in-transit"],
    "in-transit": ["out-for-delivery"],
    "out-for-delivery": ["delivered"],
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess(null);

    if (!parcelId.trim()) {
      setError("Please enter the parcel ID.");
      return;
    }

    setLoading(true);

    try {
      const data = await apiRequest(
        `/parcels/${parcelId.trim()}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        },
        token
      );

      setSuccess(data.parcel || data);
      setParcelId("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-heading">
        <div>
          <span className="eyebrow">OPERATIONS MANAGEMENT</span>
          <h1>Agent Panel</h1>
          <p>Manage parcel delivery progress and shipment status.</p>
        </div>

        <div className="heading-icon">
          <Truck size={27} />
        </div>
      </div>

      <div className="agent-welcome">
        <div className="agent-welcome-icon">
          <Package size={25} />
        </div>
        <div>
          <h3>Delivery operations</h3>
          <p>
            Update a parcel when it reaches its next delivery stage.
            Every status change is validated by the backend.
          </p>
        </div>
      </div>

      <div className="agent-content">
        <div className="agent-form-card">
          <div className="agent-card-heading">
            <div>
              <span className="eyebrow">SHIPMENT UPDATE</span>
              <h2>Update parcel status</h2>
            </div>
            <Truck size={22} />
          </div>

          <form onSubmit={handleUpdate}>
            <div className="form-field">
              <label>Parcel database ID</label>
              <input
                type="text"
                placeholder="Paste the parcel _id"
                value={parcelId}
                onChange={(e) => setParcelId(e.target.value)}
                required
              />
              <small>
                Use the parcel _id returned by the booking API or shown
                in MongoDB.
              </small>
            </div>

            <div className="form-field">
              <label>New delivery status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="in-transit">In Transit</option>
                <option value="out-for-delivery">Out for Delivery</option>
                <option value="delivered">Delivered</option>
              </select>
            </div>

            {error && (
              <div className="agent-alert error">
                <AlertCircle size={18} />
                {error}
              </div>
            )}

            {success && (
              <div className="agent-alert success">
                <CheckCircle size={18} />
                <div>
                  <strong>Status updated successfully!</strong>
                  <p>
                    Tracking ID: {success.trackingId || "Updated"}
                  </p>
                  <p>
                    Current status: {success.status || status}
                  </p>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="submit-booking agent-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <RefreshCw size={17} className="loading-icon" />
                  Updating...
                </>
              ) : (
                <>
                  Update parcel status
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>
        </div>

        <div className="agent-info-card">
          <span className="eyebrow">DELIVERY WORKFLOW</span>
          <h2>Status progression</h2>
          <p className="workflow-description">
            Parcels must follow this sequence. Skipping stages or moving
            backwards is not allowed.
          </p>

          <div className="workflow-list">
            <div className="workflow-step">
              <span className="workflow-number">01</span>
              <div>
                <strong>Booked</strong>
                <p>Parcel booking confirmed</p>
              </div>
            </div>

            <div className="workflow-step">
              <span className="workflow-number">02</span>
              <div>
                <strong>In Transit</strong>
                <p>Parcel is moving between hubs</p>
              </div>
            </div>

            <div className="workflow-step">
              <span className="workflow-number">03</span>
              <div>
                <strong>Out for Delivery</strong>
                <p>Parcel is with the delivery agent</p>
              </div>
            </div>

            <div className="workflow-step">
              <span className="workflow-number">04</span>
              <div>
                <strong>Delivered</strong>
                <p>Parcel successfully delivered</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentPanel;
