
import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";
import ScrollToTop from "./components/ScrollToTop";
import ProtectedRoute from "./components/ProtectedRoute";
import CustomerRoute from "./components/CustomerRoute";
import AdminProtectedRoute from "./components/Admin/AdminProtectedRoute";
import AdminLayout from "./layouts/AdminLayout";
import ToastProvider from "./components/Toast/ToastProvider";

import Home from "./pages/home/Home";
import Collections from "./pages/collections/Collections";
import About from "./pages/about/About";
import Contact from "./pages/contact/Contact";
import Cart from "./pages/cart/Cart";
import Checkout from "./pages/checkout/Checkout";
import Wishlist from "./pages/wishlist/Wishlist";
import ProductDetails from "./pages/productDetails/ProductDetails";
import Login from "./pages/login/Login";
import Orders from "./pages/orders/Orders";
import OrderDetails from "./pages/orderDetails/OrderDetails";
import Profile from "./pages/profile/Profile";

import AdminDashboard from "./pages/admin/dashboard/AdminDashboard";
import AdminProducts from "./pages/admin/products/AdminProducts";
import AdminUsers from "./pages/admin/users/AdminUsers";
import AdminOrders from "./pages/admin/orders/AdminOrders";
import AdminMessages from "./pages/admin/messages/AdminMessages";
import AdminProfile from "./pages/admin/profile/AdminProfile";
import AccountStatusGuard from "./components/AccountStatusGuard";

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const { user, isLoggedIn } = useSelector((state) => state.auth);

  const isAdminUser = isLoggedIn && user?.role?.toLowerCase() === "admin";
  const isAdminRoute = location.pathname.startsWith("/admin");
  const showCustomerLayout = !isAdminRoute && !isAdminUser;

  useEffect(() => {
    if (!isAdminUser) return;

    const handlePopState = () => {
      navigate("/admin/dashboard", { replace: true });
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [isAdminUser, navigate]);

  return (
    <div className="min-h-screen w-full">
      <ScrollToTop />
      <AccountStatusGuard />
      <ToastProvider />

      {showCustomerLayout && <Navbar />}

      <Routes>
        {/* Customer Routes */}
        <Route element={<CustomerRoute />}>
          <Route path="/" element={<Home />} />

          <Route path="/collections" element={<Collections />} />

          <Route path="/about" element={<About />} />

          <Route path="/contact" element={<Contact />} />

          <Route path="/login" element={<Login />} />

          <Route path="/product/:id" element={<ProductDetails />} />

          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <Cart />
              </ProtectedRoute>
            }
          />

          <Route
            path="/wishlist"
            element={
              <ProtectedRoute>
                <Wishlist />
              </ProtectedRoute>
            }
          />

          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />

          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <Orders />
              </ProtectedRoute>
            }
          />

          <Route
            path="/orders/:id"
            element={
              <ProtectedRoute>
                <OrderDetails />
              </ProtectedRoute>
            }
          />

          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <AdminProtectedRoute>
              <AdminLayout />
            </AdminProtectedRoute>
          }
        >
          <Route
            index
            element={<Navigate to="/admin/dashboard" replace />}
          />

          <Route
            path="dashboard"
            element={<AdminDashboard />}
          />

          <Route
            path="products"
            element={<AdminProducts />}
          />

          <Route
            path="users"
            element={<AdminUsers />}
          />

          <Route
            path="orders"
            element={<AdminOrders />}
          />

          <Route
            path="messages"
            element={<AdminMessages />}
          />

          <Route
            path="profile"
            element={<AdminProfile />}
          />

          <Route
            path="*"
            element={<Navigate to="/admin/dashboard" replace />}
          />
        </Route>
      </Routes>

      {showCustomerLayout && <Footer />}
    </div>
  );
}
