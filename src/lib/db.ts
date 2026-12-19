import { ref, set } from "firebase/database";
import { doc, setDoc } from "firebase/firestore";
import { firestore, rtdb } from "@/lib/firebase";

export interface RegistrationRecord {
  ignitiaId: string;
  name: string;
  email: string;
  college: string;
  passType: string;
  amountRupees: number;
  orderId: string;
  paymentId: string;
  paymentMode: "demo" | "razorpay";
  createdAt: string;
}

/**
 * Persists a verified registration + payment receipt to Firebase Realtime Database
 * (primary) and Firestore (secondary).
 */
export async function saveRegistration(record: RegistrationRecord): Promise<{
  saved: boolean;
  error?: string;
}> {
  try {
    await Promise.allSettled([
      set(ref(rtdb, `registrations/${record.ignitiaId}`), record),
      setDoc(doc(firestore, "registrations", record.ignitiaId), record),
    ]);
    return { saved: true };
  } catch (err) {
    return {
      saved: false,
      error: err instanceof Error ? err.message : "Database write failed",
    };
  }
}
