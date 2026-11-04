import express from "express";
import mongoose from "mongoose";
import User from "../models/User.js";
import Booking from "../models/Booking.js";

const router = express.Router();

// Require an authenticated customer and verify the account exists.
async function requireAuth(req, res, next) {
  try {
    if (!req.session?.userId) {
      return res.status(401).json({
        error: "Please log in to continue.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.session.userId)) {
      return res.status(401).json({
        error: "Invalid user session. Please log in again.",
      });
    }

    const user = await User.findById(req.session.userId);

    if (!user) {
      return res.status(401).json({
        error: "User not found. Please log in again.",
      });
    }

    req.currentUser = user;
    next();
  } catch (error) {
    console.error("Authentication middleware error:", error);

    return res.status(500).json({
      error: "Could not verify your account.",
    });
  }
}

// CREATE BOOKING
router.post("/", requireAuth, async (req, res) => {
  try {
    const {
      destinationName,
      departureDate,
      returnDate,
      travelers,
      tripStyle,
      customerName,
      customerEmail,
    } = req.body;

    // Validate destination name.
    if (typeof destinationName !== "string" || !destinationName.trim()) {
      return res.status(400).json({
        error: "A destination is required.",
      });
    }

    // Retrieve the authoritative destination from MongoDB.
    const destination = await mongoose.connection.db
      .collection("destinations")
      .findOne({
        name: destinationName.trim(),
      });

    if (!destination) {
      return res.status(404).json({
        error: "Destination not found.",
      });
    }

    // Validate the destination price stored in MongoDB.
    const numericPrice = Number(destination.priceFrom);

    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      console.error("Invalid destination price in database:", destination.name);

      return res.status(500).json({
        error: "Destination pricing is currently unavailable.",
      });
    }

    // Validate date format.
    if (
      typeof departureDate !== "string" ||
      typeof returnDate !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(departureDate) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(returnDate)
    ) {
      return res.status(400).json({
        error: "Valid departure and return dates are required.",
      });
    }

    const departure = new Date(`${departureDate}T00:00:00.000Z`);

    const returning = new Date(`${returnDate}T00:00:00.000Z`);

    if (
      Number.isNaN(departure.getTime()) ||
      Number.isNaN(returning.getTime()) ||
      departure.toISOString().slice(0, 10) !== departureDate ||
      returning.toISOString().slice(0, 10) !== returnDate
    ) {
      return res.status(400).json({
        error: "Invalid travel dates.",
      });
    }

    // Reject departure dates in the past.
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (departure < today) {
      return res.status(400).json({
        error: "Departure date cannot be in the past.",
      });
    }

    // Return date must be after departure date.
    if (returning <= departure) {
      return res.status(400).json({
        error: "Return date must be after departure date.",
      });
    }

    // Validate number of travelers.
    if (!["1", "2", "3", "4", "5+"].includes(String(travelers))) {
      return res.status(400).json({
        error: "Please select a valid number of travelers.",
      });
    }

    // Validate trip style.
    const allowedTripStyles = [
      "Guided tour",
      "Independent",
      "Independent travel",
      "Adventure",
      "Cultural experience",
      "Luxury",
      "Family trip",
      "Private custom trip",
    ];

    if (
      typeof tripStyle !== "string" ||
      !allowedTripStyles.includes(tripStyle)
    ) {
      return res.status(400).json({
        error: "Please select a valid trip style.",
      });
    }

    // Validate customer name.
    if (
      typeof customerName !== "string" ||
      customerName.trim().length < 2 ||
      customerName.trim().length > 100
    ) {
      return res.status(400).json({
        error: "Please provide a valid customer name.",
      });
    }

    // Validate customer email.
    if (
      typeof customerEmail !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())
    ) {
      return res.status(400).json({
        error: "Please provide a valid email address.",
      });
    }

    // Create booking using trusted destination data.
    const booking = await Booking.create({
      user: req.currentUser._id,

      destinationName: destination.name,
      destinationRegion: destination.region || "",
      landmark: destination.landmark || "",

      priceFrom: numericPrice,

      departureDate: departure,
      returnDate: returning,

      travelers: String(travelers),
      tripStyle,

      customerName: customerName.trim(),
      customerEmail: customerEmail.trim().toLowerCase(),
    });

    return res.status(201).json({
      message: "Booking request created successfully.",
      booking,
    });
  } catch (error) {
    console.error("Create booking error:", error);

    return res.status(500).json({
      error: "Could not create booking. Please try again.",
    });
  }
});

// GET BOOKINGS FOR THE CURRENT CUSTOMER
router.get("/", requireAuth, async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.currentUser._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      bookings,
    });
  } catch (error) {
    console.error("Fetch bookings error:", error);

    return res.status(500).json({
      error: "Could not retrieve your bookings.",
    });
  }
});

// CANCEL A PENDING BOOKING
router.patch("/:id/cancel", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        error: "Invalid booking ID.",
      });
    }

    const booking = await Booking.findOne({
      _id: id,
      user: req.currentUser._id,
    });

    if (!booking) {
      return res.status(404).json({
        error: "Booking not found.",
      });
    }

    if (booking.status !== "pending") {
      return res.status(400).json({
        error: "Only pending bookings can be cancelled.",
      });
    }

    booking.status = "cancelled";
    await booking.save();

    return res.status(200).json({
      message: "Booking cancelled successfully.",
      booking,
    });
  } catch (error) {
    console.error("Cancel booking error:", error);

    return res.status(500).json({
      error: "Could not cancel booking. Please try again.",
    });
  }
});

export default router;
