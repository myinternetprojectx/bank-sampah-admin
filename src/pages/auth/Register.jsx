import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../../api/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const [form, setForm] = useState({
    nama: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      // 1. Daftarkan ke Firebase Auth
      const res = await createUserWithEmailAndPassword(
        auth,
        form.email,
        form.password
      );

      const user = res.user;

      // 2. Simpan data admin ke Firestore
      await setDoc(doc(db, "users", user.uid), {
        nama: form.nama,
        email: form.email,
        role: "admin",
        status: "active",
        createdAt: serverTimestamp(),
      });

      alert("Admin berhasil dibuat!");
      navigate("/login");

    } catch (err) {
      console.error(err);
      setErrorMsg(err.message);
    }

    setLoading(false);
  };

  return (
    <div className="h-screen flex items-center justify-center bg-gray-100 px-4">
      <form
        onSubmit={handleRegister}
        className="bg-white shadow-lg rounded-xl p-6 w-full max-w-md"
      >
        <h2 className="text-2xl font-semibold mb-4 text-center">
          Register Admin
        </h2>

        {errorMsg && (
          <p className="mb-3 text-sm text-red-500">{errorMsg}</p>
        )}

        <div className="mb-4">
          <label className="font-medium">Nama</label>
          <input
            type="text"
            name="nama"
            value={form.nama}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border rounded-lg"
            placeholder="Nama lengkap"
          />
        </div>

        <div className="mb-4">
          <label className="font-medium">Email</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border rounded-lg"
            placeholder="Email admin"
          />
        </div>

        <div className="mb-6">
          <label className="font-medium">Password</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border rounded-lg"
            placeholder="Minimal 6 karakter"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          {loading ? "Mendaftarkan..." : "Register Admin"}
        </button>
      </form>
    </div>
  );
}
