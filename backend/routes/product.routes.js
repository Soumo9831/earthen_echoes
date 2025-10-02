import express from "express";
import {
  getAllProductsFull,
  getAllProductsLite,
  getProductById,
  createProduct,
  deleteProduct,
  updateProduct
} from "../controller/product.controller.js";
import upload from "../middleware/multer.js";

const router = express.Router();

router.get("/products", getAllProductsLite);
router.get("/products/full", getAllProductsFull);
router.get("/products/:id", getProductById);
router.post("/products", upload.single("image"), createProduct);
router.put("/products/:id", upload.single("image"), updateProduct);
router.delete("/products/:id", deleteProduct);

export default router;