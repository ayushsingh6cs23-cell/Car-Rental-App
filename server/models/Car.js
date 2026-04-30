const mongoose = require('mongoose');

const carSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true },
    pricePerDay: { type: Number, required: true, min: 0 },
    fuelType: { type: String, required: true, trim: true },
    transmission: { type: String, required: true, trim: true },
    seats: { type: Number, required: true, min: 1 },
    isAvailable: { type: Boolean, default: true },
    imageUrl: { type: String, required: true, trim: true },
    type: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Car', carSchema);
