/**
 * rewardApi.js
 * CRUD untuk Rewards / Voucher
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

const rewardCollection = collection(db, "rewards");

// ==========================
// GET ALL REWARDS
// ==========================
export async function getAllRewards() {
  try {
    const q = query(rewardCollection, orderBy("createdAt", "desc"));
    const snap = await getDocs(q);

    return snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));
  } catch (error) {
    console.error("❌ getAllRewards:", error);
    throw new Error("Gagal mengambil data reward");
  }
}

// ==========================
// GET REWARD BY ID
// ==========================
export async function getRewardById(id) {
  try {
    const ref = doc(db, "rewards", id);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;

    return { id: snap.id, ...snap.data() };
  } catch (error) {
    console.error("❌ getRewardById:", error);
    throw new Error("Gagal mengambil reward");
  }
}

// ==========================
// ADD REWARD
// ==========================
export async function addReward(data) {
  try {
    const newData = {
      nama: data.nama,
      description: data.description || "",
      poinCost: Number(data.poinCost),
      stok: Number(data.stok),
      active: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const ref = await addDoc(rewardCollection, newData);
    return ref.id;
  } catch (error) {
    console.error("❌ addReward:", error);
    throw new Error("Gagal menambah reward");
  }
}

// ==========================
// UPDATE REWARD
// ==========================
export async function updateReward(id, data) {
  try {
    const ref = doc(db, "rewards", id);
    await updateDoc(ref, {
      ...data,
      poinCost: Number(data.poinCost),
      stok: Number(data.stok),
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    console.error("❌ updateReward:", error);
    throw new Error("Gagal update reward");
  }
}

// ==========================
// DELETE REWARD
// ==========================
export async function deleteReward(id) {
  try {
    await deleteDoc(doc(db, "rewards", id));
    return true;
  } catch (error) {
    console.error("❌ deleteReward:", error);
    throw new Error("Gagal hapus reward");
  }
}
