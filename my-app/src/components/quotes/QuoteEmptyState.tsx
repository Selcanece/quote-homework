"use client";

type QuoteEmptyStateProps = {
  showOnlyMine: boolean;
};

export default function QuoteEmptyState({ showOnlyMine }: QuoteEmptyStateProps) {
  return (
    <div className="text-sm text-red-700 dark:text-red-300">
      {showOnlyMine ? "You have not added any quotes yet." : "No quotes found."}
    </div>
  );
}
