
import {
  Package, MapPin, Weight, IndianRupee, Truck, XCircle
} from "lucide-react";

const ParcelCard = ({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel
}) => {
  const statusClass = status.toLowerCase().replaceAll("-", "");

  return (
    <div className="parcel-card">
      <div className="parcel-card-top">
        <div className="parcel-icon">
          <Package size={22} />
        </div>

        <div className="parcel-tracking">
          <span>TRACKING ID</span>
          <strong>{trackingId}</strong>
        </div>

        <span className={`status-badge ${statusClass}`}>
          {status.replaceAll("-", " ")}
        </span>
      </div>

      <div className="parcel-destination">
        <span>DESTINATION</span>
        <h3><MapPin size={17} /> {destinationCity}</h3>
      </div>

      <div className="parcel-details">
        <div>
          <Weight size={16} />
          <span>{weightKg} kg</span>
        </div>

        <div>
          <Truck size={16} />
          <span>{serviceType}</span>
          {serviceType === "express" && (
            <span className="express-tag">EXPRESS</span>
          )}
        </div>

        <div>
          <IndianRupee size={16} />
          <strong>{charge}</strong>
        </div>
      </div>

      {status === "booked" && (
        <button
          className="cancel-button"
          onClick={() => onCancel(trackingId)}
        >
          <XCircle size={16} /> Cancel Parcel
        </button>
      )}
    </div>
  );
};

export default ParcelCard;
