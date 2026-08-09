import { useEffect, useState } from "react";
import { Star, Loader2, MessageSquareText } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../utils/format";

function Stars({ value, size = 15, onChange }) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <div className="flex items-center gap-0.5">
      {stars.map((s) => (
        <button
          key={s}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(s)}
          className={onChange ? "cursor-pointer" : "cursor-default"}
        >
          <Star size={size} className={s <= value ? "fill-cayor-gold text-cayor-gold" : "text-cayor-charcoal/25 dark:text-cayor-sand/25"} />
        </button>
      ))}
    </div>
  );
}

export default function ProductReviews({ productId }) {
  const { customer } = useAuth();
  const [data, setData] = useState({ reviews: [], average: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  function load() {
    setLoading(true);
    api.get(`/reviews/product/${productId}`).then((res) => setData(res.data)).finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, [productId]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!rating) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const { data: res } = await api.post("/reviews", { product_id: productId, rating, comment });
      setFeedback({ type: "success", message: res.message });
      setRating(0);
      setComment("");
    } catch (err) {
      setFeedback({ type: "error", message: err.response?.data?.message || "Impossible d'envoyer votre avis." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mt-16">
      <div className="flex items-center gap-3 mb-6">
        <h2 className="text-xl font-bold">Avis clients</h2>
        {data.total > 0 && (
          <span className="flex items-center gap-1.5 text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60">
            <Stars value={Math.round(data.average)} size={15} />
            {data.average} / 5 · {data.total} avis
          </span>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-4">
          {loading ? (
            <p className="text-sm text-cayor-charcoal/55 dark:text-cayor-sand/55">Chargement des avis...</p>
          ) : data.reviews.length === 0 ? (
            <div className="card p-6 text-center">
              <MessageSquareText size={28} className="mx-auto text-cayor-charcoal/25 dark:text-cayor-sand/25 mb-2" />
              <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60">Aucun avis pour ce produit pour le moment. Soyez le premier à en laisser un !</p>
            </div>
          ) : (
            data.reviews.map((r) => (
              <div key={r.id} className="card p-4">
                <div className="flex items-center justify-between mb-1.5">
                  <p className="font-semibold text-sm">{r.customer_name}</p>
                  <Stars value={r.rating} size={13} />
                </div>
                {r.comment && <p className="text-sm text-cayor-charcoal/70 dark:text-cayor-sand/70">{r.comment}</p>}
                <p className="text-[11px] text-cayor-charcoal/40 dark:text-cayor-sand/40 mt-2">{formatDate(r.created_at)}</p>
              </div>
            ))
          )}
        </div>

        <div className="card p-5 h-fit">
          <h3 className="font-semibold text-sm mb-3">Laisser un avis</h3>
          {!customer ? (
            <p className="text-xs text-cayor-charcoal/60 dark:text-cayor-sand/60">
              Connectez-vous à votre compte pour partager votre expérience sur ce produit.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="label-field">Votre note</label>
                <Stars value={rating} size={22} onChange={setRating} />
              </div>
              <div>
                <label className="label-field">Votre commentaire (optionnel)</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  className="input-field resize-none text-sm"
                  placeholder="Qu'avez-vous pensé de ce produit ?"
                />
              </div>
              {feedback && (
                <p className={`text-xs rounded-md p-2 ${feedback.type === "success" ? "bg-emerald-100 dark:bg-emerald-400/15 text-emerald-700 dark:text-emerald-300" : "bg-cayor-coral/10 text-cayor-coral"}`}>
                  {feedback.message}
                </p>
              )}
              <button type="submit" disabled={!rating || submitting} className="btn-primary w-full text-sm">
                {submitting ? <Loader2 size={14} className="animate-spin" /> : null} Envoyer mon avis
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
