import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const ManageProducts = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    price: "",
    rating: "",
    reviewCount: "0",
    image: null,
    inStock: true,
    no_of_products: "1",
    creationTime: "",
    craftTradition: "",
    culturalContext: "",
    artisan: {
      name: "",
      location: "",
      region: "",
      avatar: ""
    }
  });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [imagePreview, setImagePreview] = useState(null);

  // Check admin authentication (optional, kept for UI consistency)
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user || user.role !== "admin") {
      navigate("/");
    }
  }, [navigate]);

  // Fetch all products (lite version)
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/products");
        setProducts(response.data);
        setError("");
      } catch (err) {
        console.error("Fetch products error:", err.response?.data);
        setError(err.response?.data?.message || "Failed to fetch products");
      }
    };
    fetchProducts();
  }, []);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    if (name === "image") {
      const file = files[0];
      setFormData((prev) => ({ ...prev, image: file }));
      if (file) {
        setImagePreview(URL.createObjectURL(file));
      } else {
        setImagePreview(null);
      }
    } else if (name.startsWith("artisan.")) {
      const field = name.split(".")[1];
      setFormData((prev) => ({
        ...prev,
        artisan: { ...prev.artisan, [field]: value }
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === "checkbox" ? checked : value
      }));
    }
  };

  // Handle form submission (create or update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    const formDataToSend = new FormData();
    formDataToSend.append("id", formData.id);
    formDataToSend.append("name", formData.name);
    formDataToSend.append("price", parseFloat(formData.price));
    formDataToSend.append("rating", parseFloat(formData.rating));
    formDataToSend.append("reviewCount", parseInt(formData.reviewCount));
    if (formData.image) {
      formDataToSend.append("image", formData.image);
    }
    formDataToSend.append("inStock", formData.inStock);
    formDataToSend.append("no_of_products", parseInt(formData.no_of_products));
    formDataToSend.append("creationTime", formData.creationTime);
    formDataToSend.append("craftTradition", formData.craftTradition);
    formDataToSend.append("culturalContext", formData.culturalContext);
    formDataToSend.append("artisan", JSON.stringify(formData.artisan));

    try {
      if (editingId) {
        // Update product
        const response = await axios.put(
          `http://localhost:5000/api/products/${editingId}`,
          formDataToSend,
          {
            headers: { "Content-Type": "multipart/form-data" }
          }
        );
        setProducts(products.map((p) => (p.id === editingId ? response.data.product : p)));
        setSuccess("Product updated successfully");
      } else {
        // Create product
        const response = await axios.post("http://localhost:5000/api/products", formDataToSend, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        setProducts([...products, response.data.product]);
        setSuccess("Product created successfully");
      }
      // Reset form
      setFormData({
        id: "",
        name: "",
        price: "",
        rating: "",
        reviewCount: "0",
        image: null,
        inStock: true,
        no_of_products: "1",
        creationTime: "",
        craftTradition: "",
        culturalContext: "",
        artisan: {
          name: "",
          location: "",
          region: "",
          avatar: ""
        }
      });
      setEditingId(null);
      setImagePreview(null);
    } catch (err) {
      console.error("Product operation error:", err.response?.data);
      setError(err.response?.data?.message || "Failed to save product");
    }
  };

  // Handle edit button click
  const handleEdit = async (product) => {
    try {
      const response = await axios.get(`http://localhost:5000/api/products/${product.id}`);
      const p = response.data;
      setFormData({
        id: p.id,
        name: p.name,
        price: p.price.toString(),
        rating: p.rating.toString(),
        reviewCount: p.reviewCount.toString(),
        image: null,
        inStock: p.inStock,
        no_of_products: p.no_of_products.toString(),
        creationTime: p.creationTime,
        craftTradition: p.craftTradition,
        culturalContext: p.culturalContext,
        artisan: {
          name: p.artisan.name || "",
          location: p.artisan.location || "",
          region: p.artisan.region || "",
          avatar: p.artisan.avatar || ""
        }
      });
      setImagePreview(`http://localhost:5000${p.image}`);
      setEditingId(p.id);
      setError("");
      setSuccess("");
    } catch (err) {
      console.error("Fetch product error:", err.response?.data);
      setError(err.response?.data?.message || "Failed to fetch product details");
    }
  };

  // Handle delete button click
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await axios.delete(`http://localhost:5000/api/products/${id}`);
        setProducts(products.filter((p) => p.id !== id));
        setSuccess("Product deleted successfully");
        setError("");
      } catch (err) {
        console.error("Delete product error:", err.response?.data);
        setError(err.response?.data?.message || "Failed to delete product");
      }
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-4xl">
        <h2 className="text-2xl font-heading font-bold text-center text-foreground mb-6">
          Manage Products
        </h2>
        {error && <p className="text-center text-red-500 mb-4">{error}</p>}
        {success && <p className="text-center text-green-500 mb-4">{success}</p>}

        {/* Product Creation/Update Form */}
        <form onSubmit={handleSubmit} className="mb-8" encType="multipart/form-data">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="id" className="block text-sm font-medium text-foreground/80 mb-2">
                Product ID
              </label>
              <input
                type="text"
                id="id"
                name="id"
                value={formData.id}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Enter unique product ID"
                required
                disabled={editingId !== null}
              />
            </div>
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-foreground/80 mb-2">
                Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Enter product name"
                required
              />
            </div>
            <div>
              <label htmlFor="price" className="block text-sm font-medium text-foreground/80 mb-2">
                Price
              </label>
              <input
                type="number"
                id="price"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Enter price"
                required
                min="0"
                step="0.01"
              />
            </div>
            <div>
              <label htmlFor="rating" className="block text-sm font-medium text-foreground/80 mb-2">
                Rating
              </label>
              <input
                type="number"
                id="rating"
                name="rating"
                value={formData.rating}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Enter rating (0-5)"
                required
                min="0"
                max="5"
                step="0.1"
              />
            </div>
            <div>
              <label htmlFor="reviewCount" className="block text-sm font-medium text-foreground/80 mb-2">
                Review Count
              </label>
              <input
                type="number"
                id="reviewCount"
                name="reviewCount"
                value={formData.reviewCount}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Enter review count"
                required
                min="0"
              />
            </div>
            <div>
              <label htmlFor="image" className="block text-sm font-medium text-foreground/80 mb-2">
                Product Image
              </label>
              <input
                type="file"
                id="image"
                name="image"
                accept="image/*"
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                required={!editingId}
              />
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="mt-2 w-32 h-32 object-cover rounded"
                />
              )}
            </div>
            <div>
              <label htmlFor="no_of_products" className="block text-sm font-medium text-foreground/80 mb-2">
                Stock Quantity
              </label>
              <input
                type="number"
                id="no_of_products"
                name="no_of_products"
                value={formData.no_of_products}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Enter stock quantity"
                required
                min="0"
              />
            </div>
            <div>
              <label htmlFor="creationTime" className="block text-sm font-medium text-foreground/80 mb-2">
                Creation Time
              </label>
              <input
                type="text"
                id="creationTime"
                name="creationTime"
                value={formData.creationTime}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Enter creation time (e.g., 2 weeks)"
                required
              />
            </div>
            <div>
              <label htmlFor="craftTradition" className="block text-sm font-medium text-foreground/80 mb-2">
                Craft Tradition
              </label>
              <input
                type="text"
                id="craftTradition"
                name="craftTradition"
                value={formData.craftTradition}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Enter craft tradition"
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="culturalContext" className="block text-sm font-medium text-foreground/80 mb-2">
                Cultural Context
              </label>
              <textarea
                id="culturalContext"
                name="culturalContext"
                value={formData.culturalContext}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Enter cultural context"
                rows="4"
                required
              />
            </div>
            <div>
              <label htmlFor="artisan.name" className="block text-sm font-medium text-foreground/80 mb-2">
                Artisan Name
              </label>
              <input
                type="text"
                id="artisan.name"
                name="artisan.name"
                value={formData.artisan.name}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Enter artisan name"
                required
              />
            </div>
            <div>
              <label htmlFor="artisan.location" className="block text-sm font-medium text-foreground/80 mb-2">
                Artisan Location
              </label>
              <input
                type="text"
                id="artisan.location"
                name="artisan.location"
                value={formData.artisan.location}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Enter artisan location"
                required
              />
            </div>
            <div>
              <label htmlFor="artisan.region" className="block text-sm font-medium text-foreground/80 mb-2">
                Artisan Region
              </label>
              <input
                type="text"
                id="artisan.region"
                name="artisan.region"
                value={formData.artisan.region}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Enter artisan region"
                required
              />
            </div>
            <div>
              <label htmlFor="artisan.avatar" className="block text-sm font-medium text-foreground/80 mb-2">
                Artisan Avatar URL
              </label>
              <input
                type="text"
                id="artisan.avatar"
                name="artisan.avatar"
                value={formData.artisan.avatar}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Enter artisan avatar URL"
                required
              />
            </div>
            <div>
              <label className="flex items-center text-sm font-medium text-foreground/80 mb-2">
                <input
                  type="checkbox"
                  name="inStock"
                  checked={formData.inStock}
                  onChange={handleInputChange}
                  className="mr-2"
                />
                In Stock
              </label>
            </div>
          </div>
          <button
            type="submit"
            className="w-full bg-primary text-background py-3 rounded-lg hover:bg-primary/90 transition-colors duration-200 font-semibold mt-4"
          >
            {editingId ? "Update Product" : "Create Product"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setFormData({
                  id: "",
                  name: "",
                  price: "",
                  rating: "",
                  reviewCount: "0",
                  image: null,
                  inStock: true,
                  no_of_products: "1",
                  creationTime: "",
                  craftTradition: "",
                  culturalContext: "",
                  artisan: {
                    name: "",
                    location: "",
                    region: "",
                    avatar: ""
                  }
                });
                setEditingId(null);
                setImagePreview(null);
              }}
              className="w-full bg-gray-500 text-background py-3 rounded-lg hover:bg-gray-600 transition-colors duration-200 font-semibold mt-2"
            >
              Cancel Edit
            </button>
          )}
        </form>

        {/* Product List */}
        <h3 className="text-xl font-heading font-bold text-foreground mb-4">Product List</h3>
        {products.length === 0 ? (
          <p className="text-center text-foreground/60">No products found</p>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {products.map((product) => (
              <div
                key={product.id}
                className="flex items-center justify-between bg-background/10 p-4 rounded-lg border border-foreground/20"
              >
                <div className="flex items-center space-x-4">
                  <img
                    src={`http://localhost:5000${product.image}`}
                    alt={product.name}
                    className="w-16 h-16 object-cover rounded"
                    onError={(e) => (e.target.src = "https://via.placeholder.com/64")}
                  />
                  <div>
                    <h4 className="text-lg font-semibold text-foreground">{product.name}</h4>
                    <p className="text-sm text-foreground/80">ID: {product.id}</p>
                    <p className="text-sm text-foreground/80">Price: ${product.price}</p>
                    <p className="text-sm text-foreground/80">Rating: {product.rating} ({product.reviewCount} reviews)</p>
                    <p className="text-sm text-foreground/80">
                      Stock: {product.no_of_products} ({product.inStock ? "In Stock" : "Out of Stock"})
                    </p>
                    <p className="text-sm text-foreground/80">Craft: {product.craftTradition}</p>
                    <p className="text-sm text-foreground/80">Artisan: {product.artisan.name}</p>
                  </div>
                </div>
                <div className="space-x-2">
                  <button
                    onClick={() => handleEdit(product)}
                    className="bg-blue-500 text-background px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(product.id)}
                    className="bg-red-500 text-background px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageProducts;