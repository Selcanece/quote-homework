"use client";

type QuotePagerProps = {
  onPrev: () => void;
  onNext: () => void;
};

export default function QuotePager({ onPrev, onNext }: QuotePagerProps) {
  return (
    <div className="flex flex-row items-center justify-center gap-2">
      <button
        className="border border-black/40 dark:border-gray-500 bg-blue-400 hover:bg-blue-500 text-black dark:text-white p-4 py-2 rounded-md"
        onClick={onPrev}
      >
        PREV QUOTE
      </button>
      <button
        className="border border-black/40 dark:border-gray-500 bg-blue-400 hover:bg-blue-500 text-black dark:text-white p-4 py-2 rounded-md"
        onClick={onNext}
      >
        NEXT QUOTE
      </button>
    </div>
  );
}
