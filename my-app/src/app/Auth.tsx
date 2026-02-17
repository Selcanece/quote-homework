"use client";

import React from "react";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { useState } from "react";
import { useEffect } from "react";
import { db } from "@/context/AuthContext";
import { doc, getDoc, setDoc } from "firebase/firestore";

const Auth = () => {
  const { user, logout, isAdmin } = useAuth();

  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    darkMode ? root.classList.add("dark") : root.classList.remove("dark");
  }, [darkMode]);

  useEffect(() => {
    const loadThemePreference = async () => {
      if (!user) {
        setDarkMode(false);
        return;
      }

      try {
        const userRef = doc(db, "users", user.uid);
        const snap = await getDoc(userRef);
        const storedTheme = snap.data()?.themePreference;
        setDarkMode(storedTheme === "dark");
      } catch (error) {
        console.error("Theme preference could not be loaded:", error);
      }
    };

    loadThemePreference();
  }, [user]);

  const handleDarkMode = async () => {
    if (!user) return;
    const newTheme = !darkMode;
    setDarkMode(newTheme);

    try {
      await setDoc(
        doc(db, "users", user.uid),
        {
          email: user.email,
          themePreference: newTheme ? "dark" : "light",
        },
        { merge: true },
      );
    } catch (error) {
      console.error("Theme preference could not be saved:", error);
      setDarkMode(!newTheme);
    }
  };

  if (user) {
    return (
      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Welcome, {user.email}</span>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <label className="text-sm font-medium text-gray-700">Theme</label>
            <p className="text-xs text-gray-500">Enable dark mode</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={darkMode}
              onChange={handleDarkMode}
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
          </label>
        </div>

        <div className="flex items-center gap-3">
          {isAdmin && (
            <Link
              href="/admin"
              className="px-4 py-2 bg-yellow-300 text-purple-700 rounded-lg font-semibold hover:bg-yellow-200 transition-colors duration-200 shadow-md"
            >
              Admin
            </Link>
          )}
          <Link
            href="/userPage"
            className="px-4 py-2 bg-white text-purple-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors duration-200 shadow-md"
          >
            Settings
          </Link>
          <button
            onClick={logout}
            className="px-4 py-2 bg-white text-purple-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors duration-200 shadow-md"
          >
            Log Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-end gap-3 p-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg">
      <Link
        href="/login"
        className="px-4 py-2 bg-white text-purple-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors duration-200 shadow-md"
      >
        Login
      </Link>
      <Link
        href="/register"
        className="px-4 py-2 bg-purple-700 text-white rounded-lg font-semibold hover:bg-purple-800 transition-colors duration-200 shadow-md"
      >
        Register
      </Link>
    </div>
  );
};

export default Auth;
