"use client";
import Cards from "../components/cards";
import { FaThumbsUp, FaThumbsDown } from "react-icons/fa6";
import { useQuote } from "@/context/QuoteContext";
import Auth from "./Auth";
import { useAuth } from "@/context/AuthContext";
import { useEffect, useMemo, useState } from "react";
export default function Home() {
  const {
    quotes,
    currentIndex,
    setCurrentIndex,
    likes,
    setLikes,
    dislikes,
    setDislikes,
    addQuote,
    updateQuote,
    deleteQuote,
  } = useQuote();
  const { user } = useAuth();
  const [newQuote, setNewQuote] = useState("");
  const [newAuthor, setNewAuthor] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editQuote, setEditQuote] = useState("");
  const [editAuthor, setEditAuthor] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showOnlyMine, setShowOnlyMine] = useState(false);
  const isErrorFeedback =
    !!feedback &&
    !feedback.toLowerCase().includes("success") &&
    !feedback.toLowerCase().includes("added");

  const visibleIndices = useMemo(() => {
    return quotes
      .map((item, index) => ({ item, index }))
      .filter(({ item }) =>
        showOnlyMine && user
          ? item.createdByUid === user.uid
          : item.validated,
      )
      .map(({ index }) => index);
  }, [quotes, showOnlyMine, user]);

  const activeQuote = quotes[currentIndex];
  const isOwner =
    !!user && !!activeQuote && activeQuote.createdByUid === user.uid;

  useEffect(() => {
    if (visibleIndices.length === 0) return;
    if (!visibleIndices.includes(currentIndex)) {
      setCurrentIndex(visibleIndices[0]);
    }
  }, [visibleIndices, currentIndex, setCurrentIndex]);

  function getActionErrorMessage(error: any, fallback: string) {
    if (error?.code === "permission-denied") {
      return "Permission denied by Firestore rules.";
    }
    return error?.message || fallback;
  }

  function handlePrevQuote() {
    if (visibleIndices.length === 0) return;
    const currentVisibleIndex = visibleIndices.indexOf(currentIndex);
    const normalizedIndex =
      currentVisibleIndex === -1 ? 0 : currentVisibleIndex;
    const prevVisibleIndex =
      normalizedIndex === 0 ? visibleIndices.length - 1 : normalizedIndex - 1;
    setCurrentIndex(visibleIndices[prevVisibleIndex]);
  }

  function handleNextQuote() {
    if (visibleIndices.length === 0) return;
    const currentVisibleIndex = visibleIndices.indexOf(currentIndex);
    const normalizedIndex =
      currentVisibleIndex === -1 ? 0 : currentVisibleIndex;
    const nextVisibleIndex = (normalizedIndex + 1) % visibleIndices.length;
    setCurrentIndex(visibleIndices[nextVisibleIndex]);
  }

  function handleThumbsUp() {
    if (quotes.length === 0) return;
    setLikes((prev) => {
      const copy = [...prev];
      copy[currentIndex]++;
      return copy;
    });
  }
  function handleThumbsDown() {
    if (quotes.length === 0) return;
    setDislikes((prev) => {
      const copy = [...prev];
      copy[currentIndex]++;
      return copy;
    });
  }

  async function handleAddQuote() {
    if (!user) {
      setFeedback("Please log in to add a quote.");
      return;
    }
    setIsSubmitting(true);
    setFeedback(null);
    try {
      await addQuote(newQuote, newAuthor);
      setNewQuote("");
      setNewAuthor("");
      setFeedback(
        "your quote added successfully,youu will be able to see it after validation",
      );
    } catch (error: any) {
      setFeedback(getActionErrorMessage(error, "Quote could not be added."));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleUpdateQuote() {
    if (!activeQuote) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      await updateQuote(activeQuote.id, editQuote, editAuthor);
      setIsEditMode(false);
      setFeedback("Quote updated successfully.");
    } catch (error: any) {
      setFeedback(getActionErrorMessage(error, "Quote could not be updated."));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteQuote() {
    if (!activeQuote) return;
    const approved = window.confirm("Delete this quote permanently?");
    if (!approved) return;

    setIsSubmitting(true);
    setFeedback(null);
    try {
      await deleteQuote(activeQuote.id);
      setIsEditMode(false);
      setFeedback("Quote deleted successfully.");
    } catch (error: any) {
      setFeedback(getActionErrorMessage(error, "Quote could not be deleted."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Cards>
      <div className="bg-white text-black dark:bg-gray-900 dark:text-white">
        <Auth />
      </div>
      <main className="min-h-screen w-full bg-purple-300 text-black dark:bg-gray-900 dark:text-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          {user && (
            <div className="w-full max-w-3xl flex items-center justify-between gap-2">
              <div className="text-sm text-gray-700 dark:text-gray-300">
                Total quotes: {quotes.length} | Showing: {visibleIndices.length}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowOnlyMine(false)}
                  className={`px-3 py-2 rounded-md text-sm ${
                    !showOnlyMine
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 dark:bg-gray-700"
                  }`}
                >
                  All Quotes
                </button>
                <button
                  onClick={() => setShowOnlyMine(true)}
                  className={`px-3 py-2 rounded-md text-sm ${
                    showOnlyMine
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 dark:bg-gray-700"
                  }`}
                >
                  My Quotes
                </button>
              </div>
            </div>
          )}

          {!activeQuote || visibleIndices.length === 0 ? (
            <div className="text-sm text-red-700 dark:text-red-300">
              {showOnlyMine
                ? "You have not added any quotes yet."
                : "No quotes found."}
            </div>
          ) : null}

          {activeQuote && visibleIndices.length > 0 && (
            <div className="text-2xl font-bold text-center border border-black/40 dark:border-gray-500 bg-white dark:bg-gray-800 p-4 rounded-md w-full max-w-3xl">
              {isEditMode ? (
                <div className="space-y-3">
                  <textarea
                    value={editQuote}
                    onChange={(e) => setEditQuote(e.target.value)}
                    className="w-full rounded-md border border-gray-300 dark:border-gray-600 p-3 text-base bg-white dark:bg-gray-900"
                    rows={3}
                  />
                  <input
                    type="text"
                    value={editAuthor}
                    onChange={(e) => setEditAuthor(e.target.value)}
                    className="w-full rounded-md border border-gray-300 dark:border-gray-600 p-3 text-base bg-white dark:bg-gray-900"
                    placeholder="Author"
                  />
                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={handleUpdateQuote}
                      disabled={isSubmitting}
                      className="px-4 py-2 rounded-md bg-blue-600 text-white text-sm disabled:opacity-50"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setIsEditMode(false)}
                      disabled={isSubmitting}
                      className="px-4 py-2 rounded-md bg-gray-300 text-black text-sm disabled:opacity-50"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {activeQuote.quote}
                  <div className="flex flex-row items-end justify-end ml-auto gap-2">
                    <div className="flex items-center justify-center w-full">
                      <div className="text-sm text-gray-700 dark:text-gray-300 text-center">
                        - {activeQuote.author}
                      </div>
                    </div>
                    <div className="flex flex-row items-center justify-center">
                      <div className="flex items-center justify-center border-2 border-gray-400 rounded-xl w-14 h-10 text-blue-400">
                        <FaThumbsUp
                          className="text-blue-400  w-4 h-4"
                          onClick={handleThumbsUp}
                        />
                        <span className="ml-1 text-black dark:text-white"></span>
                        {likes[currentIndex] ?? 0}
                      </div>
                      <div className="flex items-center justify-center border-2 border-gray-400 rounded-xl w-14 h-10 text-blue-400">
                        <FaThumbsDown
                          className="text-blue-400 w-10 h-4"
                          onClick={handleThumbsDown}
                        />
                        <span className="ml-1 text-black dark:text-white"></span>
                        {dislikes[currentIndex] ?? 0}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {isOwner && !isEditMode && (
                <div className="mt-4 flex gap-2 justify-end">
                  <button
                    onClick={() => {
                      setEditQuote(activeQuote.quote);
                      setEditAuthor(activeQuote.author);
                      setIsEditMode(true);
                    }}
                    className="px-4 py-2 rounded-md bg-yellow-500 text-black text-sm"
                  >
                    Edit Quote
                  </button>
                  <button
                    onClick={handleDeleteQuote}
                    disabled={isSubmitting}
                    className="px-4 py-2 rounded-md bg-red-600 text-white text-sm disabled:opacity-50"
                  >
                    Delete Quote
                  </button>
                </div>
              )}
            </div>
          )}
          <div className="flex flex-row items-center justify-center gap-2">
            <button
              className="border border-black/40 dark:border-gray-500 bg-blue-400 hover:bg-blue-500 text-black dark:text-white p-4 py-2 rounded-md"
              onClick={handlePrevQuote}
            >
              PREV QUOTE
            </button>
            <button
              className="border border-black/40 dark:border-gray-500 bg-blue-400 hover:bg-blue-500 text-black dark:text-white p-4 py-2 rounded-md"
              onClick={handleNextQuote}
            >
              NEXT QUOTE
            </button>
          </div>

          {user && (
            <div className="w-full max-w-3xl bg-white dark:bg-gray-800 border border-black/20 dark:border-gray-600 rounded-md p-4 space-y-3">
              <h2 className="text-lg font-semibold">Add a new quote</h2>
              <textarea
                value={newQuote}
                onChange={(e) => setNewQuote(e.target.value)}
                className="w-full rounded-md border border-gray-300 dark:border-gray-600 p-3 text-base bg-white dark:bg-gray-900"
                rows={3}
                placeholder="Write your quote..."
              />
              <input
                type="text"
                value={newAuthor}
                onChange={(e) => setNewAuthor(e.target.value)}
                className="w-full rounded-md border border-gray-300 dark:border-gray-600 p-3 text-base bg-white dark:bg-gray-900"
                placeholder="Author (optional)"
              />
              <button
                onClick={handleAddQuote}
                disabled={isSubmitting || !newQuote.trim()}
                className="px-4 py-2 rounded-md bg-green-600 text-white text-sm disabled:opacity-50"
              >
                {isSubmitting ? "Adding..." : "Add Quote"}
              </button>
            </div>
          )}

          {feedback && (
            <div
              className={`text-sm text-center ${
                isErrorFeedback
                  ? "text-red-700 dark:text-red-300"
                  : "text-green-700 dark:text-green-300"
              }`}
            >
              {feedback}
            </div>
          )}
        </div>
      </main>
    </Cards>
  );
}
