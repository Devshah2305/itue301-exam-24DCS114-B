
const mongoose = require("mongoose");

const validateParcel = (req, res, next) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;

  if (
    !originHubId ||
    !mongoose.Types.ObjectId.isValid(originHubId) ||
    !destinationCity ||
    typeof destinationCity !== "string" ||
    !destinationCity.trim() ||
    weightKg === undefined ||
    !Number.isFinite(Number(weightKg)) ||
    Number(weightKg) < 0.1 ||
    Number(weightKg) > 30 ||
    !["standard", "express"].includes(serviceType)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid parcel details"
    });
  }

  req.body.weightKg = Number(weightKg);
  req.body.destinationCity = destinationCity.trim();

  next();
};

module.exports = validateParcel;
