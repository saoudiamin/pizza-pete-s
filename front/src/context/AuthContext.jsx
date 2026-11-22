import { createContext, useContext, useState } from "react";
import * as auth from "../services/authService.jsx";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(auth.getSession());

  const value = {
    user,
    login: async (email, password) => {
      const u = await auth.login(email, password);
      setUser(u);
      return u; // la page de connexion s'en sert pour rediriger selon le rôle
    },
    register: async (form) => setUser(await auth.register(form)),
    logout: () => {
      auth.logout();
      setUser(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
