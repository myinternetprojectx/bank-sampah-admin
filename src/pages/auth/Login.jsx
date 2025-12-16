// src/pages/auth/Login.jsx
import React, { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../../api/firebase";
import { useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      // Login dengan Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Cek role di Firestore
      const docRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        setErrorMsg("Data user tidak ditemukan.");
        await auth.signOut();
        setLoading(false);
        return;
      }

      const userData = docSnap.data();

      if (userData.role !== "admin") {
        setErrorMsg("Hanya admin yang dapat mengakses halaman ini.");
        await auth.signOut();
        setLoading(false);
        return;
      }

      // ======================= PERBAIKAN DI SINI =======================
      // SIMPAN DATA ADMIN KE localStorage
      const adminData = {
        uid: user.uid,
        email: user.email,
        nama_lengkap: userData.nama_lengkap || "Admin",
        name: userData.nama_lengkap || "Admin",
        role: userData.role, // HARUS "admin"
        phone: userData.phone || "",
        nomor_rumah: userData.nomor_rumah || "",
        rt_rw: userData.rt_rw || "",
        total_points: userData.total_points || 0
      };

      // Simpan ke localStorage
      localStorage.setItem("adminUser", JSON.stringify(adminData));
      localStorage.setItem("user", JSON.stringify(adminData)); // Untuk API functions
      localStorage.setItem("isAdminLoggedIn", "true");

      console.log("✅ Login berhasil! Data admin disimpan ke localStorage");
      console.log("adminData:", adminData);
      // ================================================================

      // Simpan preferensi "Remember Me" jika dipilih
      if (rememberMe) {
        localStorage.setItem("rememberedEmail", email);
      } else {
        localStorage.removeItem("rememberedEmail");
      }

      // Login sukses → ke dashboard
      navigate("/");
      
    } catch (err) {
      console.error("Login error:", err);
      if (err.code === "auth/invalid-credential") {
        setErrorMsg("Email atau password salah.");
      } else if (err.code === "auth/too-many-requests") {
        setErrorMsg("Terlalu banyak percobaan login. Silakan coba lagi nanti.");
      } else {
        setErrorMsg("Terjadi kesalahan saat login. Silakan coba lagi.");
      }
    }

    setLoading(false);
  };

  // Cek jika ada email yang diingat
  React.useEffect(() => {
    const rememberedEmail = localStorage.getItem("rememberedEmail");
    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, []);


  return (
    <div className="login-container">
      <div className="login-background">
        <div className="gradient-orange"></div>
        <div className="gradient-red"></div>
        <div className="gradient-yellow"></div>
      </div>
      
      <div className="login-card">
        <div className="login-header">
          <div className="logo-container">
            <div className="logo-circle red">
              <div className="logo-circle orange">
                <div className="logo-circle yellow"></div>
              </div>
            </div>
            <h1 className="logo-text">Admin<span className="logo-highlight">Panel</span></h1>
          </div>
          <h2 className="login-title">Selamat Datang Kembali</h2>
          <p className="login-subtitle">Masuk ke dashboard admin Anda</p>
        </div>

        {errorMsg && (
          <div className="error-alert">
            <svg className="error-icon" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="login-form">
          <div className="input-group">
            <label className="input-label">
              <svg className="input-icon" viewBox="0 0 20 20" fill="currentColor">
                <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
              </svg>
              <span>Email</span>
            </label>
            <input
              type="email"
              className="login-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label">
              <svg className="input-icon" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
              </svg>
              <span>Password</span>
            </label>
            <input
              type="password"
              className="login-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <div className="login-options">
            <label className="checkbox-container">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="checkbox-input"
              />
              <span className="checkbox-label">Ingat saya</span>
            </label>
            <a href="#" className="forgot-link">Lupa password?</a>
          </div>

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? (
              <span className="button-loading">
                <span className="spinner"></span>
                Memproses...
              </span>
            ) : (
              <span className="button-content">
                <svg className="button-icon" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M3 3a1 1 0 011 1v12a1 1 0 11-2 0V4a1 1 0 011-1zm7.707 3.293a1 1 0 010 1.414L9.414 9H17a1 1 0 110 2H9.414l1.293 1.293a1 1 0 01-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Masuk ke Dashboard
              </span>
            )}
          </button>
        </form>

        <div className="login-footer">
          <p className="footer-text">
            Butuh bantuan? <a href="#" className="footer-link">Hubungi administrator</a>
          </p>
          <div className="footer-separator">
            <span className="separator-line"></span>
            <span className="separator-text">atau</span>
            <span className="separator-line"></span>
          </div>
          <button className="alternative-button">
            <svg className="alternative-icon" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Masuk dengan Google
          </button>
        </div>
      </div>

      <div className="login-decoration">
        <div className="decoration-circle red"></div>
        <div className="decoration-circle orange"></div>
        <div className="decoration-circle yellow"></div>
      </div>
    </div>
  );
}