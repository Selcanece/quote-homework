"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import {
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  deleteUser,
  updateEmail,
  verifyBeforeUpdateEmail,
} from "firebase/auth";
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";
import { doc, getFirestore, onSnapshot, setDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey:
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
    "AIzaSyCmxTnC8YUgYix8Yxpw4dilBapd8PbyHcc",
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ||
    "random-quotes-7d68e.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "random-quotes-7d68e",
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
    "random-quotes-7d68e.firebasestorage.app",
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "845401509852",
  appId:
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID ||
    "1:845401509852:web:019e1bf23c4cc7c76d4919",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

const app = initializeApp(firebaseConfig);
if (typeof window !== "undefined") {
  getAnalytics(app);
}
export const auth = getAuth(app);
export const db = getFirestore(app);

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
  updateUserEmail: (email: string, password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const getAdminOverrideKey = (uid: string) => `admin-override-${uid}`;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeUserDoc: (() => void) | null = null;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setLoading(true);
      setUser(user);
      if (!user) {
        if (unsubscribeUserDoc) {
          unsubscribeUserDoc();
          unsubscribeUserDoc = null;
        }
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      if (unsubscribeUserDoc) {
        unsubscribeUserDoc();
      }

      unsubscribeUserDoc = onSnapshot(
        doc(db, "users", user.uid),
        (userSnap) => {
          const docAdmin = Boolean(userSnap.data()?.isAdmin);
          const localAdmin =
            typeof window !== "undefined" &&
            sessionStorage.getItem(getAdminOverrideKey(user.uid)) === "1";
          setIsAdmin(docAdmin || localAdmin);
          setLoading(false);
        },
        (error) => {
          console.error("Admin flag could not be loaded:", error);
          setIsAdmin(false);
          setLoading(false);
        },
      );
    });

    return () => {
      if (unsubscribeUserDoc) {
        unsubscribeUserDoc();
      }
      unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const register = async (email: string, password: string) => {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );
    await setDoc(
      doc(db, "users", credential.user.uid),
      {
        email: credential.user.email,
        themePreference: "light",
        isAdmin: false,
      },
      { merge: true },
    );
  };

  const logout = async () => {
    const uid = auth.currentUser?.uid;
    if (uid && typeof window !== "undefined") {
      sessionStorage.removeItem(getAdminOverrideKey(uid));
    }
    await signOut(auth);
  };

  const deleteAccount = async (password: string) => {
    if (!auth.currentUser) {
      throw new Error("No user to delete");
    }
    await reauthenticate(password);
    await deleteUser(auth.currentUser);
    setUser(null);
  };

  const reauthenticate = async (password: string) => {
    if (!auth.currentUser || !auth.currentUser.email) {
      throw new Error("No user to reauthenticate");
    }
    const cred = EmailAuthProvider.credential(auth.currentUser.email, password);
    await reauthenticateWithCredential(auth.currentUser, cred);
  };

  const updateUserEmail = async (email: string, password: string) => {
    if (!auth.currentUser) {
      throw new Error("No user to update");
    }

    await reauthenticate(password);

    await verifyBeforeUpdateEmail(auth.currentUser, email);
  };

  const value = {
    user,
    isAdmin,
    loading,
    login,
    register,
    logout,
    deleteAccount,
    updateUserEmail,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
