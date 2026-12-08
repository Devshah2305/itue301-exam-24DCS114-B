const parcelEvents = require("../events/parcelEvents");

// Listen for parcel booking events
parcelEvents.on("parcel-booked", async (data) => {
  const startTime = new Date();

  try {
    console.log(
      `[NOTIFY] start | Tracking ID: ${data.trackingId} | Time: ${startTime.toLocaleTimeString()}`
    );

    // Simulate SMS notification taking 2 seconds
    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(
      `[NOTIFY] done | SMS sent to: ${data.email} | Tracking ID: ${data.trackingId} | Time: ${new Date().toLocaleTimeString()}`
    );
  } catch (error) {
    console.error("[NOTIFY] Failed:", error.message);
  }
});

console.log("Parcel notification listener registered");