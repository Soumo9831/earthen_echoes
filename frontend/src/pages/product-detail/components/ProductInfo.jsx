import React, { useState } from 'react';

const ProductInfo = ({ product, addToCart, error }) => {
  const [selectedVariant, setSelectedVariant] = useState(product.variants?.[0] || null);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(product.isWishlisted || false);

  const handleQuantityChange = (change) => {
    const newQuantity = quantity + change;
    if (newQuantity >= 1 && newQuantity <= 10) {
      setQuantity(newQuantity);
    }
  };

  const handleAddToCart = () => {
    addToCart(selectedVariant?.id, quantity);
  };

  const handleWishlistToggle = () => {
    setIsWishlisted(!isWishlisted);
    // TODO: Implement wishlist API call
  };

  const handleShare = () => {
    // TODO: Implement share functionality
    console.log('Share clicked');
  };

  return (
    <div className="space-y-6">
      {/* Product Title & Price */}
      <div>
        <div className="flex items-start justify-between mb-2">
          <div>
            <h1 className="text-3xl font-heading font-semibold text-foreground mb-1">
              {product.name}
            </h1>
            <p className="text-lg text-muted-foreground">{product.traditionalName || 'Traditional Craft'}</p>
          </div>
          <button
            onClick={handleWishlistToggle}
            className="p-2 rounded-full hover:bg-muted transition-colors duration-200"
          >
            <svg
              className={`w-6 h-6 ${isWishlisted ? 'fill-current text-accent' : 'text-muted-foreground'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          </button>
        </div>
        
        <div className="flex items-center space-x-4 mb-4">
          <span className="text-3xl font-bold text-primary">
            ${selectedVariant?.price || product.price}
          </span>
          {product.originalPrice && (
            <span className="text-xl text-muted-foreground line-through">
              ${product.originalPrice}
            </span>
          )}
          {product.discount && (
            <span className="bg-accent text-accent-foreground px-3 py-1 rounded-full text-sm font-medium">
              {product.discount}% OFF
            </span>
          )}
        </div>

        {/* Rating & Reviews */}
        <div className="flex items-center space-x-4 mb-4">
          <div className="flex items-center space-x-1">
            {[...Array(5)].map((_, i) => (
              <svg
                key={i}
                className={`w-4 h-4 ${i < Math.floor(product.rating) ? 'fill-current text-accent' : 'text-muted-foreground'}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.783-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                />
              </svg>
            ))}
            <span className="text-sm text-foreground ml-2">{product.rating}</span>
          </div>
          <span className="text-sm text-muted-foreground">
            ({product.reviewCount} reviews)
          </span>
        </div>
      </div>

      {/* Cultural Significance */}
      <div className="bg-muted rounded-lg p-4">
        <h3 className="font-medium text-foreground mb-2 flex items-center">
          <svg className="w-4 h-4 mr-2 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
          </svg>
          Cultural Significance
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {product.culturalSignificance || 'No cultural significance provided.'}
        </p>
      </div>

      {/* Variants Selection */}
      {product.variants && product.variants.length > 0 && (
        <div>
          <h3 className="font-medium text-foreground mb-3">Available Options</h3>
          <div className="grid grid-cols-2 gap-3">
            {product.variants.map((variant) => (
              <button
                key={variant.id}
                onClick={() => setSelectedVariant(variant)}
                className={`p-3 rounded-lg border text-left transition-all duration-200 ${
                  selectedVariant?.id === variant.id
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <div className="font-medium text-sm">{variant.name}</div>
                <div className="text-xs text-muted-foreground">${variant.price}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quantity Selector */}
      <div>
        <h3 className="font-medium text-foreground mb-3">Quantity</h3>
        <div className="flex items-center space-x-4">
          <div className="flex items-center border border-border rounded-lg">
            <button
              onClick={() => handleQuantityChange(-1)}
              disabled={quantity <= 1}
              className="p-2 hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 12H6" />
              </svg>
            </button>
            <span className="px-4 py-2 font-medium">{quantity}</span>
            <button
              onClick={() => handleQuantityChange(1)}
              disabled={quantity >= 10}
              className="p-2 hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </button>
          </div>
          <span className="text-sm text-muted-foreground">
            Maximum 10 pieces per order
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        {error && <p className="text-red-600">{error}</p>}
        <button
          onClick={handleAddToCart}
          className={`w-full bg-primary text-primary-foreground py-3 rounded-lg hover:bg-primary/90 transition-colors duration-200 font-semibold flex items-center justify-center h-12 ${!product.inStock ? 'opacity-50 cursor-not-allowed' : ''}`}
          disabled={!product.inStock}
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          Add to Cart - ${((selectedVariant?.price || product.price) * quantity).toFixed(2)}
        </button>
        
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleWishlistToggle}
            className="border border-border text-foreground py-2 rounded-lg hover:bg-muted transition-colors duration-200 flex items-center justify-center"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            Wishlist
          </button>
          <button
            onClick={handleShare}
            className="border border-border text-foreground py-2 rounded-lg hover:bg-muted transition-colors duration-200 flex items-center justify-center"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
            </svg>
            Share
          </button>
        </div>
      </div>

      {/* Delivery Information */}
      <div className="bg-card border border-border rounded-lg p-4 space-y-3">
        <div className="flex items-center space-x-3">
          <svg className="w-4 h-4 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2h-4m-8 0h8m-8 0l2 2m-2-2l2-2m6 6h4m-4 0l-2 2m2-2l-2-2" />
          </svg>
          <div>
            <p className="text-sm font-medium text-foreground">Free Delivery</p>
            <p className="text-xs text-muted-foreground">On orders above $75</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <svg className="w-4 h-4 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <div>
            <p className="text-sm font-medium text-foreground">30-Day Returns</p>
            <p className="text-xs text-muted-foreground">Easy return policy</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <svg className="w-4 h-4 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 3c-2.616 0-5.13.815-7.147 2.32A12.006 12.006 0 003 12c0 2.27.794 4.387 2.147 6.07A12.006 12.006 0 0012 21a11.955 11.955 0 007.618-2.984z" />
          </svg>
          <div>
            <p className="text-sm font-medium text-foreground">Authenticity Guaranteed</p>
            <p className="text-xs text-muted-foreground">Certified handcrafted</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductInfo;