"use client";

import { FormEvent, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { auth, db } from "@/context/AuthContext";
import { doc, setDoc } from "firebase/firestore";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const ADMIN_PASSWORD = "may1234";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const wantsAdminLogin = isAdminLogin;
      if (wantsAdminLogin && adminPassword !== ADMIN_PASSWORD) {
        throw new Error("Admin password is incorrect.");
      }

      await login(email, password);

      if (wantsAdminLogin) {
        const currentUser = auth.currentUser;
        if (!currentUser) {
          throw new Error("Admin authentication failed.");
        }
        if (typeof window !== "undefined") {
          sessionStorage.setItem(`admin-override-${currentUser.uid}`, "1");
        }
        // Best-effort sync for projects using Firestore rules based on isAdmin field.
        void setDoc(
          doc(db, "users", currentUser.uid),
          { isAdmin: true, email: currentUser.email },
          { merge: true },
        ).catch((syncError) => {
          console.error("Admin flag sync failed:", syncError);
        });
        router.push("/admin");
        return;
      }
      router.push("/");
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-300 via-blue-300 to-purple-400 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl p-8 space-y-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Login</h1>
            <p className="text-gray-600 text-sm">
              Login To Your Account and Continue
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                E-Mail
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all duration-200"
                placeholder="example@email.com"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all duration-200"
                placeholder="••••••"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                id="isAdminLogin"
                type="checkbox"
                checked={isAdminLogin}
                onChange={(e) => {
                  setIsAdminLogin(e.target.checked);
                  if (!e.target.checked) {
                    setAdminPassword("");
                  }
                }}
                className="h-4 w-4 accent-purple-600"
              />
              <label
                htmlFor="isAdminLogin"
                className="text-sm font-medium text-gray-700"
              >
                Login as admin
              </label>
            </div>

            {isAdminLogin && (
              <div>
              <label
                htmlFor="adminPassword"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Admin Password (optional)
              </label>
              <input
                id="adminPassword"
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                required={isAdminLogin}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent outline-none transition-all duration-200"
                placeholder="Enter admin password for admin login"
                autoComplete="off"
              />
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Logging in...
                </span>
              ) : (
                "Login"
              )}
            </button>
          </form>

          <div className="text-center text-sm text-gray-600">
            Don't have an account?{" "}
            <Link
              href="/register"
              className="text-purple-600 font-semibold hover:text-purple-700 hover:underline"
            >
              Register
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
