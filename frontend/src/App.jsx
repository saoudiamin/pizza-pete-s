
import { Routes, Route } from "react-router-dom";

import Profile from "./pages/Profile/Profile.jsx";
import Orders from "./pages/Orders/Orders.jsx";

import "./App.css";

function App() {
  return (
    <Routes>
      <Route
        path="/profil"
        element={<Profile />}
      />

      <Route
        path="/mes-commandes"
        element={<Orders />}
      />
    </Routes>
  );
}

export default App;
