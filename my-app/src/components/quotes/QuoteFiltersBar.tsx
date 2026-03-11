"use client";

type QuoteFiltersBarProps = {
  totalQuotes: number;
  showingCount: number;
  showOnlyMine: boolean;
  onShowAll: () => void;
  onShowMine: () => void;
};

export default function QuoteFiltersBar({
  totalQuotes,
  showingCount,
  showOnlyMine,
  onShowAll,
  onShowMine,
}: QuoteFiltersBarProps) {
  return (
    <div className="w-full max-w-3xl flex items-center justify-between gap-2">
      <div className="text-sm text-gray-700 dark:text-gray-300">
        Total quotes: {totalQuotes} | Showing: {showingCount}
      </div>
      <div className="flex gap-2">
        <button
          onClick={onShowAll}
          className={`px-3 py-2 rounded-md text-sm ${
            !showOnlyMine ? "bg-blue-600 text-white" : "bg-gray-200 dark:bg-gray-700"
          }`}
        >
          All Quotes
        </button>
        <button
          onClick={onShowMine}
          className={`px-3 py-2 rounded-md text-sm ${
            showOnlyMine ? "bg-blue-600 text-white" : "bg-gray-200 dark:bg-gray-700"
          }`}
        >
          My Quotes
        </button>
      </div>
    </div>
  );
}
