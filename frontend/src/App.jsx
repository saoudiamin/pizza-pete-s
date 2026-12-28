import { Navigate, Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/MainLayout.jsx";
import RequireAdmin from "./routes/RequireAdmin.jsx";
import {
  HomeRoute,
  MenuRoute,
  PizzaDetailsRoute,
  ComposerRoute,
  OrdersRoute,
  ProfileRoute,
  CartRoute,
  JackpotRoute,
  LoginRoute,
  RegisterRoute,
  AdminOrdersRoute,
  AdminCatalogueRoute,
  AdminJackpotRoute,
} from "./routes/pageRoutes.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<HomeRoute />} />
        <Route path="menu" element={<MenuRoute />} />
        <Route path="pizza/:id" element={<PizzaDetailsRoute />} />
        <Route path="composer" element={<ComposerRoute />} />
        <Route path="orders" element={<OrdersRoute />} />
        <Route path="cart" element={<CartRoute />} />
        <Route path="jackpot" element={<JackpotRoute />} />
        <Route path="profile" element={<ProfileRoute />} />
        <Route path="login" element={<LoginRoute />} />
        <Route path="register" element={<RegisterRoute />} />

        <Route path="admin" element={<RequireAdmin><AdminOrdersRoute /></RequireAdmin>} />
        <Route path="admin/catalogue" element={<RequireAdmin><AdminCatalogueRoute /></RequireAdmin>} />
        <Route path="admin/jackpot" element={<RequireAdmin><AdminJackpotRoute /></RequireAdmin>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}