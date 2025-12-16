import {
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  addDoc,
  serverTimestamp,
  orderBy,
  Timestamp
} from "firebase/firestore";

import { db } from "../api/firebase";

/* ============================================================
   GET ALL USERS (ADMIN ONLY)
============================================================ */
export const getAllUsers = async () => {
  try {
    // Cek apakah user adalah admin
    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
    if (currentUser.role !== "admin") {
      return { 
        success: false, 
        error: "Unauthorized. Admin only." 
      };
    }

    // Query untuk semua users
    const q = query(
      collection(db, "users"),
      orderBy("created_at", "desc")
    );
    
    const snapshot = await getDocs(q);

    const data = snapshot.docs.map((doc) => {
      const docData = doc.data();
      
      // Mapping field dari database ke frontend
      return {
        id: doc.id,
        uid: doc.id, // Tambah field uid
        nama_lengkap: docData.nama_lengkap || "",
        nama: docData.nama_lengkap || docData.name || "", // untuk kompatibilitas
        name: docData.nama_lengkap || docData.name || "",
        nomor_rumah: docData.nomor_rumah || "",
        noRumah: docData.nomor_rumah || docData.houseNumber || "", // untuk kompatibilitas
        houseNumber: docData.nomor_rumah || docData.houseNumber || "",
        rt_rw: docData.rt_rw || "",
        phone: docData.phone || docData.telepon || "",
        email: docData.email || "",
        total_points: docData.total_points || 0,
        poin: docData.total_points || docData.poin || 0, // untuk kompatibilitas
        status: docData.status || "pending",
        role: docData.role || "user",
        alamat: docData.alamat || "",
        created_at: docData.created_at,
        last_updated: docData.last_updated,
        createdAt: docData.created_at || docData.createdAt,
        lastUpdated: docData.last_updated || docData.lastUpdated,
        // Keep original data
        ...docData
      };
    });

    return { success: true, data };
  } catch (err) {
    console.error("Error in getAllUsers:", err);
    
    // Handle specific errors
    if (err.code === 'permission-denied') {
      return { 
        success: false, 
        error: "Access denied. Admin privileges required." 
      };
    }
    
    return { 
      success: false, 
      error: err.message || "Failed to load users" 
    };
  }
};

/* ============================================================
   GET USERS BY STATUS (ADMIN ONLY)
============================================================ */
export const getUsersByStatus = async (status) => {
  try {
    // Cek admin
    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
    if (currentUser.role !== "admin") {
      return { 
        success: false, 
        error: "Unauthorized. Admin only." 
      };
    }

    const q = query(
      collection(db, "users"),
      where("status", "==", status),
      orderBy("created_at", "desc")
    );

    const snapshot = await getDocs(q);

    const data = snapshot.docs.map((doc) => {
      const docData = doc.data();
      return {
        id: doc.id,
        uid: doc.id,
        nama_lengkap: docData.nama_lengkap || "",
        nomor_rumah: docData.nomor_rumah || "",
        rt_rw: docData.rt_rw || "",
        total_points: docData.total_points || 0,
        status: docData.status || "pending",
        role: docData.role || "user",
        email: docData.email || "",
        phone: docData.phone || "",
        created_at: docData.created_at,
        // Untuk kompatibilitas
        nama: docData.nama_lengkap || "",
        noRumah: docData.nomor_rumah || "",
        poin: docData.total_points || 0
      };
    });

    return { success: true, data };
  } catch (err) {
    console.error("Error in getUsersByStatus:", err);
    return { 
      success: false, 
      error: err.message 
    };
  }
};

/* ============================================================
   SEARCH USER (ADMIN ONLY)
============================================================ */
export const searchUser = async (keyword) => {
  try {
    // Cek admin
    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
    if (currentUser.role !== "admin") {
      return { 
        success: false, 
        error: "Unauthorized. Admin only." 
      };
    }

    if (!keyword.trim()) {
      return getAllUsers(); // Return semua user jika kosong
    }

    const lower = keyword.toLowerCase();
    const snapshot = await getDocs(collection(db, "users"));

    const filtered = snapshot.docs
      .map((doc) => {
        const data = doc.data();
        return { 
          id: doc.id,
          uid: doc.id,
          nama_lengkap: data.nama_lengkap || "",
          nomor_rumah: data.nomor_rumah || "",
          rt_rw: data.rt_rw || "",
          total_points: data.total_points || 0,
          status: data.status || "pending",
          role: data.role || "user",
          email: data.email || "",
          phone: data.phone || "",
          created_at: data.created_at,
          // Untuk kompatibilitas
          nama: data.nama_lengkap || "",
          noRumah: data.nomor_rumah || "",
          poin: data.total_points || 0,
          houseNumber: data.nomor_rumah || ""
        };
      })
      .filter((u) => {
        const name = u.nama_lengkap.toLowerCase();
        const email = u.email?.toLowerCase() || "";
        const house = u.nomor_rumah.toLowerCase();
        const phone = u.phone || "";
        const rtrw = u.rt_rw?.toLowerCase() || "";
        
        return (
          name.includes(lower) ||
          email.includes(lower) ||
          house.includes(lower) ||
          phone.includes(lower) ||
          rtrw.includes(lower)
        );
      });

    return { success: true, data: filtered };
  } catch (err) {
    console.error("Error in searchUser:", err);
    return { 
      success: false, 
      error: err.message 
    };
  }
};

