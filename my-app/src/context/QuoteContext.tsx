"use client";
import {
  createContext,
  useState,
  useContext,
  ReactNode,
  useEffect,
} from "react";
import { quotes as fallbackQuotes } from "../../quotes";
import { auth, db } from "./AuthContext";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";

const isOfflineFirestoreError = (error: unknown) => {
  if (typeof error === "object" && error !== null && "code" in error) {
    return (error as { code?: string }).code === "unavailable";
  }
  return false;
};

type QuoteItem = {
  id: string;
  quote: string;
  author: string;
  createdByUid: string | null;
  createdByEmail: string | null;
  order: number;
  validated: boolean;
};

type QuoteContextType = {
  quotes: QuoteItem[];
  loadingQuotes: boolean;
  currentIndex: number;
  setCurrentIndex: (index: number | ((prev: number) => number)) => void;
  likes: number[];
  setLikes: React.Dispatch<React.SetStateAction<number[]>>;
  dislikes: number[];
  setDislikes: React.Dispatch<React.SetStateAction<number[]>>;
  addQuote: (quote: string, author: string) => Promise<void>;
  updateQuote: (id: string, quote: string, author: string) => Promise<void>;
  deleteQuote: (id: string) => Promise<void>;
};

const QuoteContext = createContext<QuoteContextType | undefined>(undefined);

