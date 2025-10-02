import express from "express";
import {
  createUser,
  loginUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser
} from "../controller/user.controller.js"; // Adjust path as needed

const router = express.Router();

// Create a new user (sign-up)
router.post("/users", createUser);

// Login user
router.post("/users/login", loginUser);

// Get all users
router.get("/users", getAllUsers);

// Get a single user by MongoDB _id
router.get("/users/:id", getUserById);

// Update a user by MongoDB _id
router.put("/users/:id", updateUser);

// Delete a user by MongoDB _id
router.delete("/users/:id", deleteUser);

export default router;