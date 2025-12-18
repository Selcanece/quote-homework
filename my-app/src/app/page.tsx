"use client";
import Cards from "@/components/cards";
import { useState } from "react";
import { quotes } from "../../quotes";
import { FaThumbsUp, FaThumbsDown } from "react-icons/fa6";
import { useEffect } from "react";

export default function Home() {
  const [quote, setQuote] = useState(0);
  const [thumbsUp, setThumbsUp] = useState(0);
  const [thumbsDown, setThumbsDown] = useState(0);

  const [likes, setLikes] = useState<number[]>(() =>
    Array(quotes.length).fill(0)
  );
  const [dislikes, setDislikes] = useState<number[]>(() =>
    Array(quotes.length).fill(0)
  );

  useEffect(() => {
    setThumbsUp(0);
    setThumbsDown(0);
  }, [quote]);
  function handleNextQuote() {
    setQuote(quote + 1);
  }
  function handlePrevQuote() {
    if (quote > 0) {
      return setQuote(quote - 1);
    }
    return;
  }
  function handleThumbsUp() {
    setLikes((prev) => {
      const copy = [...prev];
      copy[quote]++;
      return copy;
    });
  }
  function handleThumbsDown() {
    setDislikes((prev) => {
      const copy = [...prev];
      copy[quote]++;
      return copy;
    });
  }

  return (
    <Cards>
      <main className="min-h-screen w-full bg-purple-300 flex items-center justify-center ">
        <div className="flex flex-col items-center gap-4">
          <p className="text-2xl font-bold text-center border border-black bg-white p-4 rounded-md ">
            {quotes[quote].quote}

            <div className="flex flex-row items-end justify-end ml-auto gap-2">
              <div className="flex items-center justify-center w-full">
                <div className="text-sm text-gray-700 text-center">
                  - {quotes[quote].author}
                </div>
              </div>
              <div className="flex flex-row items-center justify-center">
                <div className="flex items-center justify-center border-2 border-gray-400 rounded-xl w-14 h-10 text-blue-400">
                  <FaThumbsUp
                    className="text-blue-400  w-4 h-4"
                    onClick={handleThumbsUp}
                  />
                  <span className="ml-1 text-black"></span>
                  {likes[quote]}
                </div>
                <div className="flex items-center justify-center border-2 border-gray-400 rounded-xl w-14 h-10 text-blue-400">
                  <FaThumbsDown
                    className="text-blue-400 w-10 h-4"
                    onClick={handleThumbsDown}
                  />
                  <span className="ml-1 text-black"></span>
                  {dislikes[quote]}
                </div>
              </div>
            </div>
          </p>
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
