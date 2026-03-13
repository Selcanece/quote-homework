"use client";

type FeedbackMessageProps = {
  feedback: string;
  isErrorFeedback: boolean;
};

export default function FeedbackMessage({
  feedback,
  isErrorFeedback,
}: FeedbackMessageProps) {
  return (
    <div
      className={`text-sm text-center ${
        isErrorFeedback ? "text-red-700 dark:text-red-300" : "text-green-700 dark:text-green-300"
      }`}
    >
      {feedback}
    </div>
  );
}
