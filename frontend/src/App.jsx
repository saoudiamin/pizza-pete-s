import { Routes, Route, Navigate } from "react-router-dom";

import Header from "./components/Header/Header.jsx";

import Home from "./pages/Home/Home.jsx";
import Profile from "./pages/Profile/Profile.jsx";
import Orders from "./pages/Orders/Orders.jsx";

import "./App.css";

function App() {
  return (
    <>
      <Header />

      <Routes>
        {/* Page d'accueil */}
        <Route path="/" element={<Home />} />

        {/* Profil utilisateur */}
        <Route path="/profil" element={<Profile />} />

        {/* Mes commandes */}
        <Route path="/mes-commandes" element={<Orders />} />

        {/* Redirection si l'URL n'existe pas */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;