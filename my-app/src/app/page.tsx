"use client";
import Cards from "../components/cards";
import { FaThumbsUp, FaThumbsDown } from "react-icons/fa6";
import { useQuote } from "@/context/QuoteContext";
import Auth from "./Auth";
import { useState, useEffect } from "react";
export default function Home() {
  const {
    quotes,
    currentIndex,
    setCurrentIndex,
    likes,
    setLikes,
    dislikes,
    setDislikes,
  } = useQuote();

  const [darkMode, setDarkMode] = useState(false);

  function handlePrevQuote() {
    setCurrentIndex((prev) => {
      if (prev === 0) {
        return quotes.length - 1;
      }
      return prev - 1;
    });
  }

  function handleNextQuote() {
    setCurrentIndex((prev) => (prev + 1) % quotes.length);
  }

  function handleThumbsUp() {
    setLikes((prev) => {
      const copy = [...prev];
      copy[currentIndex]++;
      return copy;
    });
  }
  function handleThumbsDown() {
    setDislikes((prev) => {
      const copy = [...prev];
      copy[currentIndex]++;
      return copy;
    });
  }

  useEffect(() => {
    if(darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  return (
    <Cards>
      <div className=" bg-white text-black dark:bg-gray-900 dark:text-white">
        <Auth />

      </div>
      <main className="min-h-screen w-full bg-purple-300 dark:bg-gray-900 flex items-center justify-center ">
        <div className="flex flex-col items-center gap-4">
          <div className="text-2xl font-bold text-center border border-black bg-white dark:bg-gray-900 p-4 rounded-md ">
            {quotes[currentIndex].quote}

            <div className="flex flex-row items-end justify-end ml-auto gap-2">
              <div className="flex items-center justify-center w-full">
                <div className="text-sm text-gray-700 text-center">
                  - {quotes[currentIndex].author}
                </div>
              </div>
              <div className="flex flex-row items-center justify-center">
                <div className="flex items-center justify-center border-2 border-gray-400 rounded-xl w-14 h-10 text-blue-400">
                  <FaThumbsUp
                    className="text-blue-400  w-4 h-4"
                    onClick={handleThumbsUp}
                  />
                  <span className="ml-1 text-black"></span>
                  {likes[currentIndex]}
                </div>
                <div className="flex items-center justify-center border-2 border-gray-400 rounded-xl w-14 h-10 text-blue-400">
                  <FaThumbsDown
                    className="text-blue-400 w-10 h-4"
                    onClick={handleThumbsDown}
                  />
                  <span className="ml-1 text-black"></span>
                  {dislikes[currentIndex]}
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-row items-center justify-center gap-2">
            <button
              className="border border-black bg-blue-400 text-black p-4 py6 rounded-md"
              onClick={handlePrevQuote}
            >
              PREV QUOTE
            </button>
            <button
              className="border border-black bg-blue-400 text-black p-4 py6 rounded-md"
              onClick={handleNextQuote}
            >
              NEXT QUOTE
            </button>
          </div>
        </div>
      </main>
    </Cards>
  );
}
