import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar/Navbar.jsx";
import Footer from "../components/Footer/Footer.jsx";
import { useApp } from "../context/AppContext.jsx";
import "../navbarControls.css";

export default function MainLayout() {
  const { t, error, goTo } = useApp();

  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">
        {error && <p className="feedback-error center-error">{t[error] || error}</p>}
        <Outlet />
      </main>
      <Footer onNavigate={goTo} t={t} />
    </div>
  );
}