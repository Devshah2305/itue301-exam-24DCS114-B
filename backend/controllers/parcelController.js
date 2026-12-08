
const crypto = require("crypto");

const Parcel = require("../models/Parcel");
const Hub = require("../models/Hub");
const Customer = require("../models/Customer");
const parcelEvents = require("../events/parcelEvents");

// ======================================
// CALCULATE PARCEL DELIVERY CHARGE
// ======================================

const calculateCharge = (weightKg, serviceType) => {
  const baseCharge = 50 + 20 * weightKg;

  const finalCharge =
    serviceType === "express"
      ? baseCharge * 1.5
      : baseCharge;

  return Math.round(finalCharge);
};

// ======================================
// GENERATE UNIQUE TRACKING ID
// ======================================

const generateTrackingId = () => {
  return `SP${Date.now()}${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
};

// ======================================
// POST: BOOK A NEW PARCEL
// ======================================

const bookParcel = async (req, res) => {
  try {
    const {
      originHubId,
      destinationCity,
      weightKg,
      serviceType
    } = req.body;

    // Check whether origin hub exists and is operational
    const hub = await Hub.findById(originHubId);

    if (!hub || !hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: "Selected origin hub is not operational"
      });
    }

    // Calculate charge on the server
    const charge = calculateCharge(weightKg, serviceType);

    // Create parcel in MongoDB
    const parcel = await Parcel.create({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId,
      destinationCity,
      weightKg,
      serviceType,
      charge
    });

    // Populate origin hub details
    const savedParcel = await parcel.populate(
      "originHubId",
      "name city"
    );

    // Get customer email for notification
    const customer = await Customer.findById(req.user.id)
      .select("email");

    // Emit event after parcel is successfully saved
    parcelEvents.emit("parcel-booked", {
      trackingId: savedParcel.trackingId,
      destinationCity: savedParcel.destinationCity,
      email: customer ? customer.email : "unknown"
    });

    // Immediately return response without waiting for notification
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

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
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

// ======================================
// GET: CUSTOMER'S PARCELS
// ======================================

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

// ======================================
// PATCH: CANCEL A PARCEL
// ======================================

const cancelParcel = async (req, res) => {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: "Parcel not found"
      });
    }

    // Check parcel ownership
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to cancel this parcel"
      });
    }

    // Only booked parcels can be cancelled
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

// ======================================
// PATCH: UPDATE PARCEL STATUS (AGENT)
// ======================================

const updateParcelStatus = async (req, res) => {
  try {
    const { status } = req.body;

    // Define allowed sequential status transitions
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

    // Prevent skipped or backward status transitions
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

// ======================================
// EXPORT CONTROLLER FUNCTIONS
// ======================================

module.exports = {
  bookParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus
};
