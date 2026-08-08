import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminProtectedRoute from "./components/AdminProtectedRoute";

import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderConfirmation from "./pages/OrderConfirmation";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Account from "./pages/Account";
import MyOrders from "./pages/MyOrders";
import OrderTracking from "./pages/OrderTracking";
import About from "./pages/About";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

import AdminLogin from "./admin/AdminLogin";
import AdminLayout from "./admin/AdminLayout";
import Dashboard from "./admin/Dashboard";
import Products from "./admin/Products";
import ProductForm from "./admin/ProductForm";
import Categories from "./admin/Categories";
import Orders from "./admin/Orders";
import OrderDetail from "./admin/OrderDetail";
import Customers from "./admin/Customers";
import Settings from "./admin/Settings";

function ShopLayout({ children }) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Espace boutique (public + client) */}
      <Route path="/" element={<ShopLayout><Home /></ShopLayout>} />
      <Route path="/boutique" element={<ShopLayout><Shop /></ShopLayout>} />
      <Route path="/produit/:slug" element={<ShopLayout><ProductDetail /></ShopLayout>} />
      <Route path="/panier" element={<ShopLayout><Cart /></ShopLayout>} />
      <Route path="/commande" element={<ShopLayout><Checkout /></ShopLayout>} />
      <Route path="/confirmation/:orderNumber" element={<ShopLayout><OrderConfirmation /></ShopLayout>} />
      <Route path="/suivi-commande" element={<ShopLayout><OrderTracking /></ShopLayout>} />
      <Route path="/connexion" element={<ShopLayout><Login /></ShopLayout>} />
      <Route path="/inscription" element={<ShopLayout><Register /></ShopLayout>} />
      <Route path="/a-propos" element={<ShopLayout><About /></ShopLayout>} />
      <Route path="/contact" element={<ShopLayout><Contact /></ShopLayout>} />
      <Route
        path="/mon-compte"
        element={<ShopLayout><ProtectedRoute><Account /></ProtectedRoute></ShopLayout>}
      />
      <Route
        path="/mes-commandes"
        element={<ShopLayout><ProtectedRoute><MyOrders /></ProtectedRoute></ShopLayout>}
      />

      {/* Espace administrateur */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin"
        element={
          <AdminProtectedRoute>
            <AdminLayout />
          </AdminProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="produits" element={<Products />} />
        <Route path="produits/nouveau" element={<ProductForm />} />
        <Route path="produits/:id" element={<ProductForm />} />
        <Route path="categories" element={<Categories />} />
        <Route path="commandes" element={<Orders />} />
        <Route path="commandes/:id" element={<OrderDetail />} />
        <Route path="clients" element={<Customers />} />
        <Route path="parametres" element={<Settings />} />
      </Route>

      <Route path="*" element={<ShopLayout><NotFound /></ShopLayout>} />
    </Routes>
  );
}
