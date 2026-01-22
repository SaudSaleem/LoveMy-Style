import { Star } from "lucide-react";

export type ReviewCardData = {
  id: string;
  rating?: number | null;
  content?: string | null;
  authorName?: string;
  createdAt?: string;
  subjectName?: string;
};

type ReviewCardProps = {
  review: ReviewCardData;
  variant?: "user" | "listing";
};

const formatDate = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

export function ReviewCard({ review, variant = "user" }: ReviewCardProps) {
  const ratingValue = review.rating ?? 0;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-gray-900">
            {review.authorName || "User"}
          </p>
          {variant === "listing" && review.subjectName && (
            <p className="text-xs text-gray-500">{review.subjectName}</p>
          )}
        </div>
        <p className="text-xs text-gray-500">{formatDate(review.createdAt)}</p>
      </div>
      <div className="mt-2 flex items-center gap-2 text-sm text-gray-600">
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={`${review.id}-${star}`}
              className={`h-4 w-4 ${
                ratingValue >= star
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-gray-300"
              }`}
            />
          ))}
        </div>
        <span className="text-xs text-gray-500">{ratingValue} / 5</span>
      </div>
      <p className="mt-3 text-sm text-gray-600">
        {review.content || "No review content provided."}
      </p>
    </div>
  );
}
