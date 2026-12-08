
const crypto = require("crypto");
const Parcel = require("../models/Parcel");
const Hub = require("../models/Hub");

// Calculate parcel delivery charge
const calculateCharge = (weightKg, serviceType) => {
  const baseCharge = 50 + 20 * weightKg;
  const finalCharge =
    serviceType === "express" ? baseCharge * 1.5 : baseCharge;

  return Math.round(finalCharge);
};

// Generate a unique tracking ID
const generateTrackingId = () => {
  return `SP${Date.now()}${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
};

// POST: Book a new parcel
const bookParcel = async (req, res) => {
  try {
    const {
      originHubId,
      destinationCity,
      weightKg,
      serviceType
    } = req.body;

    const hub = await Hub.findById(originHubId);

    if (!hub || !hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: "Selected origin hub is not operational"
      });
    }

    const charge = calculateCharge(weightKg, serviceType);

    const parcel = await Parcel.create({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId,
      destinationCity,
      weightKg,
      serviceType,
      charge
    });

    const savedParcel = await parcel.populate(
      "originHubId",
      "name city"
    );

    return res.status(201).json({
      success: true,
      message: "Parcel booked successfully",
      parcel: savedParcel
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Tracking ID already exists"
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to book parcel"
    });
  }
};

// GET: Get parcels belonging to logged-in customer
const getMyParcels = async (req, res) => {
  try {
    const parcels = await Parcel.find({
      customerId: req.user.id
    })
      .sort({ createdAt: -1 })
      .populate("originHubId", "name city");

    return res.status(200).json({
      success: true,
      count: parcels.length,
      parcels
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve parcels"
    });
  }
};

// PATCH: Cancel a parcel
const cancelParcel = async (req, res) => {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: "Parcel not found"
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to cancel this parcel"
      });
    }

    if (parcel.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: "Only booked parcels can be cancelled"
      });
    }

    parcel.status = "cancelled";
    await parcel.save();

    return res.status(200).json({
      success: true,
      message: "Parcel cancelled successfully",
      parcel
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid parcel ID"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to cancel parcel"
    });
  }
};

// PATCH: Update parcel delivery status (agent only)
const updateParcelStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const nextStatus = {
      booked: "in-transit",
      "in-transit": "out-for-delivery",
      "out-for-delivery": "delivered"
    };

    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: "Parcel not found"
      });
    }

    if (nextStatus[parcel.status] !== status) {
      return res.status(400).json({
        success: false,
        message: "Invalid status transition"
      });
    }

    parcel.status = status;
    await parcel.save();

    return res.status(200).json({
      success: true,
      message: "Parcel status updated successfully",
      parcel
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid parcel ID"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update parcel status"
    });
  }
};

module.exports = {
  bookParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus
};
