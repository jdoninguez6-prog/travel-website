import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    destinationName: {
      type: String,
      required: true,
      trim: true,
    },

    destinationRegion: {
      type: String,
      default: "",
    },

    landmark: {
      type: String,
      default: "",
    },

    priceFrom: {
      type: Number,
      required: true,
      min: 0,
    },

    departureDate: {
      type: Date,
      required: true,
    },

    returnDate: {
      type: Date,
      required: true,
    },

    travelers: {
      type: String,
      required: true,
      enum: ["1", "2", "3", "4", "5+"],
    },

    tripStyle: {
      type: String,
      required: true,
      enum: ["Guided tour", "Independent", "Independent travel", "Adventure", "Cultural experience", "Luxury", "Family trip", "Private custom trip"],
    },

    customerName: {
      type: String,
      required: true,
      trim: true,
    },

    customerEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  },
);

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;