/* ============================================================
   GET USER DETAIL (ADMIN OR USER THEMSELVES)
============================================================ */
export const getUserDetail = async (userId) => {
  try {
    const ref = doc(db, "users", userId);
    const snap = await getDoc(ref);

    if (!snap.exists()) {
      return { success: false, error: "User tidak ditemukan." };
    }

    const data = snap.data();
    return { 
      success: true, 
      data: { 
        id: snap.id,
        uid: snap.id,
        nama_lengkap: data.nama_lengkap || "",
        nomor_rumah: data.nomor_rumah || "",
        rt_rw: data.rt_rw || "",
        total_points: data.total_points || 0,
        status: data.status || "pending",
        role: data.role || "user",
        email: data.email || "",
        phone: data.phone || "",
        alamat: data.alamat || "",
        created_at: data.created_at,
        last_updated: data.last_updated,
        // Untuk kompatibilitas
        nama: data.nama_lengkap || "",
        noRumah: data.nomor_rumah || "",
        poin: data.total_points || 0,
        houseNumber: data.nomor_rumah || ""
      } 
    };
  } catch (err) {
    console.error("Error in getUserDetail:", err);
    return { 
      success: false, 
      error: err.message 
    };
  }
};

/* ============================================================
   UPDATE USER (ADMIN OR USER THEMSELVES)
============================================================ */
export const updateUser = async (userId, data) => {
  try {
    // Cek authorization
    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
    if (currentUser.uid !== userId && currentUser.role !== "admin") {
      return { 
        success: false, 
        error: "Unauthorized" 
      };
    }

    const ref = doc(db, "users", userId);
    
    // Normalize field names untuk database
    const updateData = {
      ...data,
      // Jika mengupdate field frontend, convert ke field database
      nama_lengkap: data.nama || data.nama_lengkap,
      nomor_rumah: data.noRumah || data.nomor_rumah,
      total_points: data.poin || data.total_points,
      last_updated: serverTimestamp()
    };
    
    // Remove duplicate fields
    delete updateData.nama;
    delete updateData.noRumah;
    delete updateData.poin;
    delete updateData.houseNumber;
    
    await updateDoc(ref, updateData);
    
    return { 
      success: true,
      message: "User updated successfully" 
    };
  } catch (err) {
    console.error("Error in updateUser:", err);
    return { 
      success: false, 
      error: err.message 
    };
  }
};

/* ============================================================
   DELETE USER (ADMIN ONLY)
============================================================ */
export const deleteUser = async (userId) => {
  try {
    // Cek admin
    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
    if (currentUser.role !== "admin") {
      return { 
        success: false, 
        error: "Unauthorized. Admin only." 
      };
    }

    const ref = doc(db, "users", userId);
    await deleteDoc(ref);
    
    return { 
      success: true,
      message: "User deleted successfully" 
    };
  } catch (err) {
    console.error("Error in deleteUser:", err);
    return { 
      success: false, 
      error: err.message 
    };
  }
};

/* ============================================================
   UPDATE USER STATUS (ADMIN ONLY)
============================================================ */
export const updateUserStatus = async (userId, newStatus) => {
  try {
    // Cek admin
    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
    if (currentUser.role !== "admin") {
      return { 
        success: false, 
        error: "Unauthorized. Admin only." 
      };
    }

    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, {
      status: newStatus,
      last_updated: serverTimestamp()
    });
    
    return { 
      success: true,
      message: `Status updated to ${newStatus}` 
    };
  } catch (error) {
    console.error("Error updating user status:", error);
    return { 
      success: false, 
      error: error.message 
    };
  }
};

/* ============================================================
   GET USER TRANSACTIONS (ADMIN OR USER THEMSELVES)
============================================================ */
export const getUserTransactions = async (userId) => {
  try {
    // Cek authorization
    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
    if (currentUser.uid !== userId && currentUser.role !== "admin") {
      return { 
        success: false, 
        error: "Unauthorized" 
      };
    }

    const q = query(
      collection(db, "transactions"),
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);

    const data = snapshot.docs.map((doc) => {
      const docData = doc.data();
      return {
        id: doc.id,
        userId: docData.userId || "",
        userName: docData.userName || "",
        category: docData.category || "",
        type: docData.type || "deposit",
        weight: docData.weight || "0",
        totalPoints: docData.totalPoints || 0,
        pointsPerKg: docData.pointsPerKg || 0,
        status: docData.status || "pending",
        note: docData.note || "",
        createdAt: docData.createdAt,
        updatedAt: docData.updatedAt,
        adminId: docData.adminId || "",
        adminName: docData.adminName || "",
        rejectionReason: docData.rejectionReason || ""
      };
    });

    return { success: true, data };
  } catch (err) {
    console.error("Error in getUserTransactions:", err);
    return { 
      success: false, 
      error: err.message 
    };
  }
};

