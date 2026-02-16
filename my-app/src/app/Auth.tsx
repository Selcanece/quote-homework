"use client";

import React from "react";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

const Auth = () => {
  const { user, logout } = useAuth();

  if (user) {
    return (
      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Hoş geldin, {user.email}</span>
        </div>
        <button
          onClick={logout}
          className="px-4 py-2 bg-white text-purple-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors duration-200 shadow-md"
        >
          Çıkış Yap
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-end gap-3 p-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg">
      <Link
        href="/login"
        className="px-4 py-2 bg-white text-purple-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors duration-200 shadow-md"
      >
        Giriş Yap
      </Link>
      <Link
        href="/register"
        className="px-4 py-2 bg-purple-700 text-white rounded-lg font-semibold hover:bg-purple-800 transition-colors duration-200 shadow-md"
      >
        Kayıt Ol
      </Link>
    </div>
  );
};

export default Auth;
