
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const ManageCollections = () => {
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editCollectionId, setEditCollectionId] = useState(null);
  const [collections, setCollections] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [variantInputs, setVariantInputs] = useState([{ id: '', name: '', price: '' }]);
  const [formData, setFormData] = useState({
    id: '',
    images: [],
    name: '',
    traditionalName: '',
    price: '',
    originalPrice: '',
    discount: '',
    rating: '',
    reviewCount: '0',
    culturalSignificance: '',
    inStock: true,
    isNew: false,
    isAuthentic: true,
    artisan: {
      name: '',
      location: '',
      experience: '',
      awards: '',
      productsCount: '',
      rating: '',
      reviewCount: '0',
      avatar: '',
      story: '',
      technique: '',
      impact: {
        familiesSupported: '',
        treesPlanted: ''
      }
    },
    technique: {
      description: '',
      timeRequired: '',
      skillLevel: '',
      heritage: '',
      materials: '',
      steps: '',
      culturalContext: ''
    },
    specifications: {
      dimensions: {
        length: '',
        width: '',
        height: ''
      },
      weight: '',
      materials: {
        primary: '',
        secondary: ''
      },
      finish: '',
      colorVariations: '',
      care: {
        cleaning: ''
      },
      origin: {
        region: ''
      },
      certification: ''
    },
    inspirations: ''
  });

  const BASE_URL = 'http://localhost:5000';

  useEffect(() => {
    const fetchCollections = async () => {
      try {
        const response = await fetch(`${BASE_URL}/api/collections`);
        if (!response.ok) throw new Error('Failed to fetch collections');
        const data = await response.json();
        setCollections(data.collections || []);
      } catch (error) {
        console.error('Error fetching collections:', error);
        alert('Failed to load collections. Please try again.');
      }
    };
    fetchCollections();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    if (name === 'images') {
      const fileArray = Array.from(files);
      setFormData({ ...formData, images: fileArray });
      const previews = fileArray.map(file => URL.createObjectURL(file));
      setImagePreviews(previews);
    } else if (type === 'checkbox') {
      setFormData({ ...formData, [name]: checked });
    } else if (name.includes('.')) {
      const keys = name.split('.');
      setFormData((prev) => {
        let updated = { ...prev };
        let current = updated;
        for (let i = 0; i < keys.length - 1; i++) {
          current = current[keys[i]] = { ...current[keys[i]] };
        }
        current[keys[keys.length - 1]] = value;
        return updated;
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleVariantChange = (index, field, value) => {
    const updatedVariants = [...variantInputs];
    updatedVariants[index][field] = value;
    setVariantInputs(updatedVariants);
  };

  const addVariant = () => {
    setVariantInputs([...variantInputs, { id: '', name: '', price: '' }]);
  };

  const removeVariant = (index) => {
    if (variantInputs.length > 1) {
      setVariantInputs(variantInputs.filter((_, i) => i !== index));
    }
  };

  const validateForm = () => {
    if (!formData.id || !formData.name || !formData.price || !formData.artisan.name || !formData.artisan.location) {
      alert('Please fill in all required fields: Collection ID, Name, Price, Artisan Name, and Artisan Location.');
      return false;
    }
    for (let i = 0; i < variantInputs.length; i++) {
      const variant = variantInputs[i];
      if (!variant.id || isNaN(parseInt(variant.id)) || !variant.name || !variant.price || isNaN(parseFloat(variant.price))) {
        alert(`Variant ${i + 1} is invalid: ID and Price must be numbers, and Name is required.`);
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('id', formData.id);
      if (formData.images && formData.images.length > 0) {
        formData.images.forEach((file) => {
          formDataToSend.append('images', file);
        });
      }
      formDataToSend.append('name', formData.name);
      formDataToSend.append('traditionalName', formData.traditionalName);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('originalPrice', formData.originalPrice);
      formDataToSend.append('discount', formData.discount);
      formDataToSend.append('rating', formData.rating);
      formDataToSend.append('reviewCount', formData.reviewCount);
      formDataToSend.append('culturalSignificance', formData.culturalSignificance);
      formDataToSend.append('variants', JSON.stringify(variantInputs.map(v => ({
        id: parseInt(v.id, 10),
        name: v.name,
        price: parseFloat(v.price)
      }))));
      formDataToSend.append('inStock', formData.inStock);
      formDataToSend.append('isNew', formData.isNew);
      formDataToSend.append('isAuthentic', formData.isAuthentic);
      formDataToSend.append('artisan[name]', formData.artisan.name);
      formDataToSend.append('artisan[location]', formData.artisan.location);
      formDataToSend.append('artisan[experience]', formData.artisan.experience);
      formDataToSend.append('artisan[awards]', formData.artisan.awards);
      formDataToSend.append('artisan[productsCount]', formData.artisan.productsCount);
      formDataToSend.append('artisan[rating]', formData.artisan.rating);
      formDataToSend.append('artisan[reviewCount]', formData.artisan.reviewCount);
      formDataToSend.append('artisan[avatar]', formData.artisan.avatar);
      formDataToSend.append('artisan[story]', formData.artisan.story);
      formDataToSend.append('artisan[technique]', formData.artisan.technique);
      formDataToSend.append('artisan[impact][familiesSupported]', formData.artisan.impact.familiesSupported);
      formDataToSend.append('artisan[impact][treesPlanted]', formData.artisan.impact.treesPlanted);
      formDataToSend.append('technique[description]', formData.technique.description);
      formDataToSend.append('technique[timeRequired]', formData.technique.timeRequired);
      formDataToSend.append('technique[skillLevel]', formData.technique.skillLevel);
      formDataToSend.append('technique[heritage]', formData.technique.heritage);
      formDataToSend.append('technique[materials]', JSON.stringify(formData.technique.materials
        ? formData.technique.materials.split(',').map(m => ({ name: m.trim() }))
        : []));
      formDataToSend.append('technique[steps]', JSON.stringify(formData.technique.steps
        ? formData.technique.steps.split('\n').map(s => ({ title: s.trim() }))
        : []));
      formDataToSend.append('technique[culturalContext]', formData.technique.culturalContext);
      formDataToSend.append('specifications[dimensions][length]', formData.specifications.dimensions.length);
      formDataToSend.append('specifications[dimensions][width]', formData.specifications.dimensions.width);
      formDataToSend.append('specifications[dimensions][height]', formData.specifications.dimensions.height);
      formDataToSend.append('specifications[weight]', formData.specifications.weight);
      formDataToSend.append('specifications[materials][primary]', formData.specifications.materials.primary);
      formDataToSend.append('specifications[materials][secondary]', formData.specifications.materials.secondary);
      formDataToSend.append('specifications[finish]', formData.specifications.finish);
      formDataToSend.append('specifications[colorVariations]', formData.specifications.colorVariations);
      formDataToSend.append('specifications[care][cleaning]', formData.specifications.care.cleaning);
      formDataToSend.append('specifications[origin][region]', formData.specifications.origin.region);
      formDataToSend.append('specifications[certification]', formData.specifications.certification);
      formDataToSend.append('inspirations', JSON.stringify(formData.inspirations
        ? formData.inspirations.split(',').map(i => ({ title: i.trim() }))
        : []));

      const url = editMode
        ? `${BASE_URL}/api/collections/${editCollectionId}`
        : `${BASE_URL}/api/collections`;
      const method = editMode ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        body: formDataToSend,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to ${editMode ? 'update' : 'create'} collection`);
      }

      const result = await response.json();
      console.log(`${editMode ? 'Updated' : 'Created'} Collection:`, result.collection);

      if (editMode) {
        setCollections(collections.map(c => (c.id === editCollectionId ? result.collection : c)));
      } else {
        setCollections([...collections, result.collection]);
      }

      imagePreviews.forEach(URL.revokeObjectURL);
      setImagePreviews([]);
      setVariantInputs([{ id: '', name: '', price: '' }]);
      setFormData({
        id: '',
        images: [],
        name: '',
        traditionalName: '',
        price: '',
        originalPrice: '',
        discount: '',
        rating: '',
        reviewCount: '0',
        culturalSignificance: '',
        inStock: true,
        isNew: false,
        isAuthentic: true,
        artisan: {
          name: '',
          location: '',
          experience: '',
          awards: '',
          productsCount: '',
          rating: '',
          reviewCount: '0',
          avatar: '',
          story: '',
          technique: '',
          impact: {
            familiesSupported: '',
            treesPlanted: ''
          }
        },
        technique: {
          description: '',
          timeRequired: '',
          skillLevel: '',
          heritage: '',
          materials: '',
          steps: '',
          culturalContext: ''
        },
        specifications: {
          dimensions: {
            length: '',
            width: '',
            height: ''
          },
          weight: '',
          materials: {
            primary: '',
            secondary: ''
          },
          finish: '',
          colorVariations: '',
          care: {
            cleaning: ''
          },
          origin: {
            region: ''
          },
          certification: ''
        },
        inspirations: ''
      });
      setShowForm(false);
      setEditMode(false);
      setEditCollectionId(null);
    } catch (error) {
      console.error(`Error ${editMode ? 'updating' : 'creating'} collection:`, error);
      alert(`Failed to ${editMode ? 'update' : 'create'} collection: ${error.message}`);
    }
  };

  const handleEdit = (collection) => {
    setFormData({
      id: collection.id,
      images: [],
      name: collection.name,
      traditionalName: collection.traditionalName || '',
      price: collection.price.toString(),
      originalPrice: collection.originalPrice ? collection.originalPrice.toString() : '',
      discount: collection.discount ? collection.discount.toString() : '',
      rating: collection.rating ? collection.rating.toString() : '',
      reviewCount: collection.reviewCount ? collection.reviewCount.toString() : '0',
      culturalSignificance: collection.culturalSignificance || '',
      inStock: collection.inStock,
      isNew: collection.isNew,
      isAuthentic: collection.isAuthentic,
      artisan: {
        name: collection.artisan.name || '',
        location: collection.artisan.location || '',
        experience: collection.artisan.experience ? collection.artisan.experience.toString() : '',
        awards: collection.artisan.awards ? collection.artisan.awards.toString() : '',
        productsCount: collection.artisan.productsCount ? collection.artisan.productsCount.toString() : '',
        rating: collection.artisan.rating ? collection.artisan.rating.toString() : '',
        reviewCount: collection.artisan.reviewCount ? collection.artisan.reviewCount.toString() : '0',
        avatar: collection.artisan.avatar || '',
        story: collection.artisan.story || '',
        technique: collection.artisan.technique || '',
        impact: {
          familiesSupported: collection.artisan.impact?.familiesSupported ? collection.artisan.impact.familiesSupported.toString() : '',
          treesPlanted: collection.artisan.impact?.treesPlanted ? collection.artisan.impact.treesPlanted.toString() : ''
        }
      },
      technique: {
        description: collection.technique.description || '',
        timeRequired: collection.technique.timeRequired || '',
        skillLevel: collection.technique.skillLevel || '',
        heritage: collection.technique.heritage || '',
        materials: collection.technique.materials
          ? collection.technique.materials.map(m => m.name).join(', ')
          : '',
        steps: collection.technique.steps
          ? collection.technique.steps.map(s => s.title).join('\n')
          : '',
        culturalContext: collection.technique.culturalContext || ''
      },
      specifications: {
        dimensions: {
          length: collection.specifications.dimensions?.length || '',
          width: collection.specifications.dimensions?.width || '',
          height: collection.specifications.dimensions?.height || ''
        },
        weight: collection.specifications.weight || '',
        materials: {
          primary: collection.specifications.materials?.primary || '',
          secondary: collection.specifications.materials?.secondary || ''
        },
        finish: collection.specifications.finish || '',
        colorVariations: collection.specifications.colorVariations || '',
        care: {
          cleaning: collection.specifications.care?.cleaning || ''
        },
        origin: {
          region: collection.specifications.origin?.region || ''
        },
        certification: collection.specifications.certification || ''
      },
      inspirations: collection.inspirations
        ? collection.inspirations.map(i => i.title).join(', ')
        : ''
    });
    setImagePreviews(collection.images || []);
    setVariantInputs(collection.variants
      ? collection.variants.map(v => ({
          id: v.id.toString(),
          name: v.name,
          price: v.price.toString()
        }))
      : [{ id: '', name: '', price: '' }]);
    setEditMode(true);
    setEditCollectionId(collection.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this collection?')) return;
    try {
      const response = await fetch(`${BASE_URL}/api/collections/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete collection');
      }
      setCollections(collections.filter(c => c.id !== id));
      console.log(`Deleted collection with ID: ${id}`);
    } catch (error) {
      console.error('Error deleting collection:', error);
      alert(`Failed to delete collection: ${error.message}`);
    }
  };

  const handleClose = () => {
    imagePreviews.forEach(URL.revokeObjectURL);
    setImagePreviews([]);
    setVariantInputs([{ id: '', name: '', price: '' }]);
    setFormData({
      id: '',
      images: [],
      name: '',
      traditionalName: '',
      price: '',
      originalPrice: '',
      discount: '',
      rating: '',
      reviewCount: '0',
      culturalSignificance: '',
      inStock: true,
      isNew: false,
      isAuthentic: true,
      artisan: {
        name: '',
        location: '',
        experience: '',
        awards: '',
        productsCount: '',
        rating: '',
        reviewCount: '0',
        avatar: '',
        story: '',
        technique: '',
        impact: {
          familiesSupported: '',
          treesPlanted: ''
        }
      },
      technique: {
        description: '',
        timeRequired: '',
        skillLevel: '',
        heritage: '',
        materials: '',
        steps: '',
        culturalContext: ''
      },
      specifications: {
        dimensions: {
          length: '',
          width: '',
          height: ''
        },
        weight: '',
        materials: {
          primary: '',
          secondary: ''
        },
        finish: '',
        colorVariations: '',
        care: {
          cleaning: ''
        },
        origin: {
          region: ''
        },
        certification: ''
      },
      inspirations: ''
    });
    setShowForm(false);
    setEditMode(false);
    setEditCollectionId(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full max-w-2xl mx-auto pt-8 px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-heading font-bold text-center text-foreground mb-8">
          Collections
        </h2>
        {!showForm ? (
          <>
            <button
              onClick={() => setShowForm(true)}
              className="w-full bg-primary text-background py-4 rounded-lg hover:bg-primary/90 transition-colors duration-200 font-semibold text-lg mb-8"
            >
              Create New Collection
            </button>
            {collections.length === 0 ? (
              <p className="text-center text-foreground/80">No collections available.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {collections.map((collection) => (
                  <div
                    key={collection.id}
                    className="bg-white rounded-lg shadow-md p-4 flex flex-col"
                  >
                    <img
                      src={collection.images && collection.images.length > 0
                        ? `${BASE_URL}/${collection.images[0]}`
                        : 'https://via.placeholder.com/300x200'}
                      alt={collection.name}
                      className="w-full h-48 object-cover rounded-md mb-4"
                    />
                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      {collection.name}
                    </h3>
                    <p className="text-foreground/80 mb-2">
                      ${collection.price.toFixed(2)}
                    </p>
                    <p className="text-foreground/80 mb-2">
                      Rating: {collection.rating || 'N/A'} ({collection.reviewCount || 0} reviews)
                    </p>
                    <p className="text-foreground/80 mb-4">
                      Artisan: {collection.artisan.name}, {collection.artisan.location}
                    </p>
                    <div className="flex space-x-2 mt-auto">
                      <button
                        onClick={() => handleEdit(collection)}
                        className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition-colors duration-200 font-semibold"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(collection.id)}
                        className="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition-colors duration-200 font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div
            className={`bg-white p-10 rounded-lg shadow-md transition-opacity duration-300 ease-in-out ${
              showForm ? 'opacity-100' : 'opacity-0 hidden'
            }`}
          >
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-heading font-bold text-foreground">
                {editMode ? 'Update Collection' : 'Create New Collection'}
              </h2>
              <button
                onClick={handleClose}
                className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors duration-200 font-semibold"
              >
                Close
              </button>
            </div>
            <p className="text-center text-background/80 mb-10 text-lg">
              {editMode ? 'Update the collection details' : 'Add a new collection to the platform'}
            </p>

            <div className="space-y-6">
              {/* Collection ID */}
              <div>
                <label htmlFor="id" className="block text-sm font-medium text-foreground/80 mb-2">
                  Collection ID *
                </label>
                <input
                  type="text"
                  id="id"
                  name="id"
                  value={formData.id}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter unique collection ID (e.g., COLL001)"
                  required
                  disabled={editMode}
                />
              </div>

              {/* Images */}
              <div>
                <label htmlFor="images" className="block text-sm font-medium text-foreground/80 mb-2">
                  Collection Images (up to 10)
                </label>
                <input
                  type="file"
                  id="images"
                  name="images"
                  accept="image/*"
                  multiple
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                {imagePreviews.length > 0 && (
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {imagePreviews.map((preview, index) => (
                      <img
                        key={index}
                        src={editMode && !preview.includes('blob:') ? `${BASE_URL}/${preview}` : preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-24 object-cover rounded-md"
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Name */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-foreground/80 mb-2">
                  Collection Name *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter collection name"
                  required
                />
              </div>

              {/* Traditional Name */}
              <div>
                <label htmlFor="traditionalName" className="block text-sm font-medium text-foreground/80 mb-2">
                  Traditional Name
                </label>
                <input
                  type="text"
                  id="traditionalName"
                  name="traditionalName"
                  value={formData.traditionalName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter traditional name (optional)"
                />
              </div>

              {/* Price */}
              <div>
                <label htmlFor="price" className="block text-sm font-medium text-foreground/80 mb-2">
                  Price (USD) *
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
                />
              </div>

              {/* Original Price */}
              <div>
                <label htmlFor="originalPrice" className="block text-sm font-medium text-foreground/80 mb-2">
                  Original Price (USD)
                </label>
                <input
                  type="number"
                  id="originalPrice"
                  name="originalPrice"
                  value={formData.originalPrice}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter original price (optional)"
                />
              </div>

              {/* Discount */}
              <div>
                <label htmlFor="discount" className="block text-sm font-medium text-foreground/80 mb-2">
                  Discount
                </label>
                <input
                  type="number"
                  id="discount"
                  name="discount"
                  value={formData.discount}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter discount (optional)"
                />
              </div>

              {/* Rating */}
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
                  placeholder="Enter rating (e.g., 4.5)"
                  step="0.1"
                />
              </div>

              {/* Review Count */}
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
                />
              </div>

              {/* Cultural Significance */}
              <div>
                <label htmlFor="culturalSignificance" className="block text-sm font-medium text-foreground/80 mb-2">
                  Cultural Significance
                </label>
                <textarea
                  id="culturalSignificance"
                  name="culturalSignificance"
                  value={formData.culturalSignificance}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter cultural significance"
                  rows="4"
                />
              </div>

              {/* Variants */}
              <div>
                <label className="block text-sm font-medium text-foreground/80 mb-2">
                  Variants
                </label>
                {variantInputs.map((variant, index) => (
                  <div key={index} className="flex space-x-2 mb-2">
                    <input
                      type="number"
                      value={variant.id}
                      onChange={(e) => handleVariantChange(index, 'id', e.target.value)}
                      className="w-1/4 px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      placeholder="ID"
                      required
                    />
                    <input
                      type="text"
                      value={variant.name}
                      onChange={(e) => handleVariantChange(index, 'name', e.target.value)}
                      className="w-1/2 px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      placeholder="Name (e.g., Small)"
                      required
                    />
                    <input
                      type="number"
                      value={variant.price}
                      onChange={(e) => handleVariantChange(index, 'price', e.target.value)}
                      className="w-1/4 px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      placeholder="Price"
                      step="0.01"
                      required
                    />
                    {variantInputs.length > 1 && (
                      <button
                        onClick={() => removeVariant(index)}
                        className="bg-red-500 text-white px-2 py-1 rounded-lg hover:bg-red-600"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={addVariant}
                  className="mt-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
                >
                  Add Variant
                </button>
              </div>

              {/* In Stock */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="inStock"
                  name="inStock"
                  checked={formData.inStock}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-primary focus:ring-primary border-foreground/20 rounded"
                />
                <label htmlFor="inStock" className="ml-2 text-sm font-medium text-foreground/80">
                  In Stock
                </label>
              </div>

              {/* Is New */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isNew"
                  name="isNew"
                  checked={formData.isNew}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-primary focus:ring-primary border-foreground/20 rounded"
                />
                <label htmlFor="isNew" className="ml-2 text-sm font-medium text-foreground/80">
                  Is New
                </label>
              </div>

              {/* Is Authentic */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isAuthentic"
                  name="isAuthentic"
                  checked={formData.isAuthentic}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-primary focus:ring-primary border-foreground/20 rounded"
                />
                <label htmlFor="isAuthentic" className="ml-2 text-sm font-medium text-foreground/80">
                  Is Authentic
                </label>
              </div>

              {/* Artisan Name */}
              <div>
                <label htmlFor="artisan.name" className="block text-sm font-medium text-foreground/80 mb-2">
                  Artisan Name *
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

              {/* Artisan Location */}
              <div>
                <label htmlFor="artisan.location" className="block text-sm font-medium text-foreground/80 mb-2">
                  Artisan Location *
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

              {/* Artisan Experience */}
              <div>
                <label htmlFor="artisan.experience" className="block text-sm font-medium text-foreground/80 mb-2">
                  Artisan Experience (Years)
                </label>
                <input
                  type="number"
                  id="artisan.experience"
                  name="artisan.experience"
                  value={formData.artisan.experience}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter years of experience"
                />
              </div>

              {/* Artisan Awards */}
              <div>
                <label htmlFor="artisan.awards" className="block text-sm font-medium text-foreground/80 mb-2">
                  Artisan Awards
                </label>
                <input
                  type="number"
                  id="artisan.awards"
                  name="artisan.awards"
                  value={formData.artisan.awards}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter number of awards"
                />
              </div>

              {/* Artisan Products Count */}
              <div>
                <label htmlFor="artisan.productsCount" className="block text-sm font-medium text-foreground/80 mb-2">
                  Artisan Products Count
                </label>
                <input
                  type="number"
                  id="artisan.productsCount"
                  name="artisan.productsCount"
                  value={formData.artisan.productsCount}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter number of products"
                />
              </div>

              {/* Artisan Rating */}
              <div>
                <label htmlFor="artisan.rating" className="block text-sm font-medium text-foreground/80 mb-2">
                  Artisan Rating
                </label>
                <input
                  type="number"
                  id="artisan.rating"
                  name="artisan.rating"
                  value={formData.artisan.rating}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter artisan rating (e.g., 4.5)"
                  step="0.1"
                />
              </div>

              {/* Artisan Review Count */}
              <div>
                <label htmlFor="artisan.reviewCount" className="block text-sm font-medium text-foreground/80 mb-2">
                  Artisan Review Count
                </label>
                <input
                  type="number"
                  id="artisan.reviewCount"
                  name="artisan.reviewCount"
                  value={formData.artisan.reviewCount}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter artisan review count"
                />
              </div>

              {/* Artisan Avatar */}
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
                />
              </div>

              {/* Artisan Story */}
              <div>
                <label htmlFor="artisan.story" className="block text-sm font-medium text-foreground/80 mb-2">
                  Artisan Story
                </label>
                <textarea
                  id="artisan.story"
                  name="artisan.story"
                  value={formData.artisan.story}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter artisan story"
                  rows="4"
                />
              </div>

              {/* Artisan Technique */}
              <div>
                <label htmlFor="artisan.technique" className="block text-sm font-medium text-foreground/80 mb-2">
                  Artisan Technique
                </label>
                <input
                  type="text"
                  id="artisan.technique"
                  name="artisan.technique"
                  value={formData.artisan.technique}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter artisan technique"
                />
              </div>

              {/* Artisan Impact: Families Supported */}
              <div>
                <label htmlFor="artisan.impact.familiesSupported" className="block text-sm font-medium text-foreground/80 mb-2">
                  Families Supported
                </label>
                <input
                  type="number"
                  id="artisan.impact.familiesSupported"
                  name="artisan.impact.familiesSupported"
                  value={formData.artisan.impact.familiesSupported}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter number of families supported"
                />
              </div>

              {/* Artisan Impact: Trees Planted */}
              <div>
                <label htmlFor="artisan.impact.treesPlanted" className="block text-sm font-medium text-foreground/80 mb-2">
                  Trees Planted
                </label>
                <input
                  type="number"
                  id="artisan.impact.treesPlanted"
                  name="artisan.impact.treesPlanted"
                  value={formData.artisan.impact.treesPlanted}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter number of trees planted"
                />
              </div>

              {/* Technique Description */}
              <div>
                <label htmlFor="technique.description" className="block text-sm font-medium text-foreground/80 mb-2">
                  Technique Description
                </label>
                <textarea
                  id="technique.description"
                  name="technique.description"
                  value={formData.technique.description}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter technique description"
                  rows="4"
                />
              </div>

              {/* Technique Time Required */}
              <div>
                <label htmlFor="technique.timeRequired" className="block text-sm font-medium text-foreground/80 mb-2">
                  Technique Time Required
                </label>
                <input
                  type="text"
                  id="technique.timeRequired"
                  name="technique.timeRequired"
                  value={formData.technique.timeRequired}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter time required (e.g., 2 weeks)"
                />
              </div>

              {/* Technique Skill Level */}
              <div>
                <label htmlFor="technique.skillLevel" className="block text-sm font-medium text-foreground/80 mb-2">
                  Technique Skill Level
                </label>
                <input
                  type="text"
                  id="technique.skillLevel"
                  name="technique.skillLevel"
                  value={formData.technique.skillLevel}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter skill level (e.g., Intermediate)"
                />
              </div>

              {/* Technique Heritage */}
              <div>
                <label htmlFor="technique.heritage" className="block text-sm font-medium text-foreground/80 mb-2">
                  Technique Heritage
                </label>
                <input
                  type="text"
                  id="technique.heritage"
                  name="technique.heritage"
                  value={formData.technique.heritage}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter heritage"
                />
              </div>

              {/* Technique Materials */}
              <div>
                <label htmlFor="technique.materials" className="block text-sm font-medium text-foreground/80 mb-2">
                  Technique Materials
                </label>
                <input
                  type="text"
                  id="technique.materials"
                  name="technique.materials"
                  value={formData.technique.materials}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter materials (comma-separated, e.g., Cotton,Wool)"
                />
              </div>

              {/* Technique Steps */}
              <div>
                <label htmlFor="technique.steps" className="block text-sm font-medium text-foreground/80 mb-2">
                  Technique Steps
                </label>
                <textarea
                  id="technique.steps"
                  name="technique.steps"
                  value={formData.technique.steps}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter step titles (one per line)"
                  rows="4"
                />
              </div>

              {/* Technique Cultural Context */}
              <div>
                <label htmlFor="technique.culturalContext" className="block text-sm font-medium text-foreground/80 mb-2">
                  Technique Cultural Context
                </label>
                <textarea
                  id="technique.culturalContext"
                  name="technique.culturalContext"
                  value={formData.technique.culturalContext}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter cultural context"
                  rows="4"
                />
              </div>

              {/* Specifications Dimensions */}
              <div>
                <label htmlFor="specifications.dimensions.length" className="block text-sm font-medium text-foreground/80 mb-2">
                  Dimensions: Length
                </label>
                <input
                  type="text"
                  id="specifications.dimensions.length"
                  name="specifications.dimensions.length"
                  value={formData.specifications.dimensions.length}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter length"
                />
              </div>
              <div>
                <label htmlFor="specifications.dimensions.width" className="block text-sm font-medium text-foreground/80 mb-2">
                  Dimensions: Width
                </label>
                <input
                  type="text"
                  id="specifications.dimensions.width"
                  name="specifications.dimensions.width"
                  value={formData.specifications.dimensions.width}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter width"
                />
              </div>
              <div>
                <label htmlFor="specifications.dimensions.height" className="block text-sm font-medium text-foreground/80 mb-2">
                  Dimensions: Height
                </label>
                <input
                  type="text"
                  id="specifications.dimensions.height"
                  name="specifications.dimensions.height"
                  value={formData.specifications.dimensions.height}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter height"
                />
              </div>

              {/* Specifications Weight */}
              <div>
                <label htmlFor="specifications.weight" className="block text-sm font-medium text-foreground/80 mb-2">
                  Weight
                </label>
                <input
                  type="text"
                  id="specifications.weight"
                  name="specifications.weight"
                  value={formData.specifications.weight}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter weight"
                />
              </div>

              {/* Specifications Materials */}
              <div>
                <label htmlFor="specifications.materials.primary" className="block text-sm font-medium text-foreground/80 mb-2">
                  Primary Material
                </label>
                <input
                  type="text"
                  id="specifications.materials.primary"
                  name="specifications.materials.primary"
                  value={formData.specifications.materials.primary}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter primary material"
                />
              </div>
              <div>
                <label htmlFor="specifications.materials.secondary" className="block text-sm font-medium text-foreground/80 mb-2">
                  Secondary Material
                </label>
                <input
                  type="text"
                  id="specifications.materials.secondary"
                  name="specifications.materials.secondary"
                  value={formData.specifications.materials.secondary}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter secondary material"
                />
              </div>

              {/* Specifications Finish */}
              <div>
                <label htmlFor="specifications.finish" className="block text-sm font-medium text-foreground/80 mb-2">
                  Finish
                </label>
                <input
                  type="text"
                  id="specifications.finish"
                  name="specifications.finish"
                  value={formData.specifications.finish}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter finish"
                />
              </div>

              {/* Specifications Color Variations */}
              <div>
                <label htmlFor="specifications.colorVariations" className="block text-sm font-medium text-foreground/80 mb-2">
                  Color Variations
                </label>
                <input
                  type="text"
                  id="specifications.colorVariations"
                  name="specifications.colorVariations"
                  value={formData.specifications.colorVariations}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter color variations"
                />
              </div>

              {/* Specifications Care: Cleaning */}
              <div>
                <label htmlFor="specifications.care.cleaning" className="block text-sm font-medium text-foreground/80 mb-2">
                  Care: Cleaning
                </label>
                <input
                  type="text"
                  id="specifications.care.cleaning"
                  name="specifications.care.cleaning"
                  value={formData.specifications.care.cleaning}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter cleaning instructions"
                />
              </div>

              {/* Specifications Origin: Region */}
              <div>
                <label htmlFor="specifications.origin.region" className="block text-sm font-medium text-foreground/80 mb-2">
                  Origin Region
                </label>
                <input
                  type="text"
                  id="specifications.origin.region"
                  name="specifications.origin.region"
                  value={formData.specifications.origin.region}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter origin region"
                />
              </div>

              {/* Specifications Certification */}
              <div>
                <label htmlFor="specifications.certification" className="block text-sm font-medium text-foreground/80 mb-2">
                  Certification
                </label>
                <input
                  type="text"
                  id="specifications.certification"
                  name="specifications.certification"
                  value={formData.specifications.certification}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter certification"
                />
              </div>

              {/* Inspirations */}
              <div>
                <label htmlFor="inspirations" className="block text-sm font-medium text-foreground/80 mb-2">
                  Inspirations
                </label>
                <input
                  type="text"
                  id="inspirations"
                  name="inspirations"
                  value={formData.inspirations}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-background/10 border border-foreground/20 text-foreground placeholder-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Enter inspiration titles (comma-separated)"
                />
              </div>

              {/* Submit Button */}
              <button
                onClick={handleSubmit}
                className="w-full bg-primary text-background py-4 rounded-lg hover:bg-primary/90 transition-colors duration-200 font-semibold text-lg"
              >
                {editMode ? 'Update Collection' : 'Create Collection'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageCollections;
