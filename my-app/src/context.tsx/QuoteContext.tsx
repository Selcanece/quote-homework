"use client";
import {
  createContext,
  useState,
  useContext,
  ReactNode,
  useEffect,
} from "react";
import { quotes } from "../../quotes";

type QuoteContextType = {
  quotes: typeof quotes;
  currentIndex: number;
  setCurrentIndex: (index: number | ((prev: number) => number)) => void;
  likes: number[];
  setLikes: React.Dispatch<React.SetStateAction<number[]>>;
  dislikes: number[];
  setDislikes: React.Dispatch<React.SetStateAction<number[]>>;
};

const QuoteContext = createContext<QuoteContextType | undefined>(undefined);

export const QuoteProvider = ({ children }: { children: ReactNode }) => {
  const [currentIndex, setCurrentIndex] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("quoteIndex");
      return saved ? Number(saved) : 0;
    }
    return 0;
  });

  const [likes, setLikes] = useState<number[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("quoteLikes");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return Array(quotes.length).fill(0);
        }
      }
    }
    return Array(quotes.length).fill(0);
  });

  const [dislikes, setDislikes] = useState<number[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("quoteDislikes");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return Array(quotes.length).fill(0);
        }
      }
    }
    return Array(quotes.length).fill(0);
  });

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
        quotes: quotes,
        currentIndex,
        setCurrentIndex,
        likes,
        setLikes,
        dislikes,
        setDislikes,
      }}
    >
      {children}
    </QuoteContext.Provider>
  );
};

// Custom hook - kullanımı kolaylaştırmak için
export const useQuote = () => {
  const context = useContext(QuoteContext);
  if (context === undefined) {
    throw new Error("useQuote must be used within a QuoteProvider");
  }
  return context;
};
