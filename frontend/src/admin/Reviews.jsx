import { useEffect, useState } from "react";
import { Star, Check, X, Trash2, MessageSquareText } from "lucide-react";
import { adminApi } from "../api/axios";
import Loader from "../components/Loader";
import { formatDate, REVIEW_STATUS_LABELS } from "../utils/format";

const TABS = [
  { value: "", label: "Tous" },
  { value: "en_attente", label: "En attente" },
  { value: "approuve", label: "Approuvés" },
  { value: "rejete", label: "Rejetés" },
];

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [status, setStatus] = useState("en_attente");
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    adminApi.get("/reviews/admin/all", { params: { status } }).then((res) => setReviews(res.data)).finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, [status]);

  async function updateStatus(id, newStatus) {
    await adminApi.put(`/reviews/${id}/status`, { status: newStatus });
    load();
  }

  async function remove(id) {
    if (!confirm("Supprimer définitivement cet avis ?")) return;
    await adminApi.delete(`/reviews/${id}`);
    load();
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-5">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatus(tab.value)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              status === tab.value ? "bg-cayor-blue text-white" : "bg-black/5 dark:bg-white/10 text-cayor-charcoal/70 dark:text-cayor-sand/70 hover:bg-black/10 dark:hover:bg-white/15"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader label="Chargement des avis..." />
      ) : reviews.length === 0 ? (
        <div className="card p-14 text-center">
          <MessageSquareText size={36} className="mx-auto text-cayor-charcoal/25 dark:text-cayor-sand/25 mb-3" />
          <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60">Aucun avis dans cette catégorie.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="card p-4 flex flex-col sm:flex-row gap-4">
              <img src={r.product_image} alt={r.product_name} className="h-16 w-16 rounded-lg object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <p className="font-semibold text-sm">{r.product_name}</p>
                  <span className="badge bg-black/5 dark:bg-white/10 text-xs">{REVIEW_STATUS_LABELS[r.status]}</span>
                </div>
                <div className="flex items-center gap-1 mb-1.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={13} className={s <= r.rating ? "fill-cayor-gold text-cayor-gold" : "text-cayor-charcoal/20 dark:text-cayor-sand/20"} />
                  ))}
                  <span className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50 ml-1">par {r.customer_name} · {formatDate(r.created_at)}</span>
                </div>
                {r.comment && <p className="text-sm text-cayor-charcoal/70 dark:text-cayor-sand/70">{r.comment}</p>}
              </div>
              <div className="flex sm:flex-col gap-2 shrink-0">
                {r.status !== "approuve" && (
                  <button onClick={() => updateStatus(r.id, "approuve")} className="p-2 rounded-md bg-emerald-100 dark:bg-emerald-400/15 text-emerald-700 dark:text-emerald-300" title="Approuver">
                    <Check size={15} />
                  </button>
                )}
                {r.status !== "rejete" && (
                  <button onClick={() => updateStatus(r.id, "rejete")} className="p-2 rounded-md bg-black/5 dark:bg-white/10 text-cayor-charcoal/60 dark:text-cayor-sand/60" title="Rejeter">
                    <X size={15} />
                  </button>
                )}
                <button onClick={() => remove(r.id)} className="p-2 rounded-md bg-cayor-coral/10 text-cayor-coral" title="Supprimer">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
