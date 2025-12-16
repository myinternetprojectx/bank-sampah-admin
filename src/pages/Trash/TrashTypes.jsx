import { useEffect, useState } from "react";
import {
  getAllTrashTypes,
  addTrashType,
  updateTrashType,
  deleteTrashType,
} from "../../api/trashApi";
import "./TrashTypes.css";

export default function TrashTypes() {
  const [trashList, setTrashList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    pointPerKg: "",
  });
  const [message, setMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "name", direction: "ascending" });

  // ----------------------------------------------------
  // LOAD DATA
  // ----------------------------------------------------
  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getAllTrashTypes();
      setTrashList(data);
    } catch (error) {
      console.error(error);
      showMessage("Gagal memuat data.", "error");
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // ----------------------------------------------------
  // SEARCH & SORT
  // ----------------------------------------------------
  const filteredTrashList = trashList.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedTrashList = [...filteredTrashList].sort((a, b) => {
    if (sortConfig.key === "pointPerKg") {
      const aValue = parseFloat(a.pointPerKg) || 0;
      const bValue = parseFloat(b.pointPerKg) || 0;
      return sortConfig.direction === "ascending" ? aValue - bValue : bValue - aValue;
    }
    
    if (a[sortConfig.key] < b[sortConfig.key]) {
      return sortConfig.direction === "ascending" ? -1 : 1;
    }
    if (a[sortConfig.key] > b[sortConfig.key]) {
      return sortConfig.direction === "ascending" ? 1 : -1;
    }
    return 0;
  });

  const requestSort = (key) => {
    let direction = "ascending";
    if (sortConfig.key === key && sortConfig.direction === "ascending") {
      direction = "descending";
    }
    setSortConfig({ key, direction });
  };

  // ----------------------------------------------------
  // FORM HANDLER
  // ----------------------------------------------------
  const openAddModal = () => {
    setEditingItem(null);
    setForm({ name: "", description: "", pointPerKg: "" });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      description: item.description,
      pointPerKg: item.pointPerKg,
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingItem(null);
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // ----------------------------------------------------
  // GENERATE CATEGORY ID
  // ----------------------------------------------------
  const generateCategoryId = (name) => {
    // Convert name to lowercase, replace spaces with hyphens, remove special characters
    const baseId = name
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .substring(0, 30); // Limit length
    
    // Add timestamp for uniqueness
    const timestamp = Date.now().toString(36);
    
    return `${baseId}-${timestamp}`;
  };

  // ----------------------------------------------------
  // SAVE DATA
  // ----------------------------------------------------
 // Di bagian handleSubmit, update menjadi:
const handleSubmit = async () => {
  if (!form.name.trim()) {
    showMessage("Nama jenis sampah wajib diisi.", "error");
    return;
  }
  
  if (!form.pointPerKg || parseFloat(form.pointPerKg) <= 0) {
    showMessage("Poin per kg harus lebih besar dari 0.", "error");
    return;
  }

  try {
    // Prepare data dengan format yang benar
    const wasteCategoryData = {
      nama: form.name,
      description: form.description,
      poinPerKg: parseFloat(form.pointPerKg),
      pointPerKg: parseFloat(form.pointPerKg),
      active: true
    };

    console.log("Menyimpan data:", wasteCategoryData);

    if (editingItem) {
      // Untuk update, pertahankan categoryId yang sudah ada
      wasteCategoryData.categoryId = editingItem.categoryId;
      await updateTrashType(editingItem.id, wasteCategoryData);
      showMessage("Jenis sampah berhasil diperbarui!", "success");
    } else {
      // Untuk data baru, categoryId akan digenerate otomatis di API
      await addTrashType(wasteCategoryData);
      showMessage("Jenis sampah berhasil ditambahkan!", "success");
    }

    closeModal();
    loadData();
  } catch (error) {
    console.error("Error saving data:", error);
    showMessage(error.message || "Terjadi kesalahan saat menyimpan data.", "error");
  }
};

  // ----------------------------------------------------
  // DELETE DATA
  // ----------------------------------------------------
  const handleDelete = async (id) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus jenis sampah ini?")) return;

    try {
      await deleteTrashType(id);
      showMessage("Jenis sampah berhasil dihapus!", "success");
      loadData();
    } catch (error) {
      showMessage("Gagal menghapus data.", "error");
    }
  };

  // ----------------------------------------------------
  // NOTIFICATION
  // ----------------------------------------------------
  const showMessage = (msg, type = "info") => {
    setMessage({ text: msg, type });
    setTimeout(() => setMessage({ text: "", type: "" }), 5000);
  };

  // ----------------------------------------------------
  // RENDER
  // ----------------------------------------------------
  return (
    <div className="trash-types-container">
      {/* Header Section */}
      <div className="trash-types-header">
        <div className="header-title">
          <h1 className="page-title">
            <span className="title-icon">🗑️</span>
            Jenis Sampah
          </h1>
          <p className="page-subtitle">Kelola jenis sampah dan poin yang diberikan</p>
        </div>
        
        <button className="add-button" onClick={openAddModal}>
          <svg className="button-icon" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 3a1 1 0 00-1 1v5H4a1 1 0 100 2h5v5a1 1 0 102 0v-5h5a1 1 0 100-2h-5V4a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          Tambah Jenis Sampah
        </button>
      </div>

      {/* Notification */}
      {message.text && (
        <div className={`notification ${message.type}`}>
          <svg className="notification-icon" viewBox="0 0 20 20" fill="currentColor">
            {message.type === "success" ? (
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            ) : (
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            )}
          </svg>
          <span>{message.text}</span>
        </div>
      )}

      {/* Control Panel */}
      <div className="control-panel">
        <div className="search-box">
          <svg className="search-icon" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
          </svg>
          <input
            type="text"
            placeholder="Cari jenis sampah..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        
      </div>

      {/* Table Section */}
      <div className="table-container">
        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Memuat data jenis sampah...</p>
          </div>
        ) : filteredTrashList.length === 0 ? (
          <div className="empty-state">
            <svg className="empty-icon" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"/>
            </svg>
            <h3>Tidak ada data yang ditemukan</h3>
            <p>
              {searchTerm 
                ? `Tidak ada hasil untuk "${searchTerm}"` 
                : "Belum ada jenis sampah yang ditambahkan."}
            </p>
            {!searchTerm && (
              <button className="empty-action-button" onClick={openAddModal}>
                Tambah Jenis Sampah Pertama
              </button>
            )}
          </div>
        ) : (
          <table className="trash-table">
            <thead>
              <tr>
                <th onClick={() => requestSort("name")} className="sortable-header">
                  Nama Jenis Sampah
                  <svg className={`sort-icon ${sortConfig.key === "name" ? "active" : ""}`} viewBox="0 0 20 20" fill="currentColor">
                    <path d={sortConfig.key === "name" && sortConfig.direction === "descending" 
                      ? "M5 12l5-5 5 5H5z" 
                      : "M5 8l5 5 5-5H5z"} 
                    />
                  </svg>
                </th>
                <th>Deskripsi</th>
                <th onClick={() => requestSort("pointPerKg")} className="sortable-header">
                  Poin per Kg
                  <svg className={`sort-icon ${sortConfig.key === "pointPerKg" ? "active" : ""}`} viewBox="0 0 20 20" fill="currentColor">
                    <path d={sortConfig.key === "pointPerKg" && sortConfig.direction === "descending" 
                      ? "M5 12l5-5 5 5H5z" 
                      : "M5 8l5 5 5-5H5z"} 
                    />
                  </svg>
                </th>
                <th>Category ID</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {sortedTrashList.map((item) => (
                <tr key={item.id} className="table-row">
                  <td>
                    <div className="type-name">
                      <div className={`type-badge ${item.name.toLowerCase().replace(/\s+/g, '-')}`}>
                        {item.name.charAt(0)}
                      </div>
                      <div>
                        <div className="type-title">{item.name}</div>
                        <div className="type-id">ID: {item.id.substring(0, 8)}...</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="type-description">
                      {item.description || "Tidak ada deskripsi"}
                    </div>
                  </td>
                  <td>
                    <div className="points-display">
                      <span className="points-value">{item.pointPerKg}</span>
                      <span className="points-label">poin/kg</span>
                    </div>
                  </td>
                  <td>
                    <div className="category-id-display">
                      <code className="category-id">{item.categoryId || "Belum ada"}</code>
                      {item.categoryId && (
                        <button 
                          className="copy-category-id"
                          onClick={() => {
                            navigator.clipboard.writeText(item.categoryId);
                            showMessage("Category ID berhasil disalin", "success");
                          }}
                          title="Salin Category ID"
                        >
                          Salin
                        </button>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        className="action-button edit-button"
                        onClick={() => openEditModal(item)}
                        title="Edit"
                      >
                        <svg viewBox="0 0 20 20" fill="currentColor">
                          <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                        </svg>
                      </button>
                      <button 
                        className="action-button delete-button"
                        onClick={() => handleDelete(item.id)}
                        title="Hapus"
                      >
                        <svg viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination Info */}
        {!loading && filteredTrashList.length > 0 && (
          <div className="table-footer">
            <div className="pagination-info">
              Menampilkan {filteredTrashList.length} dari {trashList.length} jenis sampah
            </div>
          </div>
        )}
      </div>

      {/* Modal Form */}
      {modalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">
                {editingItem ? "Edit Jenis Sampah" : "Tambah Jenis Sampah Baru"}
              </h2>
              <button className="modal-close" onClick={closeModal}>
                <svg viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 011.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>

            <div className="modal-body">
              {editingItem?.categoryId && (
                <div className="existing-category-info">
                  <div className="info-label">
                    <svg viewBox="0 0 20 20" fill="currentColor" className="info-icon">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    <span>Category ID: <code className="category-id-display">{editingItem.categoryId}</code></span>
                  </div>
                  <p className="info-hint">
                    Category ID ini digunakan untuk referensi di sistem. Jangan diubah.
                  </p>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">
                  <span className="label-text">Nama Jenis Sampah</span>
                  <span className="label-required">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Contoh: Plastik PET, Kertas Koran, dll."
                  autoFocus
                />
                {!editingItem && (
                  <div className="input-hint">
                    Nama akan digunakan untuk membuat Category ID unik
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  <span className="label-text">Deskripsi</span>
                  <span className="label-optional">(opsional)</span>
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  className="form-textarea"
                  placeholder="Deskripsi detail tentang jenis sampah ini..."
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <span className="label-text">Poin per Kilogram</span>
                  <span className="label-required">*</span>
                </label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    name="pointPerKg"
                    value={form.pointPerKg}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="0.00"
                    min="0"
                    step="0.1"
                  />
                  <span className="input-unit">poin/kg</span>
                </div>
                <div className="input-hint">
                  Poin yang diberikan untuk setiap 1 kilogram sampah jenis ini
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="modal-button secondary" onClick={closeModal}>
                Batal
              </button>
              <button className="modal-button primary" onClick={handleSubmit}>
                {editingItem ? "Perbarui" : "Simpan"}
                <svg className="button-save-icon" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}