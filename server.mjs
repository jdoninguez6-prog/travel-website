import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import session from "express-session";
import MongoStore from "connect-mongo";
import { rateLimit } from "express-rate-limit";

import authRoutes from "./routes/auth.js";
import bookingRoutes from "./routes/bookings.js";

const app = express();

const PORT = process.env.PORT || 3001;
const MONGODB_URI = process.env.MONGODB_URI;
const SESSION_SECRET = process.env.SESSION_SECRET;

const SESSION_MAX_AGE = 1000 * 60 * 60 * 24 * 7;

// Validate environment variables
if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI in .env file.");
  process.exit(1);
}

if (!SESSION_SECRET) {
  console.error("Missing SESSION_SECRET in .env file.");
  process.exit(1);
}

// General middleware
app.use(express.json());

// Session configuration
app.use(
  session({
    name: "travel.sid",
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: MONGODB_URI,
      collectionName: "sessions",
      ttl: SESSION_MAX_AGE / 1000,
    }),
    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: SESSION_MAX_AGE,
    },
  }),
);

// CSRF protection: validate origins for state-changing API requests
const allowedOrigins = new Set([
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://localhost:5176",
]);

app.use("/api", (req, res, next) => {
  console.log("ORIGIN MIDDLEWARE REACHED:", {
    method: req.method,
    path: req.originalUrl,
    origin: req.get("Origin"),
  });

  const safeMethods = ["GET", "HEAD", "OPTIONS"];

  if (safeMethods.includes(req.method)) {
    return next();
  }

  const origin = req.get("Origin");

  if (!origin || !allowedOrigins.has(origin)) {
    console.log("ORIGIN REJECTED:", origin);

    return res.status(403).json({
      error: "Request origin not allowed.",
    });
  }

  console.log("ORIGIN ACCEPTED:", origin);
  next();
});

// Login rate limiter
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    error: "Too many login attempts. Please try again in 15 minutes.",
  },
});

// Registration rate limiter
const registrationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    error: "Too many registration attempts. Please try again later.",
  },
});

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Travel API is running",
    database:
      mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

// Authentication routes
app.use("/api/auth/login", loginLimiter);
app.use("/api/auth/register", registrationLimiter);
app.use("/api/auth", authRoutes);

// Booking routes
app.use("/api/bookings", bookingRoutes);

// Destinations API
app.get("/api/destinations", async (req, res) => {
  try {
    const destinations = await mongoose.connection.db
      .collection("destinations")
      .find({})
      .toArray();

    return res.status(200).json({
      destinations,
      count: destinations.length,
    });
  } catch (error) {
    console.error("Error fetching destinations:", error);

    return res.status(500).json({
      error: "Could not retrieve destinations.",
    });
  }
});

// Start server
async function startServer() {
  try {
    await mongoose.connect(MONGODB_URI);

    console.log("Connected to MongoDB using Mongoose");

    app.listen(PORT, () => {
      console.log(`Travel API running at http://localhost:${PORT}`);
      console.log("Authentication routes: /api/auth");
      console.log("Destinations API: /api/destinations");
      console.log("Booking API: /api/bookings");
      console.log("Login rate limiting: enabled");
      console.log("Registration rate limiting: enabled");
      console.log("Origin protection: enabled");
    });
  } catch (error) {
    console.error("Server startup error:", error);
    process.exit(1);
  }
}

startServer();