/* ============================================================
   CREATE USER (ADMIN ONLY)
============================================================ */
export const createUser = async (data) => {
  try {
    // Cek admin
    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
    if (currentUser.role !== "admin") {
      return { 
        success: false, 
        error: "Unauthorized. Admin only." 
      };
    }

    const userData = {
      nama_lengkap: data.nama_lengkap || data.nama || "",
      nomor_rumah: data.nomor_rumah || data.noRumah || "",
      rt_rw: data.rt_rw || "",
      total_points: data.total_points || data.poin || 0,
      status: data.status || "pending",
      role: data.role || "user",
      email: data.email || "",
      phone: data.phone || "",
      alamat: data.alamat || "",
      created_at: serverTimestamp(),
      last_updated: serverTimestamp()
    };
    
    const docRef = await addDoc(collection(db, "users"), userData);
    
    return { 
      success: true, 
      id: docRef.id,
      message: "User created successfully" 
    };
  } catch (err) {
    console.error("Error in createUser:", err);
    return { 
      success: false, 
      error: err.message 
    };
  }
};

/* ============================================================
   ADD USER POINTS (ADMIN ONLY)
============================================================ */
export const addUserPoints = async (userId, points, note = "", transactionData = {}) => {
  try {
    // Cek admin
    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
    if (currentUser.role !== "admin") {
      return { 
        success: false, 
        error: "Unauthorized. Admin only." 
      };
    }

    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) {
      return { 
        success: false, 
        error: "User tidak ditemukan" 
      };
    }
    
    const currentPoints = userSnap.data().total_points || 0;
    const newPoints = currentPoints + points;
    
    // Update user points
    await updateDoc(userRef, {
      total_points: newPoints,
      last_updated: serverTimestamp()
    });
    
    // Create transaction record
    const transactionRef = await addDoc(collection(db, "transactions"), {
      userId,
      userName: userSnap.data().nama_lengkap || "",
      category: transactionData.category || "Admin Add",
      type: "deposit",
      weight: transactionData.weight || "0",
      totalPoints: points,
      pointsPerKg: transactionData.pointsPerKg || 0,
      status: "done", // Langsung approved karena dari admin
      note: note,
      adminId: currentUser.uid || "",
      adminName: currentUser.nama_lengkap || "Admin",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    return { 
      success: true, 
      newPoints,
      transactionId: transactionRef.id
    };
  } catch (err) {
    console.error("Error in addUserPoints:", err);
    return { 
      success: false, 
      error: err.message 
    };
  }
};

/* ============================================================
   UPDATE TRANSACTION STATUS (ADMIN ONLY)
============================================================ */
export const updateTransactionStatus = async (transactionId, status, rejectionReason = "") => {
  try {
    // Cek admin
    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
    if (currentUser.role !== "admin") {
      return { 
        success: false, 
        error: "Unauthorized. Admin only." 
      };
    }

    const transactionRef = doc(db, "transactions", transactionId);
    const transactionSnap = await getDoc(transactionRef);
    
    if (!transactionSnap.exists()) {
      return { 
        success: false, 
        error: "Transaction not found" 
      };
    }
    
    const transactionData = transactionSnap.data();
    const updateData = {
      status,
      updatedAt: serverTimestamp(),
      adminId: currentUser.uid || "",
      adminName: currentUser.nama_lengkap || "Admin"
    };
    
    // Jika reject, tambahkan alasan
    if (status === "rejected" && rejectionReason) {
      updateData.rejectionReason = rejectionReason;
    }
    
    await updateDoc(transactionRef, updateData);
    
    // Jika status menjadi "done", update user points
    if (status === "done") {
      const userRef = doc(db, "users", transactionData.userId);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        const currentPoints = userSnap.data().total_points || 0;
        const transactionPoints = transactionData.totalPoints || 0;
        
        await updateDoc(userRef, {
          total_points: currentPoints + transactionPoints,
          last_updated: serverTimestamp()
        });
      }
    }
    
    return { 
      success: true,
      message: `Transaction ${status} successfully` 
    };
  } catch (err) {
    console.error("Error in updateTransactionStatus:", err);
    return { 
      success: false, 
      error: err.message 
    };
  }
};

/* ============================================================
   GET USER POINT HISTORY
============================================================ */
export const getUserPointHistory = async (userId) => {
  try {
    // Query pointHistory collection jika ada
    const q = query(
      collection(db, "pointHistory"),
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);

    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return { success: true, data };
  } catch (err) {
    // Jika collection tidak ada atau error, return empty array
    console.error("Error in getUserPointHistory:", err);
    return { 
      success: true, 
      data: [] 
    };
  }
};