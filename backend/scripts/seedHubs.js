
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Hub = require("../models/Hub");

const seedHubs = async () => {
  try {
    await connectDB();

    const sampleHubs = [
      {
        name: "Ahmedabad Central Hub",
        city: "Ahmedabad",
        pincode: "380001",
        isOperational: true
      },
      {
        name: "Vadodara Distribution Hub",
        city: "Vadodara",
        pincode: "390001",
        isOperational: true
      },
      {
        name: "Surat Regional Hub",
        city: "Surat",
        pincode: "395003",
        isOperational: false
      }
    ];

    for (const hubData of sampleHubs) {
      await Hub.findOneAndUpdate(
        { pincode: hubData.pincode },
        hubData,
        { upsert: true, new: true, runValidators: true }
      );
    }

    console.log("Three sample hubs seeded successfully");
  } catch (error) {
    console.error("Hub seeding failed:", error.message);
  } finally {
    await mongoose.connection.close();
  }
};

seedHubs();
