"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Protected from "@/components/protected";
import { useState, useEffect } from "react";

export default function UserPage() {
  const { user, logout, deleteAccount, updateUserEmail } = useAuth();
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [updateLoading, setUpdateLoading] = useState(false);
  const [updateMessage, setUpdateMessage] = useState<string | null>(null);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const router = useRouter();

  useEffect(() => {
    if (user?.email) {
      setEmailInput(user.email);
    }
  }, [user?.email]);

  const handleLogout = async () => {
    setLogoutLoading(true);
    try {
      await logout();
      router.push("/login");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setLogoutLoading(false);
    }
  };

  const getDeleteErrorMessage = (error: any) => {
    switch (error?.code) {
      case "auth/wrong-password":
      case "auth/invalid-credential":
        return "Password is incorrect. Please try again.";
      case "auth/too-many-requests":
        return "Too many failed attempts. Please wait and try again.";
      case "auth/requires-recent-login":
        return "Please log in again, then try deleting your account.";
      default:
        return "Account could not be deleted. Please try again.";
    }
  };

  const handleDeleteAccount = async () => {
    if (!deletePassword) {
      setDeleteMessage({
        type: "error",
        text: "Please enter your password to confirm account deletion.",
      });
      return;
    }

    setDeleteLoading(true);
    setDeleteMessage(null);
    try {
      await deleteAccount(deletePassword);
      setDeleteMessage({
        type: "success",
        text: "Account deleted successfully. Redirecting to login page...",
      });
      setTimeout(() => {
        router.push("/login");
      }, 1800);
    } catch (error) {
      console.error("Delete account error:", error);
      setDeleteMessage({
        type: "error",
        text: getDeleteErrorMessage(error),
      });
    } finally {
      setDeleteLoading(false);
    }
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
                    onClick={() => {
                      setDeleteOpen((prev) => !prev);
                      setDeleteMessage(null);
                    }}
                    disabled={deleteLoading}
                    className="w-full bg-red-500 mt-3 mb-3 text-white py-3 rounded-lg font-semibold hover:bg-red-600 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {deleteOpen ? "Hide Delete Options" : "Delete Account"}
                  </button>

                  {deleteOpen && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-4 space-y-3">
                      <p className="text-sm text-red-700">
                        This action is permanent. Enter your password to confirm
                        deleting your account.
                      </p>
                      <input
                        type="password"
                        value={deletePassword}
                        onChange={(e) => setDeletePassword(e.target.value)}
                        className="w-full px-4 py-3 border border-red-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all duration-200"
                        placeholder="Enter your password"
                      />
                      <div className="flex gap-3">
                        <button
                          onClick={handleDeleteAccount}
                          disabled={deleteLoading || !deletePassword}
                          className="flex-1 bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {deleteLoading ? "Deleting..." : "Confirm Delete"}
                        </button>
                        <button
                          onClick={() => {
                            setDeleteOpen(false);
                            setDeletePassword("");
                            setDeleteMessage(null);
                          }}
                          disabled={deleteLoading}
                          className="flex-1 bg-white border border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {deleteMessage && (
                    <div
                      className={`px-4 py-3 rounded-lg text-sm ${
                        deleteMessage.type === "success"
                          ? "bg-green-50 border border-green-200 text-green-700"
                          : "bg-red-50 border border-red-200 text-red-700"
                      }`}
                    >
                      {deleteMessage.text}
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
                  disabled={logoutLoading}
                  className="w-full bg-red-500 text-white py-3 rounded-lg font-semibold hover:bg-red-600 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {logoutLoading ? (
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
