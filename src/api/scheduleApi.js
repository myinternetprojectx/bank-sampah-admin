/**
 * scheduleApi.js
 * CRUD untuk jadwal pengambilan sampah
 * Collection: pickupSchedule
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
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "./firebase";

// ================================
// COLLECTION REF
// ================================
const pickupScheduleCollection = collection(db, "pickupSchedule");

// ================================
// GET ALL PICKUP SCHEDULES ✅ FIXED
// ================================
export async function getAllPickupSchedules() {
  try {
    const q = query(pickupScheduleCollection, orderBy("tanggal", "asc"));
    const snap = await getDocs(q);

    return snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));
  } catch (error) {
    console.error("❌ Error getAllPickupSchedules:", error);
    throw new Error("Gagal mengambil data jadwal.");
  }
}

// ================================
// GET PICKUP SCHEDULE BY ID
// ================================
export async function getPickupScheduleById(id) {
  try {
    const ref = doc(db, "pickupSchedule", id);
    const snap = await getDoc(ref);

    if (!snap.exists()) return null;

    return {
      id: snap.id,
      ...snap.data(),
    };
  } catch (error) {
    console.error("❌ Error getPickupScheduleById:", error);
    throw new Error("Gagal mengambil jadwal.");
  }
}

// ================================
// ADD PICKUP SCHEDULE
// ================================
export async function addPickupSchedule(data) {
  try {
    const { area, tanggal, waktuMulai, waktuSelesai, note } = data;

    if (!area || !tanggal || !waktuMulai || !waktuSelesai) {
      throw new Error("Area, tanggal, dan waktu wajib diisi.");
    }

    const newData = {
      area,
      tanggal,
      waktuMulai,
      waktuSelesai,
      note: note || "",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const ref = await addDoc(pickupScheduleCollection, newData);
    return ref.id;
  } catch (error) {
    console.error("❌ Error addPickupSchedule:", error);
    throw new Error("Gagal menambah jadwal.");
  }
}

// ================================
// UPDATE PICKUP SCHEDULE
// ================================
export async function updatePickupSchedule(id, data) {
  try {
    const ref = doc(db, "pickupSchedule", id);
    await updateDoc(ref, {
      ...data,
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    console.error("❌ Error updatePickupSchedule:", error);
    throw new Error("Gagal memperbarui jadwal.");
  }
}

// ================================
// DELETE PICKUP SCHEDULE
// ================================
export async function deletePickupSchedule(id) {
  try {
    const ref = doc(db, "pickupSchedule", id);
    await deleteDoc(ref);
    return true;
  } catch (error) {
    console.error("❌ Error deletePickupSchedule:", error);
    throw new Error("Gagal menghapus jadwal.");
  }
}
