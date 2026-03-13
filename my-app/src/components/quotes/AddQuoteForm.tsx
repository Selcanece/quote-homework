"use client";

type AddQuoteFormProps = {
  newQuote: string;
  setNewQuote: (value: string) => void;
  newAuthor: string;
  setNewAuthor: (value: string) => void;
  isSubmitting: boolean;
  onAdd: () => void;
  onBack: () => void;
};

export default function AddQuoteForm({
  newQuote,
  setNewQuote,
  newAuthor,
  setNewAuthor,
  isSubmitting,
  onAdd,
  onBack,
}: AddQuoteFormProps) {
  return (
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
        onClick={onAdd}
        disabled={isSubmitting || !newQuote.trim()}
        className="px-4 py-2 rounded-md bg-green-600 text-white text-sm disabled:opacity-50"
      >
        {isSubmitting ? "Adding..." : "Add Quote"}
      </button>
      {onBack && (
        <button
          onClick={onBack}
          className="px-4 py-2 rounded-md bg-gray-300 text-black text-sm disabled:opacity-50"
        >
          Back
        </button>
      )}
    </div>
  );
}
