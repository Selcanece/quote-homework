"use client";

import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

export default function LogoutPage() {
  const { user, logout, loading } = useAuth();

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <div style={{ padding: 24 }}>
      <h1>Quote App</h1>

      {user ? (
        <>
          <p>Welcome, {user.email}</p>
          <button onClick={logout}>Log Out</button>
        </>
      ) : (
        <>
          <p>Please log in or register.</p>
          <Link href="/login">Log In</Link>
          <br />
          <Link href="/register">Register</Link>
        </>
      )}
    </div>
  );
}
