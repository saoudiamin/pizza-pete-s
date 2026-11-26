
import { useState } from "react";
import AuthContext from "./AuthContext.js";

export default function AuthProvider({ children }) {

  // Utilisateur temporaire pour tester la page Profile
  const [user, setUser] = useState({
    idUtilisateur: 1,
    prenom: "Nourane",
    nom: "Sanaa",
    email: "test@example.com",
    telephone: "00000000",
    adresse: "Adresse de test",
    ville: "Tunis",
    role: "CLIENT",
    actif: true
  });

  function updateUser(updatedUser) {
    setUser(updatedUser);
  }

  return (
    <AuthContext.Provider value={{ user, setUser, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}
