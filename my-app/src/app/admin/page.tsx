"use client";

import Protected from "@/components/protected";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/context/AuthContext";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaTrash } from "react-icons/fa6";

type AdminQuote = {
  id: string;
  quote: string;
  author: string;
  createdByEmail: string | null;
  validated: boolean;
  order: number;
};

export default function AdminPage() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();
  const [quotes, setQuotes] = useState<AdminQuote[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [validatingId, setValidatingId] = useState<string | null>(null);

  const loadQuotes = async () => {
    setLoading(true);
    try {
      const snapshot = await getDocs(collection(db, "quotes"));
      const list = snapshot.docs
        .map((item) => {
          const data = item.data();
          return {
            id: item.id,
            quote: String(data.quote ?? ""),
            author: String(data.author ?? "Unknown"),
            createdByEmail:
              typeof data.createdByEmail === "string"
                ? data.createdByEmail
                : null,
            validated: data.validated !== false,
            order: Number(data.order ?? Number.MAX_SAFE_INTEGER),
          } as AdminQuote;
        })
        .sort((a, b) => b.order - a.order);
      setQuotes(list);
    } catch (error) {
      console.error("Admin quotes could not be loaded:", error);
      setMessage("Quotes could not be loaded.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin) {
      router.replace("/");
      setLoading(false);
      return;
    }
    loadQuotes();
  }, [isAdmin, authLoading, router]);

  const handleValidate = async (id: string) => {
    setValidatingId(id);
    setQuotes((prev) =>
      prev.map((item) => (item.id === id ? { ...item, validated: true } : item)),
    );
    setMessage("Quote validated.");
    setValidatingId(null);

    void updateDoc(doc(db, "quotes", id), { validated: true }).catch(
      async (error: any) => {
        console.error("Quote could not be validated:", error);
        if (error?.code === "permission-denied" && user) {
          try {
            await setDoc(
              doc(db, "users", user.uid),
              { isAdmin: true, email: user.email },
              { merge: true },
            );
            await updateDoc(doc(db, "quotes", id), { validated: true });
            return;
          } catch (retryError: any) {
            console.error("Retry validate failed:", retryError);
            setQuotes((prev) =>
              prev.map((item) =>
                item.id === id ? { ...item, validated: false } : item,
              ),
            );
            setMessage(
              retryError?.code
                ? `Quote could not be validated (${retryError.code}).`
                : "Quote could not be validated.",
            );
            return;
          }
        }
        setQuotes((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, validated: false } : item,
          ),
        );
        setMessage(
          error?.code
            ? `Quote could not be validated (${error.code}).`
            : "Quote could not be validated.",
        );
      },
    );
  };

  const handleDelete = async (id: string) => {
    const approved = window.confirm("Delete this validated quote?");
    if (!approved) return;
    try {
      await deleteDoc(doc(db, "quotes", id));
      setQuotes((prev) => prev.filter((item) => item.id !== id));
      setMessage("Quote deleted.");
    } catch (error: any) {
      console.error("Quote could not be deleted:", error);
      if (error?.code === "permission-denied" && user) {
        try {
          await setDoc(
            doc(db, "users", user.uid),
            { isAdmin: true, email: user.email },
            { merge: true },
          );
          await deleteDoc(doc(db, "quotes", id));
          setQuotes((prev) => prev.filter((item) => item.id !== id));
          setMessage("Quote deleted.");
        } catch (retryError: any) {
          console.error("Retry delete failed:", retryError);
          setMessage(
            retryError?.code
              ? `Quote could not be deleted (${retryError.code}).`
              : "Quote could not be deleted.",
          );
        }
      } else {
        setMessage(
          error?.code
            ? `Quote could not be deleted (${error.code}).`
            : "Quote could not be deleted.",
        );
      }
    }
  };

  return (
    <Protected>
      <main className="min-h-screen bg-purple-300 dark:bg-gray-900 p-6">
        <div className="mx-auto max-w-5xl bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Admin Quote Validation</h1>
            <Link
              href="/"
              className="px-4 py-2 rounded-md bg-blue-600 text-white text-sm"
            >
              Back Home
            </Link>
          </div>

          {!isAdmin && !authLoading && (
            <div className="text-red-600 text-sm">Redirecting...</div>
          )}

          {message && <div className="text-sm text-blue-700">{message}</div>}

          {isAdmin && loading && (
            <div className="text-sm text-gray-600">Loading quotes...</div>
          )}

          {isAdmin && !loading && (
            <div className="space-y-3">
              {(() => {
                const pendingQuotes = quotes.filter((item) => !item.validated);
                const validatedQuotes = quotes.filter((item) => item.validated);

                return (
                  <>
                    <div className="text-sm text-gray-600">
                      Total: {quotes.length} | Pending: {pendingQuotes.length} |
                      Validated: {validatedQuotes.length}
                    </div>

                    <div className="space-y-2">
                      <h2 className="text-lg font-semibold text-orange-700">
                        Pending Validation
                      </h2>
                      {pendingQuotes.length === 0 && (
                        <div className="text-sm text-gray-500">
                          No pending quotes.
                        </div>
                      )}

                      {pendingQuotes.map((item) => (
                        <div
                          key={item.id}
                          className="border border-orange-300 dark:border-orange-500 rounded-lg p-4"
                        >
                          <div className="font-semibold">{item.quote}</div>
                          <div className="text-sm text-gray-600">
                            - {item.author} | Added by:{" "}
                            {item.createdByEmail || "Unknown"}
                          </div>

                          <div className="mt-2 flex items-center gap-2">
                            <button
                              onClick={() => handleValidate(item.id)}
                              disabled={validatingId === item.id}
                              className="px-3 py-2 rounded-md bg-green-600 text-white text-sm disabled:opacity-50"
                            >
                              {validatingId === item.id
                                ? "Validating..."
                                : "Validate"}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2">
                      <h2 className="text-lg font-semibold text-green-700">
                        Validated Quotes
                      </h2>
                      {validatedQuotes.length === 0 && (
                        <div className="text-sm text-gray-500">
                          No validated quotes yet.
                        </div>
                      )}

                      {validatedQuotes.map((item) => (
                        <div
                          key={item.id}
                          className="border border-gray-300 dark:border-gray-600 rounded-lg p-4"
                        >
                          <div className="font-semibold">{item.quote}</div>
                          <div className="text-sm text-gray-600">
                            - {item.author} | Added by:{" "}
                            {item.createdByEmail || "Unknown"}
                          </div>

                          <div className="mt-2 flex items-center gap-2">
                            <span className="text-green-700 text-sm font-medium">
                              Validated
                            </span>
                            <button
                              onClick={() => handleDelete(item.id)}
                              title="Delete quote"
                              aria-label="Delete quote"
                              className="p-2 rounded-md bg-red-600 text-white text-sm hover:bg-red-700"
                            >
                              <FaTrash />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                );
              })()}
            </div>
          )}
        </div>
      </main>
    </Protected>
  );
}
