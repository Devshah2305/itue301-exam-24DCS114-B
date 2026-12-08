
const Hub = require("../models/Hub");
const cache = require("../config/cache");

// GET ALL OPERATIONAL HUBS
const getHubs = async (req, res) => {
  try {
    // Check whether hubs are already cached
    const cachedHubs = cache.get("operational_hubs");

    if (cachedHubs) {
      res.set("X-Cache", "HIT");

      return res.status(200).json({
        success: true,
        count: cachedHubs.length,
        hubs: cachedHubs
      });
    }

    // Fetch hubs from MongoDB
    const hubs = await Hub.find({ isOperational: true })
      .select("name city pincode isOperational")
      .sort({ city: 1 });

    // Store result for 60 seconds
    cache.set("operational_hubs", hubs);

    res.set("X-Cache", "MISS");

    return res.status(200).json({
      success: true,
      count: hubs.length,
      hubs
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve hubs"
    });
  }
};


// UPDATE HUB
const updateHub = async (req, res) => {
  try {
    const { name, city, pincode, isOperational } = req.body;

    const updates = {};

    if (name !== undefined) updates.name = name;
    if (city !== undefined) updates.city = city;
    if (pincode !== undefined) updates.pincode = pincode;
    if (isOperational !== undefined) {
      updates.isOperational = isOperational;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one field to update"
      });
    }

    const hub = await Hub.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: "Hub not found"
      });
    }
cache.del("operational_hubs");
    res.status(200).json({
      success: true,
      message: "Hub updated successfully",
      hub
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to update hub"
    });
  }
};

module.exports = {
  getHubs,
  updateHub
};
