import { db } from "../lib/firebase";
import { 
  collection, 
  doc, 
  addDoc, 
  getDocs, 
  getDoc, 
  query, 
  where, 
  orderBy, 
  serverTimestamp, 
  updateDoc, 
  increment 
} from "firebase/firestore";

export const firestoreService = {
  // CUSTOMERS
  async getCustomers(userId) {
    if (!userId) return [];
    const q = query(
      collection(db, "customers"),
      where("userId", "==", userId)
    );
    const snapshot = await getDocs(q);
    const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    // Sort in memory to avoid requiring a composite index in Firestore
    return results.sort((a, b) => {
      const timeA = a.createdAt?.toMillis() || 0;
      const timeB = b.createdAt?.toMillis() || 0;
      return timeB - timeA;
    });
  },

  async getCustomer(userId, customerId) {
    if (!userId || !customerId) return null;
    const docRef = doc(db, "customers", customerId);
    const snapshot = await getDoc(docRef);
    if (snapshot.exists() && snapshot.data().userId === userId) {
      return { id: snapshot.id, ...snapshot.data() };
    }
    return null;
  },

  async addCustomer(userId, customerData) {
    if (!userId) throw new Error("User must be logged in");
    const docRef = await addDoc(collection(db, "customers"), {
      ...customerData,
      userId,
      balance: parseFloat(customerData.balance) || 0,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  },

  async updateCustomer(userId, customerId, customerData) {
    if (!userId || !customerId) throw new Error("Invalid request");
    const docRef = doc(db, "customers", customerId);
    await updateDoc(docRef, {
      ...customerData,
      updatedAt: serverTimestamp()
    });
    return true;
  },

  async deleteCustomer(userId, customerId) {
    if (!userId || !customerId) throw new Error("Invalid request");
    const { deleteDoc } = await import("firebase/firestore");
    const docRef = doc(db, "customers", customerId);
    await deleteDoc(docRef);
    return true;
  },

  // TRANSACTIONS
  async getTransactions(userId) {
    if (!userId) return [];
    const q = query(
      collection(db, "transactions"),
      where("userId", "==", userId)
    );
    const snapshot = await getDocs(q);
    const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    return results.sort((a, b) => {
      // Sort by date string first, then fallback to createdAt
      const dateA = new Date(a.date).getTime() || 0;
      const dateB = new Date(b.date).getTime() || 0;
      if (dateA !== dateB) return dateB - dateA;
      
      const timeA = a.createdAt?.toMillis() || 0;
      const timeB = b.createdAt?.toMillis() || 0;
      return timeB - timeA;
    });
  },

  async getCustomerTransactions(userId, customerId) {
    if (!userId || !customerId) return [];
    const q = query(
      collection(db, "transactions"),
      where("userId", "==", userId),
      where("customerId", "==", customerId)
    );
    const snapshot = await getDocs(q);
    const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    return results.sort((a, b) => {
      const dateA = new Date(a.date).getTime() || 0;
      const dateB = new Date(b.date).getTime() || 0;
      return dateB - dateA;
    });
  },

  async addTransaction(userId, transactionData) {
    if (!userId) throw new Error("User must be logged in");
    
    const amount = parseFloat(transactionData.amount);
    
    // Add the transaction
    const docRef = await addDoc(collection(db, "transactions"), {
      ...transactionData,
      userId,
      amount,
      createdAt: serverTimestamp()
    });

    // Update the customer's balance
    // Credit increases balance (dues), Payment decreases balance
    const balanceChange = transactionData.type === 'Credit' ? amount : -amount;
    const customerRef = doc(db, "customers", transactionData.customerId);
    
    await updateDoc(customerRef, {
      balance: increment(balanceChange)
    });

    return docRef.id;
  },

  // USER PROFILE (SETTINGS)
  async getUserProfile(userId) {
    if (!userId) return null;
    const docRef = doc(db, "users", userId);
    const snapshot = await getDoc(docRef);
    if (snapshot.exists()) {
      return { id: snapshot.id, ...snapshot.data() };
    }
    return null;
  },

  async updateUserProfile(userId, profileData) {
    if (!userId) throw new Error("User must be logged in");
    const docRef = doc(db, "users", userId);
    
    // We use setDoc with merge:true so it creates the document if it doesn't exist
    // (useful for legacy accounts created before the users collection logic was added)
    const { setDoc } = await import("firebase/firestore");
    await setDoc(docRef, {
      ...profileData,
      updatedAt: serverTimestamp()
    }, { merge: true });
    
    return true;
  }
};
