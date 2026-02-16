"use client";

import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

export default function HomePage() {
  const { user, logout, loading } = useAuth();

  if (loading) {
    return <p>Yükleniyor...</p>;
  }

  return (
    <div style={{ padding: 24 }}>
      <h1>Quote Uygulaması</h1>

      {user ? (
        <>
          <p>Hoş geldin, {user.email}</p>
          <button onClick={logout}>Çıkış Yap</button>
          {/* Buraya korumalı içeriklerini koyabilirsin */}
        </>
      ) : (
        <>
          <p>Lütfen giriş yap veya kayıt ol.</p>
          <Link href="/login">Giriş Yap</Link>
          <br />
          <Link href="/register">Kayıt Ol</Link>
        </>
      )}
    </div>
  );
}
