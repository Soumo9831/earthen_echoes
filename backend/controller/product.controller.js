import Product from "../model/product.model.js";

const getAllProductsFull = async (req, res) => {
  try {
    const products = await Product.find({});
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: "Error fetching all products", error: error.message });
  }
};

const getAllProductsLite = async (req, res) => {
  try {
    const products = await Product.find({}, {
      id: 1,
      image: 1,
      name: 1,
      price: 1,
      originalPrice: 1,
      rating: 1,
      reviewCount: 1,
      creationTime: 1,
      craftTradition: 1,
      culturalContext: 1,
      isWishlisted: 1,
      isNew: 1,
      isFeatured: 1,
      certifications: 1,
      no_of_products: 1,
      artisan: 1
    });
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: "Error fetching lite products", error: error.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findOne({ id });
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ message: "Error fetching product", error: error.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const { id, name, price, rating, reviewCount, inStock, no_of_products, creationTime, craftTradition, culturalContext, artisan } = req.body;
    if (!req.file) {
      return res.status(400).json({ message: "Image file is required" });
    }
    const image = `/Uploads/${req.file.filename}`;
    const productData = {
      id,
      name,
      price: parseFloat(price),
      rating: parseFloat(rating),
      reviewCount: parseInt(reviewCount),
      image,
      inStock: inStock === "true" || inStock === true,
      no_of_products: parseInt(no_of_products),
      creationTime,
      craftTradition,
      culturalContext,
      artisan: typeof artisan === "string" ? JSON.parse(artisan) : artisan
    };
    const newProduct = new Product(productData);
    await newProduct.save();
    res.status(201).json({ message: "Product created successfully", product: newProduct });
  } catch (error) {
    console.error("Create product error:", error);
    res.status(400).json({ message: "Error creating product", error: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedProduct = await Product.findOneAndDelete({ id });
    if (!deletedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(200).json({ message: "Product deleted successfully", product: deletedProduct });
  } catch (error) {
    res.status(500).json({ message: "Error deleting product", error: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, rating, reviewCount, inStock, no_of_products, creationTime, craftTradition, culturalContext, artisan } = req.body;
    const productData = {
      name,
      price: parseFloat(price),
      rating: parseFloat(rating),
      reviewCount: parseInt(reviewCount),
      image: req.file ? `/Uploads/${req.file.filename}` : undefined,
      inStock: inStock === "true" || inStock === true,
      no_of_products: parseInt(no_of_products),
      creationTime,
      craftTradition,
      culturalContext,
      artisan: typeof artisan === "string" ? JSON.parse(artisan) : artisan
    };
    if (!req.file) {
      delete productData.image; // Don't overwrite image if no new file is uploaded
    }
    const updatedProduct = await Product.findOneAndUpdate({ id }, productData, { new: true, runValidators: true });
    if (!updatedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(200).json({ message: "Product updated successfully", product: updatedProduct });
  } catch (error) {
    console.error("Update product error:", error);
    res.status(400).json({ message: "Error updating product", error: error.message });
  }
};

export {
  getAllProductsFull,
  getAllProductsLite,
  getProductById,
  createProduct,
  deleteProduct,
  updateProduct
};