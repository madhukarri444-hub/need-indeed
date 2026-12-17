import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";

export async function logUserActivity(uid, type, details) {
  if (!uid) return;
  try {
    await addDoc(collection(db, "users", uid, "activity"), {
      type,
      details,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.error("Failed to log activity:", err);
  }
}