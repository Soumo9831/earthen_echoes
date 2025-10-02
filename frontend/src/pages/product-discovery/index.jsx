import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import FilterSidebar from './components/FilterSidebar';
import SortingControls from './components/SortingControls';
import ProductGrid from './components/ProductGrid';
import InteractiveMap from './components/InteractiveMap';
import QuickViewModal from './components/QuickViewModal';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';

const ProductDiscovery = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    craftTraditions: [],
    culturalSignificance: [],
    materials: [],
    certifications: [],
    creationTime: [],
    priceRange: { min: '', max: '' }
  });
  
  const [sortBy, setSortBy] = useState('relevance');
  const [viewMode, setViewMode] = useState('grid');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [resultsCount, setResultsCount] = useState(0);
  const [error, setError] = useState('');

  const BASE_URL = 'http://localhost:5000';

  // Fetch products from backend (lite version)
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${BASE_URL}/api/products`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        console.log('Fetched products from backend:', data); // Debug log
        // Map backend products to frontend product structure
        const mappedProducts = data.map(product => ({
          id: product.id,
          name: product.name,
          image: product.image
            ? `${BASE_URL}${product.image}`
            : 'https://via.placeholder.com/300x200',
          images: product.image
            ? [`${BASE_URL}${product.image}`]
            : ['https://via.placeholder.com/300x200'],
          price: product.price,
          originalPrice: product.originalPrice || undefined,
          rating: product.rating || 0,
          reviewCount: product.reviewCount || 0,
          artisan: {
            name: product.artisan?.name || 'Unknown Artisan',
            region: product.artisan?.region || 'Unknown Region',
            avatar: product.artisan?.avatar ? `${BASE_URL}${product.artisan.avatar}` : 'https://via.placeholder.com/50',
          },
          culturalContext: product.culturalContext || 'No cultural context provided',
          craftTradition: product.craftTradition || product.name.split(' ')[0],
          creationTime: product.creationTime || 'Unknown',
          materials: [], // No materials in schema, can be extended if needed
          certifications: product.certifications || [],
          isNew: product.isNew || false,
          isFeatured: product.isFeatured || (product.rating > 4.5),
          isWishlisted: false // Client-side only
        }));
        setProducts(mappedProducts);
        setFilteredProducts(mappedProducts);
        setResultsCount(mappedProducts.length);
      } catch (error) {
        console.error('Error fetching products:', error);
        setError(`Failed to load products: ${error.message}`);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Apply filters and sorting
  useEffect(() => {
    let filtered = [...products];
    
    // Apply region filter
    if (selectedRegion) {
      const regionMap = {
        'japan': ['Japanese', 'Kyoto'],
        'india': ['Indian', 'Rajasthan'],
        'mexico': ['Mexican', 'Oaxaca'],
        'morocco': ['Moroccan', 'Fez'],
        'peru': ['Peruvian', 'Cusco'],
        'kenya': ['African', 'Lagos']
      };
      
      const regionKeywords = regionMap[selectedRegion] || [];
      filtered = filtered.filter(product => 
        regionKeywords.some(keyword => 
          product.craftTradition.includes(keyword) || 
          product.artisan.region.includes(keyword)
        )
      );
    }

    // Apply craft tradition filters
    if (filters.craftTraditions.length > 0) {
      filtered = filtered.filter(product =>
        filters.craftTraditions.some(tradition =>
          product.craftTradition.toLowerCase().includes(tradition.replace('-', ' '))
        )
      );
    }

    // Apply material filters
    if (filters.materials.length > 0) {
      filtered = filtered.filter(product =>
        filters.materials.some(material =>
          product.materials?.some(productMaterial =>
            productMaterial.toLowerCase().includes(material)
          )
        )
      );
    }

    // Apply certification filters
    if (filters.certifications.length > 0) {
      filtered = filtered.filter(product =>
        filters.certifications.some(cert =>
          product.certifications?.includes(cert)
        )
      );
    }

    // Apply creation time filters
    if (filters.creationTime.length > 0) {
      filtered = filtered.filter(product =>
        filters.creationTime.some(time =>
          product.creationTime?.toLowerCase().includes(time.toLowerCase())
        )
      );
    }

    // Apply price range filter
    if (filters.priceRange.min || filters.priceRange.max) {
      const min = parseFloat(filters.priceRange.min) || 0;
      const max = parseFloat(filters.priceRange.max) || Infinity;
      filtered = filtered.filter(product =>
        product.price >= min && product.price <= max
      );
    }

    // Apply sorting
    switch (sortBy) {
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        filtered.sort((a, b) => b.isNew - a.isNew);
        break;
      case 'cultural':
        filtered.sort((a, b) => b.isFeatured - a.isFeatured);
        break;
      default:
        // Keep original order for relevance
        break;
    }

    setFilteredProducts(filtered);
    setResultsCount(filtered.length);
  }, [filters, selectedRegion, sortBy, products]);

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const handleClearFilters = () => {
    setFilters({
      craftTraditions: [],
      culturalSignificance: [],
      materials: [],
      certifications: [],
      creationTime: [],
      priceRange: { min: '', max: '' }
    });
    setSelectedRegion(null);
  };

  const handleWishlistToggle = (productId, isWishlisted) => {
    setFilteredProducts(prev =>
      prev.map(product =>
        product.id === productId
          ? { ...product, isWishlisted }
          : product
      )
    );
  };

  const handleQuickView = (product) => {
    setQuickViewProduct(product);
    setIsQuickViewOpen(true);
  };

  const handleProductClick = (productId) => {
    navigate(`/product-detail/${productId}`);
  };

  const handleAddToCart = (productId, quantity) => {
    console.log(`Added product ${productId} to cart with quantity ${quantity}`);
    // Implement cart logic here
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="flex">
        {/* Filter Sidebar */}
        <FilterSidebar
          filters={filters}
          onFilterChange={handleFilterChange}
          onClearFilters={handleClearFilters}
          isOpen={isFilterOpen}
          onToggle={() => setIsFilterOpen(!isFilterOpen)}
        />

        {/* Main Content */}
        <div className="flex-1 lg:ml-0">
          {/* Sorting Controls */}
          <SortingControls
            sortBy={sortBy}
            onSortChange={setSortBy}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            resultsCount={resultsCount}
            onFilterToggle={() => setIsFilterOpen(!isFilterOpen)}
          />

          <div className="p-6">
            {/* Map Toggle */}
            <div className="mb-6">
              <Button
                variant="outline"
                onClick={() => setShowMap(!showMap)}
                className="flex items-center space-x-2"
              >
                <Icon name="Map" size={18} />
                <span>{showMap ? 'Hide' : 'Show'} Regional Map</span>
              </Button>
            </div>

            {/* Interactive Map */}
            {showMap && (
              <div className="mb-8">
                <InteractiveMap
                  onRegionSelect={setSelectedRegion}
                  selectedRegion={selectedRegion}
                />
              </div>
            )}

            {/* Active Filters Display */}
            {(Object.values(filters).some(filter => 
              Array.isArray(filter) ? filter.length > 0 : filter.min || filter.max
            ) || selectedRegion) && (
              <div className="mb-6 p-4 bg-muted rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-foreground">Active Filters</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClearFilters}
                    className="text-muted-foreground"
                  >
                    Clear All
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedRegion && (
                    <span className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm flex items-center space-x-1">
                      <span>Region: {selectedRegion}</span>
                      <button onClick={() => setSelectedRegion(null)}>
                        <Icon name="X" size={14} />
                      </button>
                    </span>
                  )}
                  {filters.craftTraditions.map(tradition => (
                    <span key={tradition} className="bg-accent text-accent-foreground px-3 py-1 rounded-full text-sm flex items-center space-x-1">
                      <span>{tradition.replace('-', ' ')}</span>
                      <button onClick={() => handleFilterChange('craftTraditions', filters.craftTraditions.filter(t => t !== tradition))}>
                        <Icon name="X" size={14} />
                      </button>
                    </span>
                  ))}
                  {(filters.priceRange.min || filters.priceRange.max) && (
                    <span className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-sm flex items-center space-x-1">
                      <span>
                        ${filters.priceRange.min || '0'} - ${filters.priceRange.max || '∞'}
                      </span>
                      <button onClick={() => handleFilterChange('priceRange', { min: '', max: '' })}>
                        <Icon name="X" size={14} />
                      </button>
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Error Display */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-center">{error}</p>
                <button
                  onClick={() => setError('')}
                  className="mt-2 text-red-600 text-sm hover:underline"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Product Grid */}
            <ProductGrid
              products={filteredProducts}
              viewMode={viewMode}
              onWishlistToggle={handleWishlistToggle}
              onQuickView={handleQuickView}
              onProductClick={handleProductClick}
              loading={loading}
            />

            {/* Load More Button */}
            {filteredProducts.length > 0 && (
              <div className="mt-12 text-center">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => {
                    setLoading(true);
                    setTimeout(() => setLoading(false), 1000);
                  }}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Icon name="Loader2" size={18} className="animate-spin" />
                      Loading more crafts...
                    </>
                  ) : (
                    <>
                      <Icon name="Plus" size={18} />
                      Load More Crafts
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        isOpen={isQuickViewOpen}
        onClose={() => {
          setIsQuickViewOpen(false);
          setQuickViewProduct(null);
        }}
        onAddToCart={handleAddToCart}
        onWishlistToggle={handleWishlistToggle}
      />
    </div>
  );
};

export default ProductDiscovery;