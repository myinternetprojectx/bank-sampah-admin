import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../../api/firebase";
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  doc, 
  getDoc,
  updateDoc,
  serverTimestamp,
  orderBy
} from "firebase/firestore";
import {
  ArrowLeft,
  User,
  Home,
  Phone,
  Mail,
  Star,
  Calendar,
  CheckCircle,
  XCircle,
  AlertCircle,
  Download,
  Filter,
  RefreshCw,
  Package,
  Scale,
  Clock,
  FileText,
  Award,
  Edit,
  Trash2
} from "lucide-react";
import "./UserDetail.css";

export default function UserDetail() {
  const { id: userId } = useParams();
  const navigate = useNavigate();
  
  const [userData, setUserData] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [filteredTransactions, setFilteredTransactions] = useState([]);

  // Load user data
  const loadUserData = async () => {
    try {
      console.log("🔍 Loading user data for ID:", userId);
      
      // Cek localStorage untuk admin data
      const adminData = JSON.parse(localStorage.getItem("adminUser") || "{}");
      console.log("Admin data from localStorage:", adminData);
      
      if (!adminData.uid || adminData.role !== "admin") {
        console.error("❌ Not authenticated as admin");
        navigate("/login");
        return;
      }

      const userRef = doc(db, "users", userId);
      const userSnap = await getDoc(userRef);
      
      console.log("User document exists:", userSnap.exists());
      
      if (userSnap.exists()) {
        const data = userSnap.data();
        console.log("User data from Firestore:", data);
        
        setUserData({ 
          id: userSnap.id, 
          ...data,
          // Ensure compatibility with both field names
          nama_lengkap: data.nama_lengkap || data.nama || "",
          nama: data.nama_lengkap || data.nama || "",
          nomor_rumah: data.nomor_rumah || data.noRumah || "",
          noRumah: data.nomor_rumah || data.noRumah || "",
          total_points: data.total_points || data.poin || 0,
          poin: data.total_points || data.poin || 0
        });
      } else {
        console.error("❌ User not found in Firestore");
        navigate("/users");
      }
    } catch (error) {
      console.error("❌ Error loading user:", error);
      navigate("/users");
    }
  };

  // Load user transactions
  const loadTransactions = async () => {
    try {
      setLoadingTransactions(true);
      console.log("📋 Loading transactions for user:", userId);
      
      // Query transactions where userId matches
      const transactionsRef = collection(db, "transactions");
      const q = query(
        transactionsRef, 
        where("userId", "==", userId),
        orderBy("createdAt", "desc")
      );
      
      const querySnapshot = await getDocs(q);
      console.log(`📊 Found ${querySnapshot.size} transactions`);
      
      const transactionsList = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        transactionsList.push({ 
          id: doc.id, 
          ...data,
          // Format date for display
          formattedDate: data.createdAt?.toDate 
            ? data.createdAt.toDate().toLocaleDateString('id-ID', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })
            : data.createdAt || "-"
        });
      });
      
      console.log("Processed transactions:", transactionsList);
      setTransactions(transactionsList);
      setFilteredTransactions(transactionsList);
      
    } catch (error) {
      console.error("❌ Error loading transactions:", error);
      
      // Check if it's a permission error
      if (error.code === 'permission-denied') {
        console.error("Permission denied for transactions. Check Firestore rules.");
      }
      
      setTransactions([]);
      setFilteredTransactions([]);
    } finally {
      setLoadingTransactions(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      loadUserData();
      loadTransactions();
    }
  }, [userId]);

  // Filter transactions by status
  useEffect(() => {
    if (statusFilter === "all") {
      setFilteredTransactions(transactions);
    } else {
      setFilteredTransactions(
        transactions.filter(t => t.status === statusFilter)
      );
    }
  }, [statusFilter, transactions]);

  // Calculate totals
  const calculateTotals = () => {
    const pending = transactions.filter(t => t.status === "pending");
    const completed = transactions.filter(t => t.status === "done" || t.status === "approved");
    const rejected = transactions.filter(t => t.status === "rejected");
    
    const pendingPoints = pending.reduce((sum, t) => sum + (t.totalPoints || 0), 0);
    const completedPoints = completed.reduce((sum, t) => sum + (t.totalPoints || 0), 0);
    const totalWeight = transactions.reduce((sum, t) => sum + parseFloat(t.weight || 0), 0);
    
    return {
      totalTransactions: transactions.length,
      pendingCount: pending.length,
      completedCount: completed.length,
      rejectedCount: rejected.length,
      pendingPoints,
      completedPoints,
      totalWeight: totalWeight.toFixed(2)
    };
  };

  const totals = calculateTotals();

  // Handle approve transaction
  const handleApprove = async (transactionId) => {
    if (!window.confirm("Apakah Anda yakin ingin menyetujui transaksi ini?")) return;
    
    try {
      // Get admin data
      const adminData = JSON.parse(localStorage.getItem("adminUser") || "{}");
      
      // Update transaction status
      const transactionRef = doc(db, "transactions", transactionId);
      await updateDoc(transactionRef, {
        status: "done",
        updatedAt: serverTimestamp(),
        adminId: adminData.uid || "admin",
        adminName: adminData.nama_lengkap || "Admin"
      });

      // Get transaction data
      const transaction = transactions.find(t => t.id === transactionId);
      
      // Update user points if not already updated
      if (transaction && transaction.userId) {
        const userRef = doc(db, "users", transaction.userId);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          const userData = userSnap.data();
          const currentPoints = Number(userData.total_points || userData.poin || 0);
          const transactionPoints = Number(transaction.totalPoints) || 0;
          
          await updateDoc(userRef, {
            total_points: currentPoints + transactionPoints,
            last_updated: serverTimestamp()
          });
          
          // Update local user data
          setUserData(prev => prev ? {
            ...prev,
            total_points: currentPoints + transactionPoints,
            poin: currentPoints + transactionPoints
          } : null);
        }
      }

      // Refresh data
      await loadTransactions();
      
      alert("✅ Transaksi berhasil disetujui!");
    } catch (error) {
      console.error("❌ Error approving transaction:", error);
      alert("❌ Gagal menyetujui transaksi");
    }
  };

  // Handle reject transaction
  const handleReject = async (transactionId) => {
    if (!window.confirm("Apakah Anda yakin ingin menolak transaksi ini?")) return;
    
    const reason = prompt("Alasan penolakan (opsional):") || "Tidak memenuhi syarat";
    if (reason === null) return; // User cancelled
    
    try {
      const adminData = JSON.parse(localStorage.getItem("adminUser") || "{}");
      
      const transactionRef = doc(db, "transactions", transactionId);
      await updateDoc(transactionRef, {
        status: "rejected",
        updatedAt: serverTimestamp(),
        adminId: adminData.uid || "admin",
        adminName: adminData.nama_lengkap || "Admin",
        rejectionReason: reason
      });

      await loadTransactions();
      alert("✅ Transaksi berhasil ditolak");
    } catch (error) {
      console.error("❌ Error rejecting transaction:", error);
      alert("❌ Gagal menolak transaksi");
    }
  };

  // Format date
  const formatDate = (timestamp) => {
    if (!timestamp) return "-";
    
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return date.toLocaleDateString("id-ID", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch (error) {
      return "-";
    }
  };

  // Refresh data
  const handleRefresh = () => {
    setLoading(true);
    loadUserData();
    loadTransactions();
  };

  // Delete user
  const handleDeleteUser = async () => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus user ini? Semua data terkait akan hilang.")) return;
    
    try {
      // TODO: Implement delete user function
      alert("Fitur hapus user akan segera tersedia");
    } catch (error) {
      console.error("Error deleting user:", error);
      alert("Gagal menghapus user");
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Memuat data pengguna...</p>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="error-container">
        <h2>Pengguna tidak ditemukan</h2>
        <button onClick={() => navigate("/users")} className="back-btn">
          <ArrowLeft /> Kembali ke Daftar Pengguna
        </button>
      </div>
    );
  }

  return (
    <div className="user-detail-container">
      {/* Header */}
      <div className="header-section">
        <button onClick={() => navigate("/users")} className="back-button">
          <ArrowLeft /> Kembali
        </button>
        
        <div className="header-content">
          <div className="user-header">
            <div className="user-avatar-large">
              {userData.nama_lengkap?.[0]?.toUpperCase() || "U"}
            </div>
            <div className="user-info-header">
              <h1>{userData.nama_lengkap || "N/A"}</h1>
              <div className="user-meta">
                <span className="user-badge">
                  <User size={14} /> {userData.role || "user"}
                </span>
                <span className="user-house">
                  <Home size={14} /> {userData.nomor_rumah || "-"} • {userData.rt_rw || "-"}
                </span>
                <span className="user-points">
                  <Star size={14} /> {userData.total_points || 0} Poin
                </span>
              </div>
            </div>
          </div>
          
          <div className="header-actions">
            <button className="action-btn secondary" onClick={handleRefresh}>
              <RefreshCw size={16} /> Refresh
            </button>
            <button className="action-btn warning" onClick={() => navigate(`/users/${userId}/edit`)}>
              <Edit size={16} /> Edit User
            </button>
            <button className="action-btn danger" onClick={handleDeleteUser}>
              <Trash2 size={16} /> Hapus User
            </button>
          </div>
        </div>
      </div>

      {/* User Info Card */}
      <div className="user-info-section">
        <div className="info-grid">
          <div className="info-card">
            <Mail size={20} />
            <div className="info-content">
              <div className="info-label">Email</div>
              <div className="info-value">{userData.email || "Tidak ada"}</div>
            </div>
          </div>
          
          <div className="info-card">
            <Phone size={20} />
            <div className="info-content">
              <div className="info-label">Telepon</div>
              <div className="info-value">{userData.phone || "Tidak ada"}</div>
            </div>
          </div>
          
          <div className="info-card">
            <Calendar size={20} />
            <div className="info-content">
              <div className="info-label">Tanggal Daftar</div>
              <div className="info-value">
                {formatDate(userData.created_at || userData.createdAt)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="stats-overview">
        <h2>
          <Award size={24} />
          Statistik Transaksi
        </h2>
        
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon total">
              <Package size={24} />
            </div>
            <div className="stat-info">
              <div className="stat-value">{totals.totalTransactions}</div>
              <div className="stat-label">Total Transaksi</div>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon pending">
              <Clock size={24} />
            </div>
            <div className="stat-info">
              <div className="stat-value">{totals.pendingCount}</div>
              <div className="stat-label">Menunggu</div>
              <div className="stat-sub">{totals.pendingPoints} Poin</div>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon completed">
              <CheckCircle size={24} />
            </div>
            <div className="stat-info">
              <div className="stat-value">{totals.completedCount}</div>
              <div className="stat-label">Disetujui</div>
              <div className="stat-sub">{totals.completedPoints} Poin</div>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon weight">
              <Scale size={24} />
            </div>
            <div className="stat-info">
              <div className="stat-value">{totals.totalWeight}</div>
              <div className="stat-label">Total Berat (kg)</div>
            </div>
          </div>
        </div>
      </div>

      {/* Transactions Section */}
      <div className="transactions-section">
        <div className="section-header">
          <h2>
            <FileText size={24} />
            Riwayat Transaksi
          </h2>
          
          <div className="section-filters">
            <div className="filter-group">
              <Filter size={16} />
              <select 
                value={statusFilter} 
                onChange={(e) => setStatusFilter(e.target.value)}
                className="status-filter"
              >
                <option value="all">Semua Status</option>
                <option value="pending">Pending</option>
                <option value="done">Disetujui</option>
                <option value="approved">Approved</option>
                <option value="rejected">Ditolak</option>
                <option value="cancelled">Dibatalkan</option>
              </select>
            </div>
          </div>
        </div>

        {loadingTransactions ? (
          <div className="loading-transactions">
            <div className="loading-spinner small"></div>
            <p>Memuat transaksi...</p>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="empty-transactions">
            <Package size={48} />
            <h3>Tidak ada transaksi</h3>
            <p>Tidak ditemukan transaksi dengan status ini</p>
          </div>
        ) : (
          <div className="transactions-list">
            {filteredTransactions.map((transaction) => (
              <div key={transaction.id} className={`transaction-card ${transaction.status}`}>
                <div className="transaction-header">
                  <div className="transaction-title">
                    <h3>{transaction.category || "Sampah"}</h3>
                    <span className={`transaction-status ${transaction.status}`}>
                      {transaction.status === "pending" && <Clock size={14} />}
                      {transaction.status === "done" && <CheckCircle size={14} />}
                      {transaction.status === "approved" && <CheckCircle size={14} />}
                      {transaction.status === "rejected" && <XCircle size={14} />}
                      {transaction.status === "cancelled" && <AlertCircle size={14} />}
                      {transaction.status === "pending" ? "MENUNGGU" : 
                       transaction.status === "done" || transaction.status === "approved" ? "DISETUJUI" :
                       transaction.status === "rejected" ? "DITOLAK" : 
                       transaction.status === "cancelled" ? "DIBATALKAN" : 
                       transaction.status?.toUpperCase()}
                    </span>
                  </div>
                  <div className="transaction-points">
                    <Star size={16} />
                    <span>{transaction.totalPoints || 0} Poin</span>
                  </div>
                </div>
                
                <div className="transaction-details">
                  <div className="detail-item">
                    <span className="detail-label">Tanggal:</span>
                    <span className="detail-value">
                      <Calendar size={14} />
                      {formatDate(transaction.createdAt) || transaction.formattedDate || "-"}
                    </span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="detail-label">Jenis:</span>
                    <span className="detail-value">{transaction.type || "deposit"}</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="detail-label">Berat:</span>
                    <span className="detail-value">
                      <Scale size={14} />
                      {transaction.weight || "0"} kg
                    </span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="detail-label">Poin/kg:</span>
                    <span className="detail-value">{transaction.pointsPerKg || 0}</span>
                  </div>
                  
                  {transaction.note && (
                    <div className="detail-item full">
                      <span className="detail-label">Catatan:</span>
                      <span className="detail-value">{transaction.note}</span>
                    </div>
                  )}
                  
                  {transaction.rejectionReason && (
                    <div className="detail-item full warning">
                      <span className="detail-label">Alasan Penolakan:</span>
                      <span className="detail-value">{transaction.rejectionReason}</span>
                    </div>
                  )}
                  
                  {transaction.adminName && (
                    <div className="detail-item full info">
                      <span className="detail-label">Diperiksa oleh:</span>
                      <span className="detail-value">{transaction.adminName}</span>
                    </div>
                  )}
                </div>
                
                {/* Action Buttons for pending transactions */}
                {transaction.status === "pending" && (
                  <div className="transaction-actions">
                    <button
                      className="action-btn success"
                      onClick={() => handleApprove(transaction.id)}
                    >
                      <CheckCircle size={16} /> Setujui
                    </button>
                    <button
                      className="action-btn danger"
                      onClick={() => handleReject(transaction.id)}
                    >
                      <XCircle size={16} /> Tolak
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}