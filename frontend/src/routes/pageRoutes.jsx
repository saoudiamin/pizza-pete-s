import { useNavigate, useParams } from "react-router-dom";
import { useApp, CURRENCY } from "../context/AppContext.jsx";
import Home from "../pages/Home/Home.jsx";
import MenuPage from "../pages/MenuPage";
import PizzaDetailsPage from "../pages/PizzaDetailsPage";
import ComposerPage from "../pages/ComposerPage";
import MesCommandes from "../pages/MesCommandes";
import Profile from "../pages/Profile.jsx";
import CartPage from "../pages/CartPage";
import AdminOrders from "../pages/AdminOrders";
import AdminCatalogue from "../pages/AdminCatalogue";
import AdminJackpot from "../pages/AdminJackpot";
import JackpotPage from "../pages/JackpotPage";
import Login from "../pages/Login.jsx";
import Register from "../pages/Register.jsx";

// Chaque composant relie une page aux donnees et actions de l'application.

export function HomeRoute() {
  const { t, goTo } = useApp();
  return <Home t={t} onGoToComposer={() => goTo("composer")} onGoToMenu={() => goTo("menu")} />;
}

export function MenuRoute() {
  const { t, currentUserId, fetchCart, setSelectedPizzaId, goTo } = useApp();
  const navigate = useNavigate();
  return (
    <MenuPage
      t={t}
      userId={currentUserId}
      currency={CURRENCY}
      onCartUpdated={fetchCart}
      onSelectPizzaDetails={(id) => navigate(`/pizza/${id}`)}
      onCustomizePizza={(id) => {
        setSelectedPizzaId(id);
        goTo("composer");
      }}
    />
  );
}

export function PizzaDetailsRoute() {
  const { t, setSelectedPizzaId, goTo } = useApp();
  const { id } = useParams();
  return (
    <PizzaDetailsPage
      t={t}
      pizzaId={id}
      currency={CURRENCY}
      onBackToMenu={() => goTo("menu")}
      onCustomizePizza={(pizzaId) => {
        setSelectedPizzaId(pizzaId);
        goTo("composer");
      }}
    />
  );
}

export function ComposerRoute() {
  const { t, currentUserId, selectedPizzaId, fetchCart, goTo } = useApp();
  return (
    <ComposerPage
      t={t}
      userId={currentUserId}
      currency={CURRENCY}
      initialPizzaId={selectedPizzaId}
      onCartUpdated={fetchCart}
      onGoToCart={() => goTo("panier")}
    />
  );
}

export function OrdersRoute() {
  const { t, orders, isConnected, handleToggleFavorite, handleReorder, goTo } = useApp();
  return (
    <MesCommandes
      t={t}
      orders={orders}
      isConnected={isConnected}
      onToggleFavorite={handleToggleFavorite}
      onReorder={handleReorder}
      onConnectClick={() => goTo("login")}
      currency={CURRENCY}
    />
  );
}

export function ProfileRoute() {
  const { t, setAvatarUrl, goTo } = useApp();
  return <Profile t={t} onConnectClick={() => goTo("login")} onAvatarUpdated={setAvatarUrl} />;
}

export function CartRoute() {
  const { t, currentUserId, cart, isConnected, setLoginNotice, fetchCart, handleOrderConfirmed, goTo } = useApp();
  return (
    <CartPage
      t={t}
      userId={currentUserId}
      cart={cart}
      isConnected={isConnected}
      onRequireLogin={() => {
        setLoginNotice(t.loginRequired);
        goTo("login");
      }}
      onCartUpdated={fetchCart}
      onBackToComposer={() => goTo("composer")}
      onOrderConfirmed={handleOrderConfirmed}
    />
  );
}

export function AdminOrdersRoute() {
  const { t, adminOrders, handleChangeStatus, fetchAdminByStatus } = useApp();
  return (
    <AdminOrders
      t={t}
      orders={adminOrders}
      onChangeStatus={handleChangeStatus}
      onFilterStatus={fetchAdminByStatus}
      currency={CURRENCY}
    />
  );
}

export function AdminCatalogueRoute() {
  const { t } = useApp();
  return <AdminCatalogue t={t} />;
}

export function AdminJackpotRoute() {
  const { t, lang } = useApp();
  return <AdminJackpot t={t} lang={lang} />;
}

export function JackpotRoute() {
  const { t, isConnected, fetchCart, goTo } = useApp();
  return (
    <JackpotPage
      t={t}
      isConnected={isConnected}
      onConnectClick={() => goTo("login")}
      onCartUpdated={fetchCart}
      onGoToCart={() => goTo("panier")}
    />
  );
}

export function LoginRoute() {
  const { t, loginNotice, setLoginNotice, goTo } = useApp();
  return (
    <Login
      t={t}
      successMessage={loginNotice}
      onSuccess={(loggedUser) => {
        setLoginNotice("");
        goTo(loggedUser?.role === "ADMIN" ? "admin" : "menu");
      }}
      onGoToRegister={() => {
        setLoginNotice("");
        goTo("register");
      }}
    />
  );
}

export function RegisterRoute() {
  const { t, setLoginNotice, goTo } = useApp();
  return (
    <Register
      t={t}
      onSuccess={() => {
        setLoginNotice(t.accountCreated);
        goTo("login");
      }}
      onGoToLogin={() => {
        setLoginNotice("");
        goTo("login");
      }}
    />
  );
}