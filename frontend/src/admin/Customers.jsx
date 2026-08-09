import { useEffect, useState } from "react";
import { Users, Search } from "lucide-react";
import { adminApi } from "../api/axios";
import Loader from "../components/Loader";
import { formatPrice, formatDate } from "../utils/format";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    adminApi.get("/customers").then((res) => setCustomers(res.data)).finally(() => setLoading(false));
  }, []);

  const filtered = customers.filter(
    (c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase()) || (c.phone || "").includes(search)
  );

  if (loading) return <Loader label="Chargement des clients..." />;

  return (
    <div>
      <div className="relative w-full sm:w-80 mb-5">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher un client..." className="input-field pl-9 text-sm" />
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-cayor-charcoal/40 dark:text-cayor-sand/40" />
      </div>

      {filtered.length === 0 ? (
        <div className="card p-14 text-center">
          <Users size={36} className="mx-auto text-cayor-charcoal/25 dark:text-cayor-sand/25 mb-3" />
          <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60">Aucun client trouvé.</p>
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50 border-b border-black/5 dark:border-white/10">
                <th className="px-4 py-3 font-medium">Client</th>
                <th className="px-4 py-3 font-medium">Téléphone</th>
                <th className="px-4 py-3 font-medium">Commune</th>
                <th className="px-4 py-3 font-medium">Palier</th>
                <th className="px-4 py-3 font-medium">Inscrit le</th>
                <th className="px-4 py-3 font-medium text-center">Commandes</th>
                <th className="px-4 py-3 font-medium text-right">Total dépensé</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} className="border-b border-black/5 dark:border-white/5 last:border-0">
                  <td className="px-4 py-3">
                    <p className="font-medium">{c.name}</p>
                    <p className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50">{c.email}</p>
                  </td>
                  <td className="px-4 py-3 text-cayor-charcoal/70 dark:text-cayor-sand/70">{c.phone || "—"}</td>
                  <td className="px-4 py-3 text-cayor-charcoal/70 dark:text-cayor-sand/70">{c.commune || "—"}</td>
                  <td className="px-4 py-3">
                    <span className="badge bg-cayor-goldSoft dark:bg-cayor-gold/15 text-cayor-goldDark dark:text-cayor-gold text-xs">{c.tier}</span>
                  </td>
                  <td className="px-4 py-3 text-cayor-charcoal/70 dark:text-cayor-sand/70">{formatDate(c.created_at)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className="badge bg-cayor-blueSoft dark:bg-cayor-blue/15 text-cayor-blue dark:text-cayor-blueLight">{c.orders_count}</span>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">{formatPrice(c.total_spent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
