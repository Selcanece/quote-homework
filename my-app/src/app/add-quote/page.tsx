"use client";

import AddQuoteForm from "@/components/quotes/AddQuoteForm";
import useQuoteCrudActions from "@/hooks/quotes/useQuoteCrudActions";
import { useRouter } from "next/navigation";

export default function AddQuotePage() {
  const router = useRouter();
  const {
    newQuote,
    setNewQuote,
    newAuthor,
    setNewAuthor,
    isAdding,
    handleAddQuote,
  } = useQuoteCrudActions({
    activeQuoteId: null,
    editQuote: "",
    editAuthor: "",
    closeEditMode: () => {},
  });

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <AddQuoteForm
        newQuote={newQuote}
        setNewQuote={setNewQuote}
        newAuthor={newAuthor}
        setNewAuthor={setNewAuthor}
        isSubmitting={isAdding}
        onAdd={handleAddQuote}
        onBack={() => router.push("/")}
      />
    </main>
  );
}
