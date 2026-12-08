
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const hubRoutes = require("./routes/hubRoutes");
const parcelRoutes = require("./routes/parcelRoutes");
const requestLogger = require("./middleware/requestLogger");

const {
  notFound,
  errorHandler
} = require("./middleware/errorHandler");

dotenv.config();

require("./listeners/notificationListener");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");


const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(cors());
app.use(express.json());

app.use(requestLogger);


// Database connection
connectDB();

// API routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/hubs", hubRoutes);
app.use("/api/v1/parcels", parcelRoutes);

// Test route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "SwiftParcel API is running"
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is healthy"
  });
});

// Start server
const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

app.use(notFound);
app.use(errorHandler);