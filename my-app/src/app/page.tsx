"use client";
import Cards from "../components/cards";
import { useQuote } from "@/context/QuoteContext";
import AuthNavigation from "./Auth";
import { useAuth } from "@/context/AuthContext";
import { useEffect, useMemo, useState } from "react";
import useQuoteCrudActions from "@/hooks/quotes/useQuoteCrudActions";
import QuoteFiltersBar from "@/components/quotes/QuoteFiltersBar";
import QuoteEmptyState from "@/components/quotes/QuoteEmptyState";
import QuoteCard from "@/components/quotes/QuoteCard";
import QuotePager from "@/components/quotes/QuotePager";
import AddQuoteForm from "@/components/quotes/AddQuoteForm";
import FeedbackMessage from "@/components/quotes/FeedbackMessage";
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
  const { user } = useAuth();
  const [isEditMode, setIsEditMode] = useState(false);
  const [editQuote, setEditQuote] = useState("");
  const [editAuthor, setEditAuthor] = useState("");
  const [showOnlyMine, setShowOnlyMine] = useState(false);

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
  const {
    newQuote,
    setNewQuote,
    newAuthor,
    setNewAuthor,
    isAdding,
    isUpdating,
    isDeleting,
    feedback,
    isErrorFeedback,
    handleAddQuote,
    handleUpdateQuote,
    handleDeleteQuote,
  } = useQuoteCrudActions({
    activeQuoteId: activeQuote?.id ?? null,
    editQuote,
    editAuthor,
    closeEditMode: () => setIsEditMode(false),
    onAddSuccess: () => setShowOnlyMine(false),
  });

  useEffect(() => {
    if (visibleIndices.length === 0) return;
    if (!visibleIndices.includes(currentIndex)) {
      setCurrentIndex(visibleIndices[0]);
    }
  }, [visibleIndices, currentIndex, setCurrentIndex]);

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

  const hasVisibleQuote = !!activeQuote && visibleIndices.length > 0;

  return (
    <Cards>
      <div className="bg-white text-black dark:bg-gray-900 dark:text-white">
        <AuthNavigation />
      </div>
      <main className="min-h-screen w-full bg-purple-300 text-black dark:bg-gray-900 dark:text-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          {user && (
            <QuoteFiltersBar
              totalQuotes={quotes.length}
              showingCount={visibleIndices.length}
              showOnlyMine={showOnlyMine}
              onShowAll={() => setShowOnlyMine(false)}
              onShowMine={() => setShowOnlyMine(true)}
            />
          )}

          {!hasVisibleQuote ? (
            <QuoteEmptyState showOnlyMine={showOnlyMine} />
          ) : null}

          {hasVisibleQuote && activeQuote && (
            <QuoteCard
              activeQuote={{
                id: activeQuote.id,
                quote: activeQuote.quote,
                author: activeQuote.author,
                createdByUid: activeQuote.createdByUid ?? null,
              }}
              isEditMode={isEditMode}
              editQuote={editQuote}
              editAuthor={editAuthor}
              setEditQuote={setEditQuote}
              setEditAuthor={setEditAuthor}
              onSaveEdit={handleUpdateQuote}
              onCancelEdit={() => setIsEditMode(false)}
              isSubmitting={isUpdating || isDeleting}
              likesCount={likes[currentIndex] ?? 0}
              dislikesCount={dislikes[currentIndex] ?? 0}
              onThumbsUp={handleThumbsUp}
              onThumbsDown={handleThumbsDown}
              isOwner={isOwner}
              onStartEdit={() => {
                setEditQuote(activeQuote.quote);
                setEditAuthor(activeQuote.author);
                setIsEditMode(true);
              }}
              onDelete={handleDeleteQuote}
            />
          )}

          <QuotePager onPrev={handlePrevQuote} onNext={handleNextQuote} />

          {user && (
            <AddQuoteForm
              newQuote={newQuote}
              setNewQuote={setNewQuote}
              newAuthor={newAuthor}
              setNewAuthor={setNewAuthor}
              isSubmitting={isAdding}
              onAdd={handleAddQuote}
            />
          )}

          {feedback && (
            <FeedbackMessage
              feedback={feedback}
              isErrorFeedback={isErrorFeedback}
            />
          )}
        </div>
      </main>
    </Cards>
  );
}
