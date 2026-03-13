"use client";

import { useAuth } from "@/context/AuthContext";
import { useQuote } from "@/context/QuoteContext";
import { useState } from "react";

type Params = {
  activeQuoteId: string | null;
  editQuote: string;
  editAuthor: string;
  closeEditMode: () => void;
  onAddSuccess?: () => void;
};

const ACTION_TIMEOUT_MS = 12000;

const getActionErrorMessage = (error: unknown, fallback: string) => {
  if (typeof error === "object" && error !== null) {
    const code =
      "code" in error ? (error as { code?: string }).code : undefined;
    if (code === "permission-denied") {
      return "Permission denied by Firestore rules.";
    }
    if (code === "unavailable") {
      return "You appear to be offline. Check your connection and try again.";
    }

    const message =
      "message" in error ? (error as { message?: string }).message : undefined;
    if (message) {
      return message;
    }
  }

  return fallback;
};

const runWithTimeout = async <T,>(
  operation: Promise<T>,
  timeoutMessage: string,
) => {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(timeoutMessage));
    }, ACTION_TIMEOUT_MS);
  });

  try {
    return await Promise.race([operation, timeoutPromise]);
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
};

const useQuoteCrudActions = ({
  activeQuoteId,
  editQuote,
  editAuthor,
  closeEditMode,
  onAddSuccess,
}: Params) => {
  const { user } = useAuth();
  const { addQuote, updateQuote, deleteQuote } = useQuote();
  const [newQuote, setNewQuote] = useState("");
  const [newAuthor, setNewAuthor] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const isErrorFeedback =
    !!feedback &&
    !feedback.toLowerCase().includes("success") &&
    !feedback.toLowerCase().includes("added");

  const handleAddQuote = async () => {
    if (!user) {
      setFeedback("Please log in to add a quote.");
      return;
    }
    setIsAdding(true);
    setFeedback(null);
    try {
      await runWithTimeout(
        addQuote(newQuote, newAuthor),
        "Add quote timed out. Please try again.",
      );
      setNewQuote("");
      setNewAuthor("");
      onAddSuccess?.();
      setFeedback("Added successfully.");
    } catch (error: unknown) {
      setFeedback(getActionErrorMessage(error, "Quote could not be added."));
    } finally {
      setIsAdding(false);
    }
  };

  const handleUpdateQuote = async () => {
    if (!activeQuoteId) return;
    setIsUpdating(true);
    setFeedback(null);
    try {
      await runWithTimeout(
        updateQuote(activeQuoteId, editQuote, editAuthor),
        "Update quote timed out. Please try again.",
      );
      closeEditMode();
      setFeedback("Quote updated successfully.");
    } catch (error: unknown) {
      setFeedback(getActionErrorMessage(error, "Quote could not be updated."));
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteQuote = async () => {
    if (!activeQuoteId) return;
    const approved = window.confirm("Delete this quote permanently?");
    if (!approved) return;

    setIsDeleting(true);
    setFeedback(null);
    try {
      await runWithTimeout(
        deleteQuote(activeQuoteId),
        "Delete quote timed out. Please try again.",
      );
      closeEditMode();
      setFeedback("Quote deleted successfully.");
    } catch (error: unknown) {
      setFeedback(getActionErrorMessage(error, "Quote could not be deleted."));
    } finally {
      setIsDeleting(false);
    }
  };

  return {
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
  };
};

export default useQuoteCrudActions;
