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

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<void>;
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
    await createUserWithEmailAndPassword(auth, email, password);
  };

  const logout = async () => {
    await signOut(auth);
  };

  const deleteAccount = async () => {
    if (!auth.currentUser) {
      throw new Error("No user to delete");
    }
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
    // First reauthenticate
    await reauthenticate(password);
    // Then send verification email to new address
    // Firebase will send a verification link to the new email
    // User needs to click the link to complete the email change
    await verifyBeforeUpdateEmail(auth.currentUser, email);
    // Note: Email won't be updated until user clicks the verification link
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
