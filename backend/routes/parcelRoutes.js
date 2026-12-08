
const express = require("express");
const router = express.Router();

// Import parcel controller functions
const {
  bookParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus
} = require("../controllers/parcelController");

// Import authentication and authorization middleware
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateParcel = require("../middleware/validateParcel");

// ======================================
// CUSTOMER ROUTES
// ======================================

// 1. Book a new parcel
// POST /api/v1/parcels
router.post(
  "/",
  authGuard,
  authorize("customer"),
  validateParcel,
  bookParcel
);

// 2. Get all parcels of logged-in customer
// GET /api/v1/parcels/my
router.get(
  "/my",
  authGuard,
  authorize("customer"),
  getMyParcels
);

// 3. Cancel a parcel
// PATCH /api/v1/parcels/:id/cancel
router.patch(
  "/:id/cancel",
  authGuard,
  authorize("customer"),
  cancelParcel
);

// ======================================
// AGENT ROUTES
// ======================================

// 4. Update parcel delivery status
// PATCH /api/v1/parcels/:id/status
router.patch(
  "/:id/status",
  authGuard,
  authorize("agent", "admin"),
  updateParcelStatus
);

// Export router
module.exports = router;
