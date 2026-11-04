import express from "express";
import mongoose from "mongoose";

import User from "../models/User.js";
import Booking from "../models/Booking.js";

const router = express.Router();

// Create a new session after successful authentication.
function createUserSession(req, userId) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) {
        reject(error);
        return;
      }

      req.session.userId = userId.toString();

      req.session.save((saveError) => {
        if (saveError) {
          reject(saveError);
          return;
        }

        resolve();
      });
    });
  });
}

// Invalidate all sessions belonging to a user.
// connect-mongo stores session data as serialized JSON strings.
async function invalidateUserSessions(userId) {
  const userIdString = userId.toString();

  const escapedUserId = userIdString.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const userSessionPattern = new RegExp(`"userId"\\s*:\\s*"${escapedUserId}"`);

  await mongoose.connection.collection("sessions").deleteMany({
    session: userSessionPattern,
  });
}

// Require an authenticated session.
async function requireAuth(req, res, next) {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Please log in to continue.",
      });
    }

    if (!mongoose.isValidObjectId(req.session.userId)) {
      return res.status(401).json({
        error: "Invalid session. Please log in again.",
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

// Return safe user information. Never return the password hash.
function publicUser(user) {
  return {
    id: user._id,
    username: user.username,
    fullName: user.fullName || "",
    email: user.email || "",
    avatarGender: user.avatarGender || null,
    createdAt: user.createdAt,
  };
}

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { username, password, avatarGender } = req.body;

    if (typeof username !== "string" || typeof password !== "string") {
      return res.status(400).json({
        error: "Username and password are required.",
      });
    }

    if (avatarGender !== "male" && avatarGender !== "female") {
      return res.status(400).json({
        error: "Please select a profile avatar.",
      });
    }

    const normalizedUsername = username.trim().toLowerCase();

    if (!/^[a-z0-9_]{3,30}$/.test(normalizedUsername)) {
      return res.status(400).json({
        error:
          "Username must be 3-30 characters and contain only letters, numbers, and underscores.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        error: "Password must contain at least 8 characters.",
      });
    }

    const existingUser = await User.findOne({
      username: normalizedUsername,
    });

    if (existingUser) {
      return res.status(409).json({
        error: "Username is already taken.",
      });
    }

    const user = await User.create({
      username: normalizedUsername,
      password,
      avatarGender,
    });

    await createUserSession(req, user._id);

    return res.status(201).json({
      message: "Account created successfully.",
      user: publicUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: "Username or email is already taken.",
      });
    }

    console.error("Registration error:", error);

    return res.status(500).json({
      error: "Registration failed. Please try again.",
    });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (
      typeof username !== "string" ||
      typeof password !== "string" ||
      !username.trim() ||
      !password
    ) {
      return res.status(400).json({
        error: "Username and password are required.",
      });
    }

    const normalizedUsername = username.trim().toLowerCase();

    const user = await User.findOne({
      username: normalizedUsername,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        error: "Invalid username or password.",
      });
    }

    const passwordMatches = await user.comparePassword(password);

    if (!passwordMatches) {
      return res.status(401).json({
        error: "Invalid username or password.",
      });
    }

    await createUserSession(req, user._id);

    return res.status(200).json({
      message: "Login successful.",
      user: publicUser(user),
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      error: "Login failed. Please try again.",
    });
  }
});

// CHECK CURRENT USER / PROFILE
router.get("/me", requireAuth, (req, res) => {
  return res.status(200).json({
    user: publicUser(req.currentUser),
  });
});

// UPDATE PROFILE
router.patch("/profile", requireAuth, async (req, res) => {
  try {
    const { fullName, email } = req.body;

    if (typeof fullName !== "string" || typeof email !== "string") {
      return res.status(400).json({
        error: "Full name and email are required.",
      });
    }

    const normalizedFullName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedFullName || normalizedFullName.length > 100) {
      return res.status(400).json({
        error: "Full name must contain 1-100 characters.",
      });
    }

    if (
      normalizedEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return res.status(400).json({
        error: "Please enter a valid email address.",
      });
    }

    const existingEmail = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.currentUser._id },
    });

    if (existingEmail) {
      return res.status(409).json({
        error: "This email address is already associated with another account.",
      });
    }

    req.currentUser.fullName = normalizedFullName;
    req.currentUser.email = normalizedEmail;

    await req.currentUser.save();

    return res.status(200).json({
      message: "Profile updated successfully.",
      user: publicUser(req.currentUser),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: "This email address is already in use.",
      });
    }

    console.error("Profile update error:", error);

    return res.status(500).json({
      error: "Could not update your profile.",
    });
  }
});

// CHANGE PASSWORD
router.patch("/password", requireAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      !currentPassword ||
      !newPassword
    ) {
      return res.status(400).json({
        error: "Current password and new password are required.",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        error: "New password must contain at least 8 characters.",
      });
    }

    const user = await User.findById(req.currentUser._id).select("+password");

    if (!user) {
      return res.status(404).json({
        error: "User not found.",
      });
    }

    const passwordMatches = await user.comparePassword(currentPassword);

    if (!passwordMatches) {
      return res.status(401).json({
        error: "Your current password is incorrect.",
      });
    }

    user.password = newPassword;
    await user.save();

    // Invalidate all sessions, including sessions on other devices.
    await invalidateUserSessions(user._id);

    return req.session.destroy((error) => {
      if (error) {
        console.error(
          "Session destruction error after password change:",
          error,
        );
      }

      res.clearCookie("travel.sid");

      return res.status(200).json({
        message: "Password changed successfully. Please log in again.",
      });
    });
  } catch (error) {
    console.error("Password update error:", error);

    return res.status(500).json({
      error: "Could not change your password.",
    });
  }
});

// DELETE ACCOUNT
router.delete("/account", requireAuth, async (req, res) => {
  try {
    const { password } = req.body;

    if (typeof password !== "string" || !password) {
      return res.status(400).json({
        error: "Please enter your current password.",
      });
    }

    const user = await User.findById(req.currentUser._id).select("+password");

    if (!user) {
      return res.status(404).json({
        error: "User not found.",
      });
    }

    const passwordMatches = await user.comparePassword(password);

    if (!passwordMatches) {
      return res.status(401).json({
        error: "Your password is incorrect.",
      });
    }

    // Delete all bookings belonging to this user.
    await Booking.deleteMany({
      user: user._id,
    });

    // Delete the account.
    await User.deleteOne({
      _id: user._id,
    });

    // Invalidate every session belonging to this user.
    await invalidateUserSessions(user._id);

    return req.session.destroy((error) => {
      if (error) {
        console.error(
          "Session destruction error after account deletion:",
          error,
        );
      }

      res.clearCookie("travel.sid");

      return res.status(200).json({
        message: "Your account has been deleted successfully.",
      });
    });
  } catch (error) {
    console.error("Account deletion error:", error);

    return res.status(500).json({
      error: "Could not delete your account. Please try again.",
    });
  }
});

// LOGOUT
router.post("/logout", (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      console.error("Logout error:", error);

      return res.status(500).json({
        error: "Logout failed.",
      });
    }

    res.clearCookie("travel.sid");

    return res.status(200).json({
      message: "Logout successful.",
    });
  });
});

export default router;
