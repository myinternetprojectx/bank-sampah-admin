// src/components/Routes/ProtectedRoute.jsx
import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { auth } from "../../api/firebase";

export default function ProtectedRoute({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listener Firebase Auth untuk cek login
    const unsubscribe = auth.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    // Cleanup
    return () => unsubscribe();
  }, []);

  if (loading) {
    // Bisa diganti dengan spinner/loading screen
    return <p>Loading...</p>;
  }

  // Jika belum login → redirect ke login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Jika sudah login → tampilkan halaman
  return children;
}
