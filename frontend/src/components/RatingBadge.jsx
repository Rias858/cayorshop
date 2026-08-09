import { Star } from "lucide-react";

export default function RatingBadge({ average, count, size = 12, className = "" }) {
  if (!average || !count) return null;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium text-cayor-charcoal/70 dark:text-cayor-sand/70 ${className}`}>
      <Star size={size} className="fill-cayor-gold text-cayor-gold" />
      {average} <span className="text-cayor-charcoal/45 dark:text-cayor-sand/45">({count})</span>
    </span>
  );
}