export const QuoteProvider = ({ children }: { children: ReactNode }) => {
  const fallbackQuoteItems: QuoteItem[] = fallbackQuotes.map((item, index) => ({
    id: `fallback-${index}`,
    quote: item.quote,
    author: item.author,
    createdByUid: null,
    createdByEmail: null,
    order: index,
    validated: true,
  }));

  const [quotes, setQuotes] = useState<QuoteItem[]>(fallbackQuoteItems);
  const [loadingQuotes, setLoadingQuotes] = useState(false);

  const parseStoredCounts = (raw: string | null) => {
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.map((item) => Number(item) || 0)
        : [];
    } catch {
      return [];
    }
  };

  const normalizeCounts = (arr: number[], targetLength: number) => {
    if (arr.length === targetLength) return arr;
    const next = Array(targetLength).fill(0);
    for (let i = 0; i < Math.min(arr.length, targetLength); i++) {
      next[i] = arr[i];
    }
    return next;
  };

  const [currentIndex, setCurrentIndex] = useState<number>(0);

  const [likes, setLikes] = useState<number[]>([]);

  const [dislikes, setDislikes] = useState<number[]>([]);

  const fetchQuotes = async () => {
    const quotesRef = collection(db, "quotes");
    let snapshot = await getDocs(quotesRef);

    if (snapshot.empty) {
      const batch = writeBatch(db);
      fallbackQuotes.forEach((item, index) => {
        const quoteRef = doc(quotesRef);
        batch.set(quoteRef, {
          quote: item.quote,
          author: item.author,
          order: index,
          createdByUid: null,
          createdByEmail: null,
          validated: true,
        });
      });
      await batch.commit();
      snapshot = await getDocs(quotesRef);
    }

    return snapshot.docs
      .map((item) => {
        const data = item.data();
        return {
          id: item.id,
          quote: String(data.quote ?? ""),
          author: String(data.author ?? "Unknown"),
          createdByUid:
            typeof data.createdByUid === "string" ? data.createdByUid : null,
          createdByEmail:
            typeof data.createdByEmail === "string"
              ? data.createdByEmail
              : null,
          order: Number(data.order ?? Number.MAX_SAFE_INTEGER),
          validated: data.validated !== false,
        } as QuoteItem;
      })
      .sort((a, b) => b.order - a.order);
  };

  useEffect(() => {
    let mounted = true;

    const loadQuotes = async () => {
      setLoadingQuotes(true);
      try {
        const remoteQuotes = await fetchQuotes();

        if (mounted) {
          setQuotes((prev) => {
            if (remoteQuotes.length > 0) return remoteQuotes;
            return prev.length > 0 ? prev : fallbackQuoteItems;
          });
        }
      } catch (error: unknown) {
        if (!isOfflineFirestoreError(error)) {
          console.error("Quotes could not be loaded from Firebase:", error);
        }
        if (mounted) {
          setQuotes((prev) => (prev.length > 0 ? prev : fallbackQuoteItems));
        }
      } finally {
        if (mounted) {
          setLoadingQuotes(false);
        }
      }
    };

    loadQuotes();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const savedIndex = localStorage.getItem("quoteIndex");
    const parsedIndex = savedIndex ? Number(savedIndex) : 0;
    setCurrentIndex(Number.isFinite(parsedIndex) ? parsedIndex : 0);

    setLikes(parseStoredCounts(localStorage.getItem("quoteLikes")));
    setDislikes(parseStoredCounts(localStorage.getItem("quoteDislikes")));
  }, []);

  const addQuote = async (quote: string, author: string) => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error("You must be logged in to add a quote.");
    }

    const cleanQuote = quote.trim();
    const cleanAuthor = author.trim() || currentUser.email || "Unknown";

    if (!cleanQuote) {
      throw new Error("Quote text is required.");
    }

    const createdAtOrder = Date.now();
    const newQuoteRef = doc(collection(db, "quotes"));
    const newQuoteId = newQuoteRef.id;

    setQuotes((prev) => {
      const next = [
        ...prev,
        {
          id: newQuoteId,
          quote: cleanQuote,
          author: cleanAuthor,
          createdByUid: currentUser.uid,
          createdByEmail: currentUser.email || null,
          order: createdAtOrder,
          validated: false,
        },
      ].sort((a, b) => b.order - a.order);
      const nextIndex = next.findIndex((item) => item.id === newQuoteId);
      if (nextIndex >= 0) {
        setCurrentIndex(nextIndex);
      }
      return next;
    });

    try {
      await setDoc(newQuoteRef, {
        quote: cleanQuote,
        author: cleanAuthor,
        createdByUid: currentUser.uid,
        createdByEmail: currentUser.email || null,
        order: createdAtOrder,
        validated: false,
      });
    } catch (error) {
      setQuotes((prev) => prev.filter((item) => item.id !== newQuoteId));
      throw error;
    }
  };

  const updateQuote = async (id: string, quote: string, author: string) => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error("You must be logged in to update a quote.");
    }

    const target = quotes.find((item) => item.id === id);
    if (!target) {
      throw new Error("Quote not found.");
    }
    if (!target.createdByUid || target.createdByUid !== currentUser.uid) {
      throw new Error("Only the user who added this quote can update it.");
    }

    const cleanQuote = quote.trim();
    const cleanAuthor = author.trim() || currentUser.email || "Unknown";
    if (!cleanQuote) {
      throw new Error("Quote text is required.");
    }

    await updateDoc(doc(db, "quotes", id), {
      quote: cleanQuote,
      author: cleanAuthor,
    });
    setQuotes((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              quote: cleanQuote,
              author: cleanAuthor,
            }
          : item,
      ),
    );
  };

  const deleteQuote = async (id: string) => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error("You must be logged in to delete a quote.");
    }

    const target = quotes.find((item) => item.id === id);
    if (!target) {
      throw new Error("Quote not found.");
    }
    if (!target.createdByUid || target.createdByUid !== currentUser.uid) {
      throw new Error("Only the user who added this quote can delete it.");
    }

    await deleteDoc(doc(db, "quotes", id));
    setQuotes((prev) => prev.filter((item) => item.id !== id));
    setCurrentIndex((prev) => {
      const maxIndex = Math.max(0, quotes.length - 2);
      return Math.min(prev, maxIndex);
    });
  };

  useEffect(() => {
    if (quotes.length === 0) return;
    setLikes((prev) => normalizeCounts(prev, quotes.length));
    setDislikes((prev) => normalizeCounts(prev, quotes.length));
    setCurrentIndex((prev) => {
      if (prev < 0) return 0;
      if (prev >= quotes.length) return 0;
      return prev;
    });
  }, [quotes.length]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("quoteIndex", currentIndex.toString());
    }
  }, [currentIndex]);
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("quoteLikes", JSON.stringify(likes));
    }
  }, [likes]);
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("quoteDislikes", JSON.stringify(dislikes));
    }
  }, [dislikes]);
  return (
    <QuoteContext.Provider
      value={{
        quotes,
        loadingQuotes,
        currentIndex,
        setCurrentIndex,
        likes,
        setLikes,
        dislikes,
        setDislikes,
        addQuote,
        updateQuote,
        deleteQuote,
      }}
    >
      {children}
    </QuoteContext.Provider>
  );
};

export const useQuote = () => {
  const context = useContext(QuoteContext);
  if (context === undefined) {
    throw new Error("useQuote must be used within a QuoteProvider");
  }
  return context;
};
