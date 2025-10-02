import mongoose from "mongoose";

// ----- Variants -----
const variantSchema = new mongoose.Schema({
  id: { type: Number, required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true }
});

// ----- Artisan Impact -----
const artisanImpactSchema = new mongoose.Schema({
  familiesSupported: Number,
  treesPlanted: Number
});

// ----- Artisan -----
const artisanSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },
  region: { type: String, required: true }, // From smaller schema
  avatar: { type: String, required: true },
  experience: Number,
  awards: Number,
  productsCount: Number,
  rating: Number,
  reviewCount: Number,
  story: String,
  technique: String,
  impact: artisanImpactSchema
});

// ----- Technique -----
const materialSchema = new mongoose.Schema({
  name: String,
  origin: String
});

const stepSchema = new mongoose.Schema({
  title: String,
  duration: String,
  description: String,
  tips: String,
  image: String
});

const techniqueSchema = new mongoose.Schema({
  description: String,
  timeRequired: String,
  skillLevel: String,
  heritage: String,
  materials: [materialSchema],
  steps: [stepSchema],
  culturalContext: String
});

// ----- Specifications -----
const specificationsSchema = new mongoose.Schema({
  dimensions: {
    length: String,
    width: String,
    height: String
  },
  weight: String,
  materials: {
    primary: String,
    secondary: String
  },
  finish: String,
  colorVariations: String,
  care: {
    cleaning: String,
    storage: String,
    maintenance: String
  },
  durability: String,
  origin: {
    region: String,
    tradition: String
  },
  certification: String,
  artisanCode: String
});

// ----- Styling Ideas (Inspiration) -----
const inspirationProductSchema = new mongoose.Schema({
  name: String,
  price: Number
});

const inspirationSchema = new mongoose.Schema({
  title: String,
  category: String,
  style: String,
  roomSize: String,
  image: String,
  description: String,
  detailedDescription: String,
  products: [inspirationProductSchema]
});

// ----- Reviews -----
const reviewSchema = new mongoose.Schema({
  name: String,
  avatar: String,
  rating: Number,
  date: String,
  title: String,
  content: String,
  culturalInsight: String,
  verified: Boolean,
  helpful: Number,
  photos: [String]
});

// ----- Main Product Schema -----
const productSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true }, // Custom product ID
    name: { type: String, required: true },
    traditionalName: String,
    price: { type: Number, required: true },
    originalPrice: Number,
    discount: Number,
    rating: { type: Number, required: true },
    reviewCount: { type: Number, required: true, default: 0 },
    image: { type: String, required: true }, // Main image (thumbnail)
    images: [String], // Additional images
    inStock: { type: Boolean, default: true },
    no_of_products: { type: Number, required: true, default: 1 }, // Stock available
    isNew: { type: Boolean, default: false },
    isAuthentic: { type: Boolean, default: true },
    isWishlisted: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    creationTime: { type: String, required: true },
    craftTradition: { type: String, required: true },
    culturalSignificance: String,
    culturalContext: { type: String, required: true },
    certifications: [{ type: String }],
    variants: [variantSchema],
    artisan: artisanSchema,
    technique: techniqueSchema,
    specifications: specificationsSchema,
    inspirations: [inspirationSchema],
    reviews: [reviewSchema]
  },
  { timestamps: true, strict: false } // Allow extra fields dynamically
);

// Export model (avoid recompilation issues in dev)
const Product = mongoose.models.Product || mongoose.model("Product", productSchema);

export default Product;