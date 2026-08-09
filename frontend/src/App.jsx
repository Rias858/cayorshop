import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminProtectedRoute from "./components/AdminProtectedRoute";
import DelivererProtectedRoute from "./components/DelivererProtectedRoute";
import Loader from "./components/Loader";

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
import Loyalty from "./pages/Loyalty";
import About from "./pages/About";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

// Les espaces admin et livreur sont chargés à la demande (code-splitting) :
// cela réduit le poids du bundle initial téléchargé par les clients de la boutique.
const AdminLogin = lazy(() => import("./admin/AdminLogin"));
const AdminLayout = lazy(() => import("./admin/AdminLayout"));
const Dashboard = lazy(() => import("./admin/Dashboard"));
const Products = lazy(() => import("./admin/Products"));
const ProductForm = lazy(() => import("./admin/ProductForm"));
const Categories = lazy(() => import("./admin/Categories"));
const Orders = lazy(() => import("./admin/Orders"));
const OrderDetail = lazy(() => import("./admin/OrderDetail"));
const ThankYouCard = lazy(() => import("./admin/ThankYouCard"));
const Deliverers = lazy(() => import("./admin/Deliverers"));
const Reviews = lazy(() => import("./admin/Reviews"));
const Messages = lazy(() => import("./admin/Messages"));
const LoyaltyAdmin = lazy(() => import("./admin/Loyalty"));
const Customers = lazy(() => import("./admin/Customers"));
const Settings = lazy(() => import("./admin/Settings"));

const DelivererLogin = lazy(() => import("./deliverer/DelivererLogin"));
const DelivererLayout = lazy(() => import("./deliverer/DelivererLayout"));
const DelivererDeliveries = lazy(() => import("./deliverer/DelivererDeliveries"));

function ShopLayout({ children }) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

function LazyPage({ children }) {
  return <Suspense fallback={<Loader label="Chargement..." />}>{children}</Suspense>;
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
      <Route path="/fidelite" element={<ShopLayout><Loyalty /></ShopLayout>} />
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
      <Route path="/admin/login" element={<LazyPage><AdminLogin /></LazyPage>} />
      <Route
        path="/admin/commandes/:id/carte"
        element={
          <LazyPage>
            <AdminProtectedRoute><ThankYouCard /></AdminProtectedRoute>
          </LazyPage>
        }
      />
      <Route
        path="/admin"
        element={
          <LazyPage>
            <AdminProtectedRoute><AdminLayout /></AdminProtectedRoute>
          </LazyPage>
        }
      >
        <Route index element={<LazyPage><Dashboard /></LazyPage>} />
        <Route path="produits" element={<LazyPage><Products /></LazyPage>} />
        <Route path="produits/nouveau" element={<LazyPage><ProductForm /></LazyPage>} />
        <Route path="produits/:id" element={<LazyPage><ProductForm /></LazyPage>} />
        <Route path="categories" element={<LazyPage><Categories /></LazyPage>} />
        <Route path="commandes" element={<LazyPage><Orders /></LazyPage>} />
        <Route path="commandes/:id" element={<LazyPage><OrderDetail /></LazyPage>} />
        <Route path="livreurs" element={<LazyPage><Deliverers /></LazyPage>} />
        <Route path="avis" element={<LazyPage><Reviews /></LazyPage>} />
        <Route path="messages" element={<LazyPage><Messages /></LazyPage>} />
        <Route path="fidelite" element={<LazyPage><LoyaltyAdmin /></LazyPage>} />
        <Route path="clients" element={<LazyPage><Customers /></LazyPage>} />
        <Route path="parametres" element={<LazyPage><Settings /></LazyPage>} />
      </Route>

      {/* Espace livreur */}
      <Route path="/livreur/login" element={<LazyPage><DelivererLogin /></LazyPage>} />
      <Route
        path="/livreur"
        element={
          <LazyPage>
            <DelivererProtectedRoute><DelivererLayout /></DelivererProtectedRoute>
          </LazyPage>
        }
      >
        <Route index element={<LazyPage><DelivererDeliveries /></LazyPage>} />
      </Route>

      <Route path="*" element={<ShopLayout><NotFound /></ShopLayout>} />
    </Routes>
  );
}
