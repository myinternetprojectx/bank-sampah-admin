import React, { useEffect, useState } from "react";
import {
  getAllRewards,
  addReward,
  updateReward,
  deleteReward,
} from "../../api/rewardApi";
import { 
  Gift, 
  Edit2, 
  Trash2, 
  Plus,
  Package,
  FileText,  // <-- TAMBAHKAN INI
  Star
} from "lucide-react";
import "./Reward.css";  // <-- PASTIKAN NAMA FILE BENAR

export default function RewardList() {
  const [rewards, setRewards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const [form, setForm] = useState({
    nama: "",
    description: "",
    poinCost: "",
    stok: "",
  });

  // Debug modal state
  useEffect(() => {
    console.log("Modal state:", modalOpen);
  }, [modalOpen]);

  // =====================
  // LOAD DATA
  // =====================
  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getAllRewards();
      console.log("Rewards loaded:", data);
      setRewards(data);
    } catch (error) {
      console.error("Error loading rewards:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // =====================
  // SUBMIT
  // =====================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.nama || !form.poinCost || !form.stok) {
      alert("Nama, poin, dan stok wajib diisi");
      return;
    }

    try {
      if (isEdit) {
        await updateReward(selectedId, form);
        alert("✅ Reward berhasil diperbarui");
      } else {
        await addReward(form);
        alert("✅ Reward berhasil ditambahkan");
      }
      resetForm();
      loadData();
    } catch (error) {
      console.error("Error saving reward:", error);
      alert("❌ Gagal menyimpan reward");
    }
  };

  const resetForm = () => {
    console.log("Resetting form...");
    setModalOpen(false);
    setIsEdit(false);
    setSelectedId(null);
    setForm({ 
      nama: "", 
      description: "", 
      poinCost: "", 
      stok: "" 
    });
  };

  // Fungsi khusus untuk buka modal tambah
  const openAddModal = () => {
    console.log("Opening add modal...");
    resetForm();
    setModalOpen(true);
    setIsEdit(false);
  };

  // =====================
  // EDIT
  // =====================
  const openEdit = (r) => {
    console.log("Opening edit modal for:", r);
    setIsEdit(true);
    setSelectedId(r.id);
    setForm({
      nama: r.nama,
      description: r.description || "",
      poinCost: r.poinCost,
      stok: r.stok,
    });
    setModalOpen(true);
  };

  // =====================
  // DELETE
  // =====================
  const handleDelete = async (id) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus reward ini?")) return;
    try {
      await deleteReward(id);
      alert("✅ Reward berhasil dihapus");
      loadData();
    } catch (error) {
      console.error("Error deleting reward:", error);
      alert("❌ Gagal menghapus reward");
    }
  };

  // Format points with comma separator
  const formatPoints = (points) => {
    return points.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  return (
    <div className="reward-container">
      {/* Header */}
      <div className="reward-header">
        <div className="reward-title-section">
          <div className="reward-title-icon">
            <Gift />
          </div>
          <div className="reward-title-content">
            <h1>🎁 Manajemen Reward</h1>
            <p className="reward-subtitle">
              Total {rewards.length} reward tersedia • Kelola hadiah untuk pengguna
            </p>
          </div>
        </div>
        
        <button
          className="add-reward-btn"
          onClick={openAddModal}  // <-- Gunakan fungsi khusus
        >
          <Plus size={20} />
          <span>Tambah Reward Baru</span>
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="reward-loading">
          <div className="reward-loading-spinner"></div>
          <p className="reward-loading-text">Memuat data reward...</p>
        </div>
      ) : rewards.length === 0 ? (
        <div className="reward-empty-state">
          <div className="reward-empty-icon">
            <Gift size={32} />
          </div>
          <h3 className="reward-empty-title">Belum ada reward</h3>
          <p className="reward-empty-description">
            Mulai dengan menambahkan reward pertama Anda untuk memotivasi pengguna
          </p>
          <button
            className="create-first-reward-btn"
            onClick={openAddModal}  // <-- Gunakan fungsi khusus
          >
            Tambah Reward Pertama
          </button>
        </div>
      ) : (
        <div className="rewards-grid-container">
          <table className="rewards-grid">
            <thead>
              <tr>
                <th>Reward</th>
                <th>Poin Dibutuhkan</th>
                <th>Stok</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rewards.map((r) => (
                <tr key={r.id}>
                  {/* Name Cell */}
                  <td>
                    <div className="reward-name-cell">
                      <div className="reward-icon">
                        {r.nama.charAt(0).toUpperCase()}
                      </div>
                      <div className="reward-name-info">
                        <div className="reward-name">{r.nama}</div>
                        <div className="reward-description">
                          {r.description || "Tidak ada deskripsi"}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Points Cell */}
                  <td>
                    <div className="points-cell">
                      <div className="points-badge">
                        {formatPoints(r.poinCost)} poin
                      </div>
                    </div>
                  </td>

                  {/* Stock Cell */}
                  <td>
                    <div className="stock-cell">
                      {r.stok} unit
                    </div>
                  </td>

                  {/* Status Cell */}
                  <td>
                    <span className={`status-cell ${r.active ? 'status-active' : 'status-inactive'}`}>
                      {r.active ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>

                  {/* Actions Cell */}
                  <td>
                    <div className="actions-cell">
                      <button
                        className="action-btn edit-btn"
                        onClick={() => openEdit(r)}
                        title="Edit reward"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        className="action-btn delete-btn"
                        onClick={() => handleDelete(r.id)}
                        title="Hapus reward"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal - Tambahkan console.log untuk debugging */}
      {modalOpen ? (
        <div 
          className="modal-overlay" 
          onClick={() => {
            console.log("Modal overlay clicked");
            resetForm();
          }}
          style={{ display: 'flex' }}  // <-- Tambahkan inline style untuk testing
        >
          <div 
            className="modal-content" 
            onClick={(e) => {
              console.log("Modal content clicked");
              e.stopPropagation();
            }}
            style={{ background: 'white' }}  // <-- Tambahkan inline style untuk testing
          >
            <div className="modal-header">
              <h2 className="modal-title">
                {isEdit ? "✏️ Edit Reward" : "🎁 Tambah Reward Baru"}
              </h2>
              <button 
                className="modal-close" 
                onClick={resetForm}
                type="button"
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <form className="reward-form" onSubmit={handleSubmit}>
                {/* Nama */}
                <div className="form-group">
                  <label className="form-label required">
                    <Package size={16} />
                    Nama Reward
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Contoh: Voucher Belanja, Tiket Bioskop, Paket Sembako"
                    value={form.nama}
                    onChange={(e) => setForm({ ...form, nama: e.target.value })}
                    required
                  />
                </div>

                {/* Deskripsi */}
                <div className="form-group">
                  <label className="form-label">
                    <FileText size={16} />
                    Deskripsi (Opsional)
                  </label>
                  <textarea
                    className="form-textarea"
                    placeholder="Deskripsikan reward dengan detail, syarat dan ketentuan..."
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    rows="3"
                  />
                </div>

                {/* Poin Cost */}
                <div className="form-group">
                  <label className="form-label required">
                    <Star size={16} />
                    Poin Dibutuhkan
                  </label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="Contoh: 1000"
                    value={form.poinCost}
                    onChange={(e) => setForm({ ...form, poinCost: e.target.value })}
                    min="0"
                    required
                  />
                </div>

                {/* Stok */}
                <div className="form-group">
                  <label className="form-label required">
                    <Package size={16} />
                    Stok Tersedia
                  </label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="Jumlah unit yang tersedia"
                    value={form.stok}
                    onChange={(e) => setForm({ ...form, stok: e.target.value })}
                    min="0"
                    required
                  />
                </div>

                {/* Form Actions */}
                <div className="form-actions">
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={resetForm}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="submit-btn"
                  >
                    {isEdit ? "Perbarui Reward" : "Simpan Reward"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      ) : (
        console.log("Modal is not open")
      )}
    </div>
  );
}