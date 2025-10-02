import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '../../components/ui/Header';
import { isAuthenticated } from '../../utils/auth.jsx';
import ProductImageGallery from './components/ProductImageGallery';
import ProductInfo from './components/ProductInfo';
import ArtisanStory from './components/ArtisanStory';
import CraftTechnique from './components/CraftTechnique';
import ProductSpecifications from './components/ProductSpecifications';
import StylingInspiration from './components/StylingInspiration';
import CustomerReviews from './components/CustomerReviews';
import RelatedProducts from './components/RelatedProducts';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([
    {
      name: "Aisha Khan",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face",
      rating: 5,
      date: "2025-08-20",
      title: "Exquisite Craftsmanship",
      content: "This product is a masterpiece! The attention to detail and quality of materials make it a standout piece in my home. Highly recommend!",
      culturalInsight: "Learning about the artisan's heritage made this purchase so special. It feels like owning a piece of history.",
      verified: true,
      helpful: 15,
      photos: ["https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=200&h=200&fit=crop"]
    },
    {
      name: "Rahul Sharma",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
      rating: 4,
      date: "2025-08-15",
      title: "Beautiful but Delicate",
      content: "The item is stunning and adds elegance to my space. It requires careful handling, but the beauty is worth it.",
      culturalInsight: "The cultural context provided really deepened my appreciation for the craft.",
      verified: true,
      helpful: 10,
      photos: []
    },
    {
      name: "Priya Patel",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
      rating: 5,
      date: "2025-08-10",
      title: "A True Heirloom",
      content: "This is more than just a product; it’s a work of art. The colors and patterns are vibrant, and it’s become the focal point of my room.",
      verified: true,
      helpful: 8,
      photos: ["https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=200&h=200&fit=crop"]
    }
  ]);
  const [newReview, setNewReview] = useState({
    name: '',
    rating: 0,
    title: '',
    content: '',
    culturalInsight: '',
    photos: []
  });
  const [relatedProducts, setRelatedProducts] = useState([]);

  const BASE_URL = 'http://localhost:5000';

  // Fetch product details
  useEffect(() => {
    const fetchProduct = async () => {
      setIsLoading(true);
      setError('');
      try {
        const response = await fetch(`${BASE_URL}/api/products/${id}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        console.log('Fetched product:', data);
        setProduct({
          id: data.id,
          name: data.name,
          price: data.price,
          originalPrice: data.originalPrice || undefined,
          rating: data.rating || 0,
          reviewCount: data.reviewCount || 0,
          image: data.image ? `${BASE_URL}${data.image}` : 'https://via.placeholder.com/300x200',
          images: data.images?.length > 0 
            ? data.images.map(img => `${BASE_URL}${img}`) 
            : [data.image ? `${BASE_URL}${data.image}` : 'https://via.placeholder.com/300x200'],
          inStock: data.inStock,
          no_of_products: data.no_of_products,
          isNew: data.isNew || false,
          isWishlisted: data.isWishlisted || false,
          isFeatured: data.isFeatured || false,
          creationTime: data.creationTime || 'Unknown',
          craftTradition: data.craftTradition || data.name.split(' ')[0],
          culturalSignificance: data.culturalSignificance || '',
          culturalContext: data.culturalContext || 'No cultural context provided',
          certifications: data.certifications || [],
          variants: data.variants || [],
          artisan: {
            name: data.artisan?.name || 'Unknown Artisan',
            location: data.artisan?.location || 'Unknown Location',
            region: data.artisan?.region || 'Unknown Region',
            avatar: data.artisan?.avatar ? `${BASE_URL}${data.artisan.avatar}` : 'https://via.placeholder.com/50',
            experience: data.artisan?.experience || 0,
            awards: data.artisan?.awards || 0,
            productsCount: data.artisan?.productsCount || 0,
            rating: data.artisan?.rating || 0,
            reviewCount: data.artisan?.reviewCount || 0,
            story: data.artisan?.story || 'No story provided',
            technique: data.artisan?.technique || 'Traditional craftsmanship',
            impact: data.artisan?.impact || { familiesSupported: 0, treesPlanted: 0 }
          },
          technique: data.technique || {
            description: 'Traditional craftsmanship',
            timeRequired: 'Unknown',
            skillLevel: 'Skilled',
            heritage: 'Traditional',
            materials: [],
            steps: [],
            culturalContext: 'No additional context provided'
          },
          specifications: data.specifications || {
            dimensions: { length: '', width: '', height: '' },
            weight: '',
            materials: { primary: '', secondary: '' },
            finish: '',
            colorVariations: '',
            care: { cleaning: '', storage: '', maintenance: '' },
            durability: '',
            origin: { region: '', tradition: '' },
            certification: '',
            artisanCode: ''
          },
          inspirations: data.inspirations || [],
          reviews: data.reviews || []
        });
      } catch (error) {
        console.error('Error fetching product:', error);
        setError(`Failed to load product details: ${error.message}`);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // Fetch related products
  useEffect(() => {
    const fetchRelatedProducts = async () => {
      try {
        const response = await fetch(`${BASE_URL}/api/products`);
        if (!response.ok) {
          throw new Error('Failed to fetch related products');
        }
        const data = await response.json();
        const mappedRelated = data
          .filter(p => p.id !== id)
          .slice(0, 4)
          .map(p => ({
            id: p.id,
            name: p.name,
            artisan: p.artisan?.name || 'Unknown Artisan',
            price: p.price,
            originalPrice: p.originalPrice || undefined,
            rating: p.rating || 0,
            reviewCount: p.reviewCount || 0,
            image: p.image ? `${BASE_URL}${p.image}` : 'https://via.placeholder.com/400x400',
            culturalTag: p.craftTradition || 'Traditional Craft',
            inStock: p.inStock,
            isNew: p.isNew || false,
            isAuthentic: true
          }));
        setRelatedProducts(mappedRelated);
      } catch (error) {
        console.error('Error fetching related products:', error);
      }
    };
    fetchRelatedProducts();
  }, [id]);

  // Handle add to cart
  const addToCart = async (variantId, quantity) => {
    console.log('Add to Cart clicked, productId:', id, 'variantId:', variantId, 'quantity:', quantity);
    if (!isAuthenticated()) {
      console.log('Not authenticated, redirecting to login');
      navigate('/');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      console.log('Token:', token);
      const payload = variantId ? { productId: id, variantId, quantity } : { productId: id, quantity };
      console.log('Sending POST /api/cart/add with:', payload);
      const response = await axios.post(
        `${BASE_URL}/api/cart/add`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log('Add to cart response:', response.data);
      setError('');
      navigate('/cart');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to add to cart';
      console.error('Add to cart error:', err);
      setError(errorMessage);
    }
  };

  // Handle review submission
  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!newReview.name || !newReview.rating || !newReview.title || !newReview.content) {
      setError('Please fill in all required fields');
      return;
    }
    const review = {
      name: newReview.name,
      avatar: 'https://via.placeholder.com/100',
      rating: parseInt(newReview.rating),
      date: new Date().toISOString().split('T')[0],
      title: newReview.title,
      content: newReview.content,
      culturalInsight: newReview.culturalInsight || '',
      verified: false,
      helpful: 0,
      photos: newReview.photos
    };
    setReviews(prev => [review, ...prev]);
    setNewReview({
      name: '',
      rating: 0,
      title: '',
      content: '',
      culturalInsight: '',
      photos: []
    });
    setError('');
  };

  // Handle review input changes
  const handleReviewChange = (e) => {
    const { name, value } = e.target;
    setNewReview(prev => ({ ...prev, [name]: value }));
  };

  // Handle photo upload for reviews
  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files).map(file => URL.createObjectURL(file));
    setNewReview(prev => ({ ...prev, photos: files }));
  };

  const tabs = [
    { id: 'overview', name: 'Overview', icon: 'Eye' },
    { id: 'technique', name: 'Craft Technique', icon: 'Wrench' },
    { id: 'specifications', name: 'Specifications', icon: 'FileText' },
    { id: 'styling', name: 'Styling Ideas', icon: 'Sparkles' },
    { id: 'reviews', name: 'Reviews', icon: 'MessageSquare' }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-16 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading product details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-16 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-red-600 mb-4">{error || 'Product not found'}</p>
            <button
              className="border border-border text-foreground py-2 px-4 rounded-lg hover:bg-muted transition-colors duration-200"
              onClick={() => navigate('/product-discovery')}
            >
              Back to Products
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Breadcrumb */}
      <div className="pt-20 pb-4 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
            <a href="/homepage" className="hover:text-primary transition-colors duration-200">Home</a>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
            </svg>
            <a href="/product-discovery" className="hover:text-primary transition-colors duration-200">Products</a>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
            </svg>
            <span className="text-foreground">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* Main Product Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <div>
            <ProductImageGallery images={product.images} productName={product.name} />
          </div>
          <div>
            <ProductInfo product={product} addToCart={addToCart} error={error} />
          </div>
        </div>

        {/* Artisan Story */}
        <div className="mb-8">
          <ArtisanStory artisan={product.artisan} />
        </div>

        {/* Tabbed Content */}
        <div className="mb-12">
          <div className="border-b border-border mb-8">
            <nav className="flex space-x-8 overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-2 border-b-2 font-medium text-sm whitespace-nowrap transition-colors duration-200 ${
                    activeTab === tab.id
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted'
                  }`}
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    {tab.icon === 'Eye' && (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0zm6.27 0a15.94 15.94 0 01-3.88 4.66A9.86 9.86 0 0112 18a9.86 9.86 0 01-5.39-1.34A15.94 15.94 0 012.73 12a15.94 15.94 0 013.88-4.66A9.86 9.86 0 0112 6a9.86 9.86 0 015.39 1.34A15.94 15.94 0 0121.27 12z" />
                    )}
                    {tab.icon === 'Wrench' && (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37a1.724 1.724 0 002.573-1.065z" />
                    )}
                    {tab.icon === 'FileText' && (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    )}
                    {tab.icon === 'Sparkles' && (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                    )}
                    {tab.icon === 'MessageSquare' && (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h8m-8 4h5m7-10H4a2 2 0 00-2 2v12a2 2 0 002 2h5l3 3 3-3h5a2 2 0 002-2V6a2 2 0 00-2-2z" />
                    )}
                    {tab.icon === 'Edit' && (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    )}
                    {tab.icon === 'Info' && (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    )}
                    {tab.icon === 'Award' && (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    )}
                    {tab.icon === 'Clock' && (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    )}
                    {tab.icon === 'Shield' && (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 3c-2.616 0-5.13.815-7.147 2.32A12.006 12.006 0 003 12c0 2.27.794 4.387 2.147 6.07A12.006 12.006 0 0012 21a11.955 11.955 0 007.618-2.984z" />
                    )}
                  </svg>
                  <span>{tab.name}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="min-h-[400px]">
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div className="bg-card border border-border rounded-lg p-6">
                  <h3 className="text-xl font-heading font-semibold text-foreground mb-4 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Product Overview
                  </h3>
                  <div className="prose prose-sm max-w-none">
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      {product.culturalContext || 'This product represents exceptional craftsmanship, blending traditional techniques with timeless design.'}
                    </p>
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      Crafted with dedication by skilled artisans, this piece embodies the heritage of {product.craftTradition || 'traditional craftsmanship'}. It is designed to bring cultural richness and elegance to your space.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                      <div className="bg-muted rounded-lg p-4 text-center">
                        <svg className="w-6 h-6 mx-auto mb-2 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <h4 className="font-medium text-foreground">Premium Quality</h4>
                        <p className="text-sm text-muted-foreground">{product.specifications?.materials?.primary || 'High-quality materials'}</p>
                      </div>
                      <div className="bg-muted rounded-lg p-4 text-center">
                        <svg className="w-6 h-6 mx-auto mb-2 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <h4 className="font-medium text-foreground">Handcrafted</h4>
                        <p className="text-sm text-muted-foreground">{product.creationTime || 'Carefully crafted'}</p>
                      </div>
                      <div className="bg-muted rounded-lg p-4 text-center">
                        <svg className="w-6 h-6 mx-auto mb-2 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 3c-2.616 0-5.13.815-7.147 2.32A12.006 12.006 0 003 12c0 2.27.794 4.387 2.147 6.07A12.006 12.006 0 0012 21a11.955 11.955 0 007.618-2.984z" />
                        </svg>
                        <h4 className="font-medium text-foreground">Authentic</h4>
                        <p className="text-sm text-muted-foreground">{product.certifications?.[0] || 'Certified Craft'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'technique' && (
              <CraftTechnique technique={product.technique} />
            )}

            {activeTab === 'specifications' && (
              <ProductSpecifications specifications={product.specifications} />
            )}

            {activeTab === 'styling' && (
              <StylingInspiration inspirations={product.inspirations} />
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-8">
                <div className="bg-card border border-border rounded-lg p-6">
                  <h3 className="text-xl font-heading font-semibold text-foreground mb-4 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Write a Review
                  </h3>
                  {error && <p className="text-red-600 mb-4">{error}</p>}
                  <form onSubmit={handleReviewSubmit} className="space-y-4">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-foreground/80 mb-2">
                        Your Name
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={newReview.name}
                        onChange={handleReviewChange}
                        className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        placeholder="Enter your name"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="rating" className="block text-sm font-medium text-foreground/80 mb-2">
                        Rating
                      </label>
                      <select
                        id="rating"
                        name="rating"
                        value={newReview.rating}
                        onChange={handleReviewChange}
                        className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        required
                      >
                        <option value="0">Select rating</option>
                        {[1, 2, 3, 4, 5].map(r => (
                          <option key={r} value={r}>{r} Star{r > 1 ? 's' : ''}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="title" className="block text-sm font-medium text-foreground/80 mb-2">
                        Review Title
                      </label>
                      <input
                        type="text"
                        id="title"
                        name="title"
                        value={newReview.title}
                        onChange={handleReviewChange}
                        className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        placeholder="Enter review title"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="content" className="block text-sm font-medium text-foreground/80 mb-2">
                        Review
                      </label>
                      <textarea
                        id="content"
                        name="content"
                        value={newReview.content}
                        onChange={handleReviewChange}
                        className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        placeholder="Share your experience"
                        rows="4"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="culturalInsight" className="block text-sm font-medium text-foreground/80 mb-2">
                        Cultural Insight (Optional)
                      </label>
                      <textarea
                        id="culturalInsight"
                        name="culturalInsight"
                        value={newReview.culturalInsight}
                        onChange={handleReviewChange}
                        className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        placeholder="Share any cultural appreciation"
                        rows="3"
                      />
                    </div>
                    <div>
                      <label htmlFor="photos" className="block text-sm font-medium text-foreground/80 mb-2">
                        Upload Photos (Optional)
                      </label>
                      <input
                        type="file"
                        id="photos"
                        name="photos"
                        accept="image/*"
                        multiple
                        onChange={handlePhotoUpload}
                        className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                      {newReview.photos.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {newReview.photos.map((photo, index) => (
                            <img key={index} src={photo} alt={`Preview ${index}`} className="w-16 h-16 object-cover rounded" />
                          ))}
                        </div>
                      )}
                    </div>
                    <button
                      type="submit"
                      className="bg-primary text-primary-foreground py-2 px-4 rounded-lg hover:bg-primary/90 transition-colors duration-200 font-semibold"
                    >
                      Submit Review
                    </button>
                  </form>
                </div>
                <CustomerReviews 
                  reviews={[...reviews, ...product.reviews]}
                  averageRating={product.rating}
                  totalReviews={product.reviewCount}
                />
              </div>
            )}
          </div>
        </div>

        <RelatedProducts 
          products={relatedProducts}
          title="You Might Also Like"
        />
      </div>

      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-background border-t border-border p-4 z-40">
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <div className="font-bold text-primary text-lg">${product.price}</div>
            <div className="text-sm text-muted-foreground">{product.inStock ? 'Free shipping' : 'Out of stock'}</div>
          </div>
        </div>
      </div>

      <div className="lg:hidden h-20"></div>
    </div>
  );
};

export default ProductDetail;