import { Routes, Route, Navigate } from "react-router-dom";
import Header from "./components/Header.jsx";
import BackgroundVideo from "./components/BackgroundVideo.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import "./App.css";

export default function App() {
  return (
    <>
      <BackgroundVideo />
      <Header />
      <div className="app-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <footer className="footer">© 2026 Pizza Pete's — ISG Bizerte</footer>
    </>
  );
}
