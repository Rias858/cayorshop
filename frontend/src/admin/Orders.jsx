import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Eye, ShoppingBag, Clock } from "lucide-react";
import { adminApi } from "../api/axios";
import Loader from "../components/Loader";
import { formatPrice, formatDateTime, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from "../utils/format";

const STATUS_TABS = [
  { value: "", label: "Toutes" },
  { value: "en_attente", label: "En attente" },
  { value: "confirmee", label: "Confirmées" },
  { value: "expediee", label: "Expédiées" },
  { value: "livree", label: "Livrées" },
  { value: "annulee", label: "Annulées" },
];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    setLoading(true);
    adminApi.get("/orders", { params: { status, search } }).then((res) => setOrders(res.data)).finally(() => setLoading(false));
  }, [status, search]);

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-5">
        {STATUS_TABS.map((tab) => (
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

      <div className="relative w-full sm:w-80 mb-5">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher par n° commande, nom ou téléphone..." className="input-field pl-9 text-sm" />
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-cayor-charcoal/40 dark:text-cayor-sand/40" />
      </div>

      {loading ? (
        <Loader label="Chargement des commandes..." />
      ) : orders.length === 0 ? (
        <div className="card p-14 text-center">
          <ShoppingBag size={36} className="mx-auto text-cayor-charcoal/25 dark:text-cayor-sand/25 mb-3" />
          <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60">Aucune commande trouvée.</p>
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50 border-b border-black/5 dark:border-white/10">
                <th className="px-4 py-3 font-medium">N° Commande</th>
                <th className="px-4 py-3 font-medium">Client</th>
                <th className="px-4 py-3 font-medium">Commune</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Statut</th>
                <th className="px-4 py-3 font-medium text-right">Total</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-black/5 dark:border-white/5 last:border-0 hover:bg-black/[0.02] dark:hover:bg-white/[0.03]">
                  <td className="px-4 py-3 font-medium">
                    {o.order_number}
                    {o.placed_after_hours === 1 && (
                      <span className="ml-1.5 inline-flex" title="Commande passée hors horaires d'ouverture">
                        <Clock size={12} className="inline text-cayor-coral" />
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <p className="truncate max-w-[140px]">{o.customer_name}</p>
                    <p className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50">{o.customer_phone}</p>
                  </td>
                  <td className="px-4 py-3 text-cayor-charcoal/70 dark:text-cayor-sand/70">{o.commune}</td>
                  <td className="px-4 py-3 text-cayor-charcoal/70 dark:text-cayor-sand/70 whitespace-nowrap">{formatDateTime(o.created_at)}</td>
                  <td className="px-4 py-3"><span className={`badge ${ORDER_STATUS_COLORS[o.status]}`}>{ORDER_STATUS_LABELS[o.status]}</span></td>
                  <td className="px-4 py-3 text-right font-semibold">{formatPrice(o.total)}</td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/admin/commandes/${o.id}`} className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10 inline-flex text-cayor-blue dark:text-cayor-gold">
                      <Eye size={15} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
