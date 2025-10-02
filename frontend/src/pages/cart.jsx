import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '../components/ui/Header';
import { isAuthenticated } from '../utils/auth.jsx';

const Cart = () => {
  const [cart, setCart] = useState({ items: [] });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const BASE_URL = 'http://localhost:5000';

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/');
      return;
    }
    fetchCart();
  }, [navigate]);

  const fetchCart = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${BASE_URL}/api/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log('Fetched cart:', response.data);
      setCart(response.data.cart || { items: [] });
      setError('');
    } catch (err) {
      console.error('Error fetching cart:', err);
      setError(err.response?.data?.message || 'Failed to fetch cart');
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    if (quantity < 1) return;
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `${BASE_URL}/api/cart/update`,
        { productId: itemId, quantity },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log('Updated cart:', response.data);
      setCart(response.data.cart);
      setError('');
    } catch (err) {
      console.error('Error updating quantity:', err);
      setError(err.response?.data?.message || 'Failed to update quantity');
    }
  };

  const removeItem = async (itemId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(
        `${BASE_URL}/api/cart/remove/${itemId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log('Removed item:', response.data);
      setCart(response.data.cart);
      setError('');
    } catch (err) {
      console.error('Error removing item:', err);
      setError(err.response?.data?.message || 'Failed to remove item');
    }
  };

  const clearCart = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(`${BASE_URL}/api/cart/clear`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log('Cleared cart:', response.data);
      setCart(response.data.cart);
      setError('');
    } catch (err) {
      console.error('Error clearing cart:', err);
      setError(err.response?.data?.message || 'Failed to clear cart');
    }
  };

  const calculateTotal = () => {
    return cart.items
      .reduce((total, item) => total + item.price * item.quantity, 0)
      .toFixed(2);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Header />
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading cart...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-heading font-bold text-foreground mb-6">
          Your Cart
        </h1>
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-center">
            <p className="text-red-600">{error}</p>
          </div>
        )}
        {cart.items.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p>Your cart is empty.</p>
            <button
              className="mt-4 bg-primary text-primary-foreground py-2 px-6 rounded-lg hover:bg-primary/90 transition-colors duration-200 font-semibold"
              onClick={() => navigate('/product-discovery')}
            >
              Shop Now
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {cart.items.map((item) => (
              <div
                key={item._id}
                className="flex items-center border border-border rounded-lg p-4 bg-white shadow-soft"
              >
                <img
                  src={item.image ? `${BASE_URL}${item.image}` : 'https://via.placeholder.com/80'}
                  alt={item.productName}
                  className="w-20 h-20 object-cover rounded mr-4"
                  onError={(e) => (e.target.src = 'https://via.placeholder.com/80')}
                />
                <div className="flex-grow">
                  <h3 className="font-semibold text-foreground">
                    {item.productName} {item.variantName ? `(${item.variantName})` : ''}
                  </h3>
                  <p className="text-muted-foreground">
                    ${item.price.toFixed(2)} x {item.quantity} = $
                    {(item.price * item.quantity).toFixed(2)}
                  </p>
                  <div className="flex items-center mt-2">
                    <button
                      className="border border-border text-foreground py-1 px-2 rounded-lg hover:bg-muted disabled:opacity-50"
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M20 12H4"
                        />
                      </svg>
                    </button>
                    <span className="mx-2 text-foreground">{item.quantity}</span>
                    <button
                      className="border border-border text-foreground py-1 px-2 rounded-lg hover:bg-muted"
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M12 4v16m8-8H4"
                        />
                      </svg>
                    </button>
                    <button
                      className="ml-4 text-red-500 hover:text-red-600"
                      onClick={() => removeItem(item._id)}
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <div className="border border-border rounded-lg p-6 bg-card">
              <h2 className="text-xl font-semibold text-foreground mb-4">Cart Summary</h2>
              <div className="flex justify-between mb-4">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-semibold text-foreground">${calculateTotal()}</span>
              </div>
              <div className="flex justify-between mb-4">
                <span className="text-muted-foreground">Shipping</span>
                <span className="text-muted-foreground">Free</span>
              </div>
              <div className="flex justify-between mb-6">
                <span className="font-semibold text-foreground">Total</span>
                <span className="font-semibold text-primary">${calculateTotal()}</span>
              </div>
              <div className="flex justify-between items-center">
                <button
                  className="border border-red-500 text-red-500 py-2 px-4 rounded-lg hover:bg-red-500 hover:text-primary-foreground transition-colors duration-200"
                  onClick={clearCart}
                >
                  Clear Cart
                </button>
                <button
                  className="bg-primary text-primary-foreground py-2 px-4 rounded-lg hover:bg-primary/90 transition-colors duration-200 font-semibold"
                  onClick={() => navigate('/checkout')}
                >
                  Proceed to Checkout
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Cart;