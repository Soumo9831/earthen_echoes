import express from "express";
import {
  addItemToCart,
  getCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  uploadCartProof,
} from "../controller/cart.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import upload from "../middleware/multer.js";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Add item to cart
router.post("/add", addItemToCart);

// Get user's cart
router.get("/", getCart);

// Update item quantity
router.put("/update", updateCartItem);

// Remove item from cart
router.delete("/remove/:productId", removeCartItem);

// Clear cart
router.delete("/clear", clearCart);

// Upload proof image for cart item
router.post("/upload-proof", upload.single("image"), uploadCartProof);

export default router;