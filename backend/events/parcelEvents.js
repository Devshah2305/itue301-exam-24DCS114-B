const EventEmitter = require("events");

// Create a custom EventEmitter class
class ParcelEventEmitter extends EventEmitter {}

// Create one shared event emitter instance
const parcelEvents = new ParcelEventEmitter();

module.exports = parcelEvents;