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
import { doc, getFirestore, setDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCmxTnC8YUgYix8Yxpw4dilBapd8PbyHcc",
  authDomain: "random-quotes-7d68e.firebaseapp.com",
  projectId: "random-quotes-7d68e",
  storageBucket: "random-quotes-7d68e.firebasestorage.app",
  messagingSenderId: "845401509852",
  appId: "1:845401509852:web:019e1bf23c4cc7c76d4919",
  measurementId: "G-M513BBHZB2",
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const db = getFirestore(app);

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
  updateUserEmail: (email: string, password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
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
      },
      { merge: true },
    );
  };

  const logout = async () => {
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
