import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllUsers, deleteUser, updateUserStatus } from "../../api/userApi";
import { getAllTrashTypes } from "../../api/trashApi";
import { db } from "../../api/firebase";
import { addDoc, collection, serverTimestamp, doc, getDoc, updateDoc } from "firebase/firestore";
import axios from "axios";
import { 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight, 
  Home, 
  Phone, 
  Mail, 
  Star, 
  AlertCircle,
  CheckCircle,
  XCircle,
  MoreVertical,
  Download,
  Eye,
  Edit,
  Trash2,
  PlusCircle,
  Activity,
  TrendingUp,
  Users,
  LogOut,
  RefreshCw,
  User,
  Hash,
  Calendar
} from "lucide-react";
import "./UserList.css";

export default function UserList() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trashCategories, setTrashCategories] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({
    categoryId: "",
    beratKg: "",
    note: "",
    fotoBukti: null,
    fotoBuktiUrl: "",
  });
  const [calculatedPoints, setCalculatedPoints] = useState(0);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [showUserMenu, setShowUserMenu] = useState(null);
  const [adminData, setAdminData] = useState(null);
  const [error, setError] = useState(null);

  // Cek login admin saat component mount
  useEffect(() => {
    const checkAuth = () => {
      try {
        const adminStr = localStorage.getItem("adminUser");
        if (!adminStr) {
          navigate("/login");
          return false;
        }
        
        const adminData = JSON.parse(adminStr);
        if (!adminData.uid || adminData.role !== "admin") {
          navigate("/login");
          return false;
        }
        
        setAdminData(adminData);
        return true;
      } catch (error) {
        console.error("Auth check error:", error);
        navigate("/login");
        return false;
      }
    };

    if (checkAuth()) {
      loadAllUsers();
      loadTrashCategories();
    }
  }, [navigate]);

  // Load users
  const loadAllUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getAllUsers();
      
      if (result.success) {
        const userList = result.data
          .filter((u) => u.role !== "admin")
          .map(user => ({
            ...user,
            nama: user.nama_lengkap || user.nama || "",
            noRumah: user.nomor_rumah || user.noRumah || "",
            poin: user.total_points || user.poin || 0,
            phone: user.phone || "",
            email: user.email || "",
            status: user.status || "pending"
          }));
        
        setUsers(userList);
        setFilteredUsers(userList);
      } else {
        setError(result.error || "Gagal memuat data user");
        showNotification("Gagal memuat data user", "error");
      }
    } catch (error) {
      console.error("Error loading users:", error);
      setError("Terjadi kesalahan saat memuat data user");
      showNotification("Terjadi kesalahan saat memuat data user", "error");
    } finally {
      setLoading(false);
    }
  };

  const loadTrashCategories = async () => {
    try {
      const data = await getAllTrashTypes();
      setTrashCategories(data.filter((t) => t.active));
    } catch (error) {
      console.error("Error loading trash categories:", error);
    }
  };

  // Filter & Search
  useEffect(() => {
    let result = users;

    if (statusFilter !== "all") {
      result = result.filter(user => user.status === statusFilter);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(user =>
        (user.nama && user.nama.toLowerCase().includes(term)) ||
        (user.phone && user.phone.includes(term)) ||
        (user.noRumah && user.noRumah.toLowerCase().includes(term)) ||
        (user.email && user.email.toLowerCase().includes(term))
      );
    }

    setFilteredUsers(result);
    setCurrentPage(1);
  }, [searchTerm, statusFilter, users]);

  // Pagination
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleItemsPerPageChange = (value) => {
    setItemsPerPage(Number(value));
    setCurrentPage(1);
  };

  // Notification function
  const showNotification = (message, type = "info") => {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
      <div class="notification-icon">
        ${type === 'error' ? '❌' : type === 'success' ? '✅' : 'ℹ️'}
      </div>
      <div class="notification-message">${message}</div>
      <button class="notification-close" onclick="this.parentElement.remove()">&times;</button>
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
      if (notification.parentNode) {
        notification.remove();
      }
    }, 5000);
  };

  // Delete user
  const handleDelete = async (id) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus user ini?")) return;
    
    try {
      const result = await deleteUser(id);
      if (result.success) {
        showNotification("User berhasil dihapus!", "success");
        loadAllUsers();
      } else {
        showNotification(`Gagal menghapus user: ${result.error}`, "error");
      }
    } catch (error) {
      console.error("Delete error:", error);
      showNotification("Terjadi kesalahan saat menghapus user", "error");
    }
  };

  // Activate/deactivate user
  const handleActivateUser = async (userId, currentStatus) => {
    let newStatus = currentStatus === "pending" ? "active" : 
                   currentStatus === "active" ? "inactive" : "active";
    
    if (!window.confirm(`Apakah Anda yakin ingin mengubah status user menjadi ${newStatus}?`)) return;
    
    try {
      const result = await updateUserStatus(userId, newStatus);
      if (result.success) {
        showNotification(`Status user berhasil diubah menjadi ${newStatus}`, "success");
        setUsers(prevUsers => 
          prevUsers.map(user => 
            user.id === userId ? { ...user, status: newStatus } : user
          )
        );
      } else {
        showNotification(`Gagal mengubah status user: ${result.error}`, "error");
      }
    } catch (error) {
      console.error("Error updating user status:", error);
      showNotification("Terjadi kesalahan saat mengubah status", "error");
    }
  };

  // Open modal
  const openModal = (user) => {
    setSelectedUser(user);
    setFormData({
      categoryId: "",
      beratKg: "",
      note: "",
      fotoBukti: null,
      fotoBuktiUrl: "",
    });
    setCalculatedPoints(0);
    setModalOpen(true);
    setShowUserMenu(null);
  };

  // Upload image
  const handleImageUpload = async (file) => {
    if (!file) return null;

    if (file.size > 5 * 1024 * 1024) {
      showNotification("File terlalu besar. Maksimal 5MB", "error");
      return null;
    }

    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      showNotification("Format file tidak didukung. Gunakan JPG, PNG, atau GIF", "error");
      return null;
    }

    setUploadingImage(true);
    try {
      const cloudName = "dxs1mbcij";
      const uploadPreset = "waste_upload";
      const formCloud = new FormData();
      formCloud.append("file", file);
      formCloud.append("upload_preset", uploadPreset);
      formCloud.append("folder", "trash_proof");

      const res = await axios.post(
        `https://api.cloudinary.com/v1_1/${cloudName}/upload`,
        formCloud,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          timeout: 30000,
        }
      );

      const imageUrl = res.data.secure_url;
      showNotification("Gambar berhasil diupload", "success");
      return imageUrl;
      
    } catch (error) {
      console.error("Upload error:", error);
      showNotification("Gagal mengupload gambar", "error");
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  // Calculate points
  const handleBeratChange = (value) => {
    setFormData(prev => ({ ...prev, beratKg: value }));
    if (formData.categoryId && value) {
      const category = trashCategories.find((t) => t.id === formData.categoryId);
      if (category) {
        const points = parseFloat(value) * Number(category.poinPerKg);
        setCalculatedPoints(Math.round(points));
        return;
      }
    }
    setCalculatedPoints(0);
  };

  const handleCategoryChange = (categoryId) => {
    setFormData(prev => ({ ...prev, categoryId }));
    if (categoryId && formData.beratKg) {
      const category = trashCategories.find((t) => t.id === categoryId);
      if (category) {
        const points = parseFloat(formData.beratKg) * Number(category.poinPerKg);
        setCalculatedPoints(Math.round(points));
        return;
      }
    }
    setCalculatedPoints(0);
  };

  // Handle file select
  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const imageUrl = await handleImageUpload(file);
    if (imageUrl) {
      setFormData(prev => ({ 
        ...prev, 
        fotoBukti: file,
        fotoBuktiUrl: imageUrl 
      }));
    }
  };

  // Submit points
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.categoryId || !formData.beratKg) {
      showNotification("Jenis sampah dan berat harus diisi", "error");
      return;
    }

    if (!formData.fotoBuktiUrl) {
      showNotification("Silakan upload foto bukti terlebih dahulu", "error");
      return;
    }

    const berat = parseFloat(formData.beratKg);
    if (berat <= 0 || berat > 1000) {
      showNotification("Berat harus antara 0.1 kg dan 1000 kg", "error");
      return;
    }

    setSubmitting(true);
    try {
      const category = trashCategories.find((t) => t.id === formData.categoryId);
      const poinDidapat = Math.round(berat * Number(category.poinPerKg));

      // Get admin data
      const adminData = JSON.parse(localStorage.getItem("adminUser") || "{}");
      
      // Create transaction
      await addDoc(collection(db, "transactions"), {
        userId: selectedUser.id,
        userName: selectedUser.nama || selectedUser.nama_lengkap || "User",
        category: category.nama,
        type: "deposit",
        weight: berat.toString(),
        totalPoints: poinDidapat,
        pointsPerKg: category.poinPerKg,
        status: "done",
        note: formData.note || "-",
        fotoBuktiUrl: formData.fotoBuktiUrl,
        adminId: adminData.uid || "",
        adminName: adminData.nama_lengkap || "Admin",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      // Update user points
      const userRef = doc(db, "users", selectedUser.id);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        const userData = userSnap.data();
        const currentPoints = Number(userData.total_points || userData.poin || 0);
        await updateDoc(userRef, { 
          total_points: currentPoints + poinDidapat,
          last_updated: serverTimestamp()
        });
      }

      showNotification(`${poinDidapat} poin berhasil diberikan ke ${selectedUser.nama}!`, "success");
      setModalOpen(false);
      loadAllUsers();
      
    } catch (error) {
      console.error("Submit error:", error);
      showNotification("Gagal memberikan poin. Coba lagi.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  // Preview image
  const getPreviewImage = () => {
    if (formData.fotoBuktiUrl) {
      return formData.fotoBuktiUrl;
    }
    if (formData.fotoBukti) {
      return URL.createObjectURL(formData.fotoBukti);
    }
    return null;
  };

  // Export to CSV
  const exportToCSV = () => {
    if (filteredUsers.length === 0) {
      showNotification("Tidak ada data untuk di-export", "warning");
      return;
    }

    const headers = ['Nama', 'No. Rumah', 'RT/RW', 'Telepon', 'Email', 'Poin', 'Status', 'Tanggal Daftar'];
    const csvData = filteredUsers.map(user => {
      const tanggalDaftar = user.created_at || user.createdAt;
      let formattedDate = "-";
      
      if (tanggalDaftar) {
        try {
          const date = tanggalDaftar.toDate ? tanggalDaftar.toDate() : new Date(tanggalDaftar);
          formattedDate = date.toLocaleDateString('id-ID');
        } catch (error) {
          console.error("Error formatting date:", error);
        }
      }
      
      return [
        `"${user.nama_lengkap || user.nama || ""}"`,
        `"${user.nomor_rumah || user.noRumah || ""}"`,
        `"${user.rt_rw || "-"}"`,
        `"${user.phone || ""}"`,
        `"${user.email || ""}"`,
        user.total_points || user.poin || 0,
        user.status || "pending",
        formattedDate
      ];
    });
    
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `users_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showNotification(`Data ${filteredUsers.length} user berhasil di-export`, "success");
  };

  // Fungsi logout
  const handleLogout = () => {
    localStorage.removeItem("adminUser");
    localStorage.removeItem("user");
    localStorage.removeItem("isAdminLoggedIn");
    navigate("/login");
  };

  // Navigate to user detail
  const handleViewDetail = (userId) => {
    navigate(`/user-detail/${userId}`);
  };

  return (
    <div className="user-list-container">
      {/* Header */}
      <div className="header-section">
        <div className="header-content">
          <div className="header-left">
            <div className="header-icon">
              <Users size={24} />
            </div>
            <div>
              <h1>Manajemen Pengguna</h1>
              <p>Kelola data pengguna dan poin dengan mudah</p>
            </div>
          </div>
          <div className="header-right">
            <div className="header-actions">
              <button 
                className="btn-icon"
                onClick={loadAllUsers}
                title="Refresh"
                disabled={loading}
              >
                <RefreshCw size={18} />
              </button>
              <button 
                className="btn-icon logout"
                onClick={handleLogout}
                title="Logout"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-container">
        <div className="stat-item">
          <div className="stat-icon">
            <User size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{filteredUsers.length}</span>
            <span className="stat-label">Total Pengguna</span>
          </div>
        </div>
        
        <div className="stat-item">
          <div className="stat-icon active">
            <Activity size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{users.filter(u => u.status === "active").length}</span>
            <span className="stat-label">Aktif</span>
          </div>
        </div>
        
        <div className="stat-item">
          <div className="stat-icon pending">
            <AlertCircle size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{users.filter(u => u.status === "pending").length}</span>
            <span className="stat-label">Pending</span>
          </div>
        </div>
        
        <div className="stat-item">
          <div className="stat-icon points">
            <Star size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">
              {users.reduce((sum, user) => sum + (user.total_points || user.poin || 0), 0).toLocaleString()}
            </span>
            <span className="stat-label">Total Poin</span>
          </div>
        </div>
      </div>

      {/* Filter Section */}
      <div className="filter-section">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Cari nama, email, no rumah..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="filter-controls">
          <div className="filter-group">
            <Filter size={16} />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Semua Status</option>
              <option value="active">Aktif</option>
              <option value="pending">Pending</option>
              <option value="inactive">Nonaktif</option>
            </select>
          </div>

          <div className="filter-group">
            <select
              value={itemsPerPage}
              onChange={(e) => handleItemsPerPageChange(e.target.value)}
            >
              <option value={10}>10 per halaman</option>
              <option value={20}>20 per halaman</option>
              <option value={50}>50 per halaman</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="error-message">
          <AlertCircle size={20} />
          <span>{error}</span>
          <button className="btn-retry" onClick={loadAllUsers}>
            Coba Lagi
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Memuat data pengguna...</p>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="empty-state">
          <Users size={48} />
          <h3>Tidak ada data ditemukan</h3>
          <p>{users.length === 0 ? "Belum ada pengguna terdaftar" : "Coba ubah filter pencarian"}</p>
          {(searchTerm || statusFilter !== "all") && (
            <button
              className="btn-reset"
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("all");
              }}
            >
              Reset Filter
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Main Table */}
          <div className="table-wrapper">
            <table className="user-table">
              <thead>
                <tr>
                  <th>Pengguna</th>
                  <th>Poin</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {currentUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="user-info">
                        <div className="user-avatar">
                          {user.nama?.[0]?.toUpperCase() || "U"}
                        </div>
                        <div className="user-details">
                          <div className="user-name" style={{ color: '#333' }}>
                            {user.nama_lengkap || user.nama || "N/A"}
                          </div>
                          <div className="user-address">
                            <Home size={14} />
                            <span>{user.nomor_rumah || user.noRumah || "-"}</span>
                            {user.rt_rw && <span className="rt-rw">{user.rt_rw}</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    
                    <td>
                      <div className="points-info">
                        <Star size={16} />
                        <span>{user.total_points || user.poin || 0}</span>
                      </div>
                    </td>
                    
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-action add-points"
                          onClick={() => openModal(user)}
                          title="Tambah Poin"
                        >
                          <PlusCircle size={16} />
                        </button>

                        <button
                          className="btn-action view"
                          onClick={() => handleViewDetail(user.id)}
                          title="Lihat Detail"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          className="btn-action delete"
                          onClick={() => handleDelete(user.id)}
                          title="Hapus User"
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

          {/* Pagination */}
          <div className="pagination">
            <div className="pagination-info">
              Menampilkan {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredUsers.length)} dari {filteredUsers.length} pengguna
            </div>

            <div className="pagination-controls">
              <button
                className="pagination-btn"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                <ChevronLeft size={18} />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(page => {
                  // Tampilkan halaman pertama, terakhir, dan halaman di sekitar halaman aktif
                  return (
                    page === 1 ||
                    page === totalPages ||
                    (page >= currentPage - 1 && page <= currentPage + 1)
                  );
                })
                .map((page, index, array) => {
                  // Tambahkan "..." jika ada halaman yang disembunyikan
                  const prevPage = array[index - 1];
                  if (prevPage && page - prevPage > 1) {
                    return (
                      <React.Fragment key={`dots-${page}`}>
                        <span className="page-dots">...</span>
                        <button
                          className={`page-number ${currentPage === page ? 'active' : ''}`}
                          onClick={() => handlePageChange(page)}
                        >
                          {page}
                        </button>
                      </React.Fragment>
                    );
                  }
                  
                  return (
                    <button
                      key={page}
                      className={`page-number ${currentPage === page ? 'active' : ''}`}
                      onClick={() => handlePageChange(page)}
                    >
                      {page}
                    </button>
                  );
                })}

              <button
                className="pagination-btn"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Modal Tambah Poin */}
      {modalOpen && selectedUser && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Tambah Poin</h2>
              <button className="modal-close" onClick={() => setModalOpen(false)}>
                <XCircle size={20} />
              </button>
            </div>
            
            <div className="modal-body">
              {/* User Info */}
              <div className="modal-user-info">
                <div className="modal-user-avatar">
                  {selectedUser.nama?.[0]?.toUpperCase() || "U"}
                </div>
                <div>
                  <h3>{selectedUser.nama || "N/A"}</h3>
                  <p>{selectedUser.noRumah || "N/A"} • {selectedUser.poin || 0} Poin</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="modal-form">
                <div className="form-group">
                  <label>Jenis Sampah *</label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    required
                  >
                    <option value="">Pilih jenis sampah</option>
                    {trashCategories.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.nama} ({t.poinPerKg} poin/kg)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Berat (Kg) *</label>
                  <input
                    type="number"
                    value={formData.beratKg}
                    onChange={(e) => handleBeratChange(e.target.value)}
                    step="0.1"
                    min="0.1"
                    max="1000"
                    required
                    placeholder="0.0"
                  />
                </div>

                <div className="points-preview">
                  <div>Poin yang akan ditambahkan:</div>
                  <div className="points-value">{calculatedPoints} Poin</div>
                </div>

                <div className="form-group">
                  <label>Catatan (Opsional)</label>
                  <textarea
                    value={formData.note}
                    onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                    placeholder="Tambahkan catatan untuk transaksi ini..."
                    rows="3"
                  />
                </div>

                <div className="form-group">
                  <label>Foto Bukti *</label>
                  <div className="file-upload">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      required={!formData.fotoBuktiUrl}
                      id="file-upload"
                    />
                    <label htmlFor="file-upload" className="upload-btn">
                      {uploadingImage ? (
                        <>
                          <div className="spinner-small"></div>
                          <span>Mengupload...</span>
                        </>
                      ) : formData.fotoBuktiUrl ? (
                        <>
                          <CheckCircle size={16} />
                          <span>File terpilih</span>
                        </>
                      ) : (
                        <>
                          <PlusCircle size={16} />
                          <span>Upload Foto</span>
                        </>
                      )}
                    </label>
                  </div>
                  
                  {getPreviewImage() && (
                    <div className="image-preview">
                      <img src={getPreviewImage()} alt="Preview" />
                    </div>
                  )}
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="btn-cancel"
                    onClick={() => setModalOpen(false)}
                    disabled={submitting}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="btn-submit"
                    disabled={submitting || uploadingImage || !formData.fotoBuktiUrl}
                  >
                    {submitting ? "Menyimpan..." : "Kirim Poin"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}