"use client";

import { FaThumbsDown, FaThumbsUp } from "react-icons/fa6";

type QuoteCardData = {
  id: string;
  quote: string;
  author: string;
  createdByUid: string | null;
};

type QuoteCardProps = {
  activeQuote: QuoteCardData;
  isEditMode: boolean;
  editQuote: string;
  editAuthor: string;
  setEditQuote: (value: string) => void;
  setEditAuthor: (value: string) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  isSubmitting: boolean;
  likesCount: number;
  dislikesCount: number;
  onThumbsUp: () => void;
  onThumbsDown: () => void;
  isOwner: boolean;
  onStartEdit: () => void;
  onDelete: () => void;
};

export default function QuoteCard({
  activeQuote,
  isEditMode,
  editQuote,
  editAuthor,
  setEditQuote,
  setEditAuthor,
  onSaveEdit,
  onCancelEdit,
  isSubmitting,
  likesCount,
  dislikesCount,
  onThumbsUp,
  onThumbsDown,
  isOwner,
  onStartEdit,
  onDelete,
}: QuoteCardProps) {
  return (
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
              onClick={onSaveEdit}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-md bg-blue-600 text-white text-sm disabled:opacity-50"
            >
              Save
            </button>
            <button
              onClick={onCancelEdit}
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
                  onClick={onThumbsUp}
                />
                <span className="ml-1 text-black dark:text-white"></span>
                {likesCount}
              </div>
              <div className="flex items-center justify-center border-2 border-gray-400 rounded-xl w-14 h-10 text-blue-400">
                <FaThumbsDown
                  className="text-blue-400 w-10 h-4"
                  onClick={onThumbsDown}
                />
                <span className="ml-1 text-black dark:text-white"></span>
                {dislikesCount}
              </div>
            </div>
          </div>
        </>
      )}

      {isOwner && !isEditMode && (
        <div className="mt-4 flex gap-2 justify-end">
          <button
            onClick={onStartEdit}
            className="px-4 py-2 rounded-md bg-yellow-500 text-black text-sm"
          >
            Update Quote
          </button>
          <button
            onClick={onDelete}
            disabled={isSubmitting}
            className="px-4 py-2 rounded-md bg-red-600 text-white text-sm disabled:opacity-50"
          >
            Delete Quote
          </button>
        </div>
      )}
    </div>
  );
}
