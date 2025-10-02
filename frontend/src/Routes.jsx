import React from "react";
import { BrowserRouter, Routes as RouterRoutes, Route } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import ErrorBoundary from "./components/ErrorBoundary";
import { ProtectedRoute } from "./utils/auth.jsx";
import Homepage from "./pages/homepage";
import UserDashboard from "./pages/user-dashboard";
import ShoppingCartCheckout from "./pages/shopping-cart-checkout";
import ProductDiscovery from "./pages/product-discovery";
import ProductDetail from "./pages/product-detail";
import AboutEarthenEchoes from "./pages/about-earthen-echoes";
import NotFound from "./pages/NotFound";
import Login from "./pages/login";
import Signup from "./pages/signup";
import Admin from "./pages/admin";
import ManageProducts from "./pages/ManageProducts";
import Cart from "./pages/cart";

const Routes = () => {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <ScrollToTop />
        <RouterRoutes>
          <Route path="/" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/homepage" element={<Homepage />} />
          <Route path="/user-dashboard" element={<UserDashboard />} />
          <Route path="/shopping-cart-checkout" element={<ShoppingCartCheckout />} />
          <Route path="/product-discovery" element={<ProductDiscovery />} />
          <Route path="/product-detail/:id" element={<ProductDetail />} />
          <Route path="/about-earthen-echoes" element={<AboutEarthenEchoes />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly={true}>
                <Admin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manageProducts"
            element={
              <ProtectedRoute adminOnly={true}>
                <ManageProducts />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <Cart />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </RouterRoutes>
      </ErrorBoundary>
    </BrowserRouter>
  );
};

export default Routes;