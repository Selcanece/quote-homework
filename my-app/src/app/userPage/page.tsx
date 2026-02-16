"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Protected from "@/components/protected";
import { useState, useEffect } from "react";

export default function UserPage() {
  const { user, logout, deleteAccount, updateUserEmail } = useAuth();
  const [showMessage, setShowMessage] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [updateLoading, setUpdateLoading] = useState(false);
  const [updateMessage, setUpdateMessage] = useState<string | null>(null);

  const router = useRouter();

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.email) {
      setEmailInput(user.email);
    }
  }, [user?.email]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [darkMode]);

  const handleLogout = async () => {
    setLoading(true);
    try {
      await logout();
      router.push("/login");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setLoading(true);
    try {
      await deleteAccount();
      setShowMessage(true);
    } catch (error) {
      console.error("Delete account error:", error);
    } finally {
      setShowMessage(true);
      setTimeout(() => {
        setShowMessage(false);
      }, 3000);
      setLoading(false);
    }
    setTimeout(() => {
      router.push("/login");
    }, 3000);
  };

  const handleUpdateEmail = async () => {
    if (!passwordInput) {
      setUpdateMessage("Please enter your password to update email.");
      setTimeout(() => setUpdateMessage(null), 3000);
      return;
    }
    setUpdateLoading(true);
    setUpdateMessage(null);
    try {
      await updateUserEmail(emailInput, passwordInput);
      setUpdateMessage(
        `Verification email sent to ${emailInput}. Please check your inbox and click the verification link to complete the email change.`
      );
      setPasswordInput("");
    } catch (error: any) {
      setUpdateMessage(error?.message || "Failed to update email.");
      console.error("Update email error:", error);
    } finally {
      setUpdateLoading(false);
      setTimeout(() => setUpdateMessage(null), 5000);
    }
  };

  return (
    <Protected>
      <div className="min-h-screen bg-gradient-to-br from-purple-300 via-blue-300 to-purple-400 flex items-center justify-center p-4">
        <div className="w-full max-w-2xl">
          <div className="bg-white rounded-2xl shadow-2xl p-8 space-y-6">
            <div className="text-center border-b pb-6">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                User Settings
              </h1>
              <p className="text-gray-600 text-sm">
                Manage your profile information and settings
              </p>
            </div>

            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                  Profile Information
                </h2>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      E-Mail Address
                    </label>
                    <div className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-800">
                      {user?.email || "Loading..."}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      User ID
                    </label>
                    <div className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-600 text-sm font-mono break-all">
                      {user?.uid || "Loading..."}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                  Settings
                </h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-gray-700">
                        Notifications
                      </label>
                      <p className="text-xs text-gray-500">
                        Enable email notifications
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        defaultChecked
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Update Email
                    </label>
                    <p className="text-xs text-gray-500">Change your email</p>
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="w-full mt-2 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all duration-200"
                      placeholder="new@email.com"
                    />
                    <input
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      className="w-full mt-2 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all duration-200"
                      placeholder="Enter your password to verify"
                    />
                    <button
                      onClick={handleUpdateEmail}
                      disabled={updateLoading || !passwordInput}
                      className="w-full bg-blue-500 mt-3 mb-3 text-white py-3 rounded-lg font-semibold hover:bg-blue-600 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {updateLoading ? "Updating..." : "Update Email"}
                    </button>
                    {updateMessage && (
                      <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-lg text-sm">
                        {updateMessage}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Account Deletion
                  </label>
                  <p className="text-xs text-gray-500">Delete your account</p>
                  <button
                    onClick={handleDeleteAccount}
                    disabled={loading}
                    className="w-full bg-red-500 mt-3 mb-3 text-white py-3 rounded-lg font-semibold hover:bg-red-600 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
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
                        Deleting...
                      </span>
                    ) : (
                      "Delete Account"
                    )}
                  </button>
                  {showMessage && (
                    <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                      Account deleted successfully
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-4">
                <button
                  onClick={() => router.push("/")}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  Return to Home Page
                </button>
                <button
                  onClick={handleLogout}
                  disabled={loading}
                  className="w-full bg-red-500 text-white py-3 rounded-lg font-semibold hover:bg-red-600 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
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
                      Logging out...
                    </span>
                  ) : (
                    "Log Out"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Protected>
  );
}
