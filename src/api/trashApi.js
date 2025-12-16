/**
 * trashApi.js
 * Service untuk CRUD data jenis sampah (wasteCategories)
 */

import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  Timestamp // Tambahkan ini
} from "firebase/firestore";

import { db } from "./firebase";

// =============================
// GET ALL TRASH TYPES
// =============================
export async function getAllTrashTypes() {
  try {
    const trashRef = collection(db, "wasteCategories");
    const snap = await getDocs(trashRef);

    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: data.nama || "",
        description: data.description || "",
        pointPerKg: Number(data.poinPerKg) || 0,
        active: data.active ?? true,
        createdAt: data.createdAt,
        categoryId: data.categoryId || "",
        nama: data.nama || "",
        poinPerKg: Number(data.poinPerKg) || 0
      };
    });
  } catch (error) {
    console.error("❌ Error getAllTrashTypes:", error);
    throw new Error("Gagal mengambil data jenis sampah.");
  }
}

// =============================
// GET ALL WASTE CATEGORIES
// =============================
export const getAllWasteCategories = async () => {
  try {
    const wasteRef = collection(db, 'wasteCategories');
    const wasteSnapshot = await getDocs(wasteRef);
    
    const categories = [];
    wasteSnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      categories.push({
        id: docSnap.id,
        nama: data.nama || "",
        description: data.description || "",
        poinPerKg: Number(data.poinPerKg) || 0,
        categoryId: data.categoryId || "",
        active: data.active ?? true,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt
      });
    });
    
    return categories;
  } catch (error) {
    console.error('Error getting waste categories:', error);
    throw error;
  }
};

// =============================
// ADD TRASH TYPE - PERBAIKAN
// =============================
export const addTrashType = async (trashData) => {
  try {
    const trashRef = collection(db, 'wasteCategories');
    
    // Generate categoryId jika tidak ada
    const generateCategoryId = (name) => {
      if (!name) return "";
      const baseId = name
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '')
        .substring(0, 30);
      const timestamp = Date.now().toString(36);
      return `${baseId}-${timestamp}`;
    };
    
    // Format data untuk Firestore
    const newTrash = {
      nama: trashData.nama || trashData.name || "",
      description: trashData.description || "",
      poinPerKg: parseFloat(trashData.poinPerKg || trashData.pointPerKg) || 0,
      categoryId: trashData.categoryId || generateCategoryId(trashData.nama || trashData.name),
      active: trashData.active !== undefined ? trashData.active : true,
      createdAt: serverTimestamp(), // Gunakan serverTimestamp
      updatedAt: serverTimestamp()
    };
    
    console.log("Data yang akan disimpan:", newTrash);
    
    const docRef = await addDoc(trashRef, newTrash);
    
    // Return data dengan format yang konsisten
    return {
      id: docRef.id,
      name: newTrash.nama,
      description: newTrash.description,
      pointPerKg: newTrash.poinPerKg,
      categoryId: newTrash.categoryId,
      active: newTrash.active,
      nama: newTrash.nama,
      poinPerKg: newTrash.poinPerKg
    };
  } catch (error) {
    console.error('Error adding trash type:', error);
    throw new Error(`Gagal menambahkan jenis sampah: ${error.message}`);
  }
};

// =============================
// UPDATE TRASH TYPE - PERBAIKAN
// =============================
export async function updateTrashType(id, data) {
  try {
    const ref = doc(db, "wasteCategories", id);

    // Handle both naming conventions
    const updateData = {
      ...(data.name && { nama: data.name }),
      ...(data.nama && { nama: data.nama }),
      ...(data.description && { description: data.description }),
      ...(data.pointPerKg !== undefined && { poinPerKg: Number(data.pointPerKg) }),
      ...(data.poinPerKg !== undefined && { poinPerKg: Number(data.poinPerKg) }),
      ...(data.categoryId && { categoryId: data.categoryId }),
      ...(data.active !== undefined && { active: data.active }),
      updatedAt: serverTimestamp(),
    };

    console.log("Update data:", updateData);
    await updateDoc(ref, updateData);
    return true;
  } catch (error) {
    console.error("❌ Error updateTrashType:", error);
    throw new Error(`Gagal memperbarui jenis sampah: ${error.message}`);
  }
}

// =============================
// FUNGSI LAIN TETAP SAMA
// =============================
export const getWasteCategoriesByStatus = async (active = true) => {
  try {
    const wasteRef = collection(db, 'wasteCategories');
    const wasteSnapshot = await getDocs(wasteRef);
    
    const categories = [];
    wasteSnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.active === active) {
        categories.push({
          id: docSnap.id,
          nama: data.nama || "",
          description: data.description || "",
          poinPerKg: Number(data.poinPerKg) || 0,
          categoryId: data.categoryId || "",
          active: data.active,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt
        });
      }
    });
    
    return categories;
  } catch (error) {
    console.error('Error getting waste categories by status:', error);
    throw error;
  }
};

export const getWasteCategoryById = async (id) => {
  try {
    const wasteDoc = await getDoc(doc(db, 'wasteCategories', id));
    
    if (wasteDoc.exists()) {
      const data = wasteDoc.data();
      return { 
        id: wasteDoc.id,
        nama: data.nama || "",
        description: data.description || "",
        poinPerKg: Number(data.poinPerKg) || 0,
        categoryId: data.categoryId || "",
        active: data.active ?? true,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt
      };
    } else {
      throw new Error('Category not found');
    }
  } catch (error) {
    console.error('Error getting waste category:', error);
    throw error;
  }
};

export async function getTrashTypeById(id) {
  try {
    const ref = doc(db, "wasteCategories", id);
    const snap = await getDoc(ref);

    if (!snap.exists()) return null;

    const data = snap.data();
    return {
      id: snap.id,
      name: data.nama || "",
      description: data.description || "",
      pointPerKg: Number(data.poinPerKg) || 0,
      active: data.active ?? true,
      createdAt: data.createdAt,
      categoryId: data.categoryId || "",
      nama: data.nama || "",
      poinPerKg: Number(data.poinPerKg) || 0
    };
  } catch (error) {
    console.error("❌ Error getTrashTypeById:", error);
    throw new Error("Gagal mengambil detail jenis sampah.");
  }
}

export async function deleteTrashType(id) {
  try {
    const ref = doc(db, "wasteCategories", id);
    await deleteDoc(ref);
    return true;
  } catch (error) {
    console.error("❌ Error deleteTrashType:", error);
    throw new Error("Gagal menghapus jenis sampah.");
  }
}

// =============================
// HELPER FUNCTION: GENERATE CATEGORY ID
// =============================
export const generateCategoryId = (name) => {
  if (!name) return "";
  
  const baseId = name
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .substring(0, 30);
  
  const timestamp = Date.now().toString(36);
  
  return `${baseId}-${timestamp}`;
};