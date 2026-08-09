import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { DollarSign, ShoppingBag, Clock, Package, Users, AlertTriangle, MessageSquareText, Inbox, Bike } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from "recharts";
import { adminApi } from "../api/axios";
import StatCard from "../components/admin/StatCard";
import Loader from "../components/Loader";
import { formatPrice, formatDateTime, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from "../utils/format";

const STATUS_COLORS = { en_attente: "#E8A33D", confirmee: "#2F4C86", expediee: "#7A4B8C", livree: "#3E6B5C", annulee: "#E0633B" };

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.get("/dashboard/stats").then((res) => setStats(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Chargement des statistiques..." />;
  if (!stats) return null;

  const chartData = stats.salesByDay.map((d) => ({
    day: new Date(d.day).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }),
    revenue: d.revenue,
  }));

  const pieData = stats.ordersByStatus.map((s) => ({ name: ORDER_STATUS_LABELS[s.status] || s.status, value: s.count, status: s.status }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard icon={DollarSign} label="Chiffre d'affaires" value={formatPrice(stats.totalRevenue)} tone="gold" />
        <StatCard icon={ShoppingBag} label="Commandes" value={stats.totalOrders} tone="blue" />
        <StatCard icon={Clock} label="En attente" value={stats.pendingOrders} tone="coral" />
        <StatCard icon={Package} label="Produits actifs" value={stats.totalProducts} tone="emerald" />
        <StatCard icon={Users} label="Clients" value={stats.totalCustomers} tone="blue" />
      </div>

      {(stats.pendingReviews > 0 || stats.newMessages > 0 || stats.unassignedShipped > 0) && (
        <div className="grid sm:grid-cols-3 gap-4">
          {stats.pendingReviews > 0 && (
            <Link to="/admin/avis" className="card p-4 flex items-center gap-3 hover:shadow-cardHover transition-shadow border-l-4 border-cayor-gold">
              <MessageSquareText size={18} className="text-cayor-gold shrink-0" />
              <p className="text-sm"><strong>{stats.pendingReviews}</strong> avis en attente de modération</p>
            </Link>
          )}
          {stats.newMessages > 0 && (
            <Link to="/admin/messages" className="card p-4 flex items-center gap-3 hover:shadow-cardHover transition-shadow border-l-4 border-cayor-blue">
              <Inbox size={18} className="text-cayor-blue dark:text-cayor-blueLight shrink-0" />
              <p className="text-sm"><strong>{stats.newMessages}</strong> nouveau(x) message(s) de contact</p>
            </Link>
          )}
          {stats.unassignedShipped > 0 && (
            <Link to="/admin/commandes" className="card p-4 flex items-center gap-3 hover:shadow-cardHover transition-shadow border-l-4 border-cayor-coral">
              <Bike size={18} className="text-cayor-coral shrink-0" />
              <p className="text-sm"><strong>{stats.unassignedShipped}</strong> commande(s) confirmée(s) sans livreur</p>
            </Link>
          )}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 card p-5">
          <h2 className="font-semibold mb-4">Ventes des 14 derniers jours</h2>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2F4C86" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#2F4C86" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#88888822" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={40} />
              <Tooltip formatter={(v) => formatPrice(v)} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Area type="monotone" dataKey="revenue" stroke="#2F4C86" strokeWidth={2} fill="url(#rev)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h2 className="font-semibold mb-4">Commandes par statut</h2>
          {pieData.length === 0 ? (
            <p className="text-sm text-cayor-charcoal/55 dark:text-cayor-sand/55 text-center py-10">Aucune donnée</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={3}>
                  {pieData.map((entry) => (
                    <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || "#999"} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
          <div className="grid grid-cols-2 gap-1.5 mt-2">
            {pieData.map((entry) => (
              <div key={entry.status} className="flex items-center gap-1.5 text-xs">
                <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: STATUS_COLORS[entry.status] }} />
                <span className="truncate">{entry.name} ({entry.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Commandes récentes</h2>
            <Link to="/admin/commandes" className="text-xs font-semibold text-cayor-blue dark:text-cayor-gold hover:underline">Voir tout</Link>
          </div>
          <div className="overflow-x-auto -mx-5">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50 border-b border-black/5 dark:border-white/10">
                  <th className="px-5 py-2 font-medium">N° Commande</th>
                  <th className="px-5 py-2 font-medium">Client</th>
                  <th className="px-5 py-2 font-medium">Statut</th>
                  <th className="px-5 py-2 font-medium text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((o) => (
                  <tr key={o.id} className="border-b border-black/5 dark:border-white/5 last:border-0">
                    <td className="px-5 py-2.5">
                      <Link to={`/admin/commandes/${o.id}`} className="font-medium hover:text-cayor-blue dark:hover:text-cayor-gold">{o.order_number}</Link>
                    </td>
                    <td className="px-5 py-2.5 text-cayor-charcoal/70 dark:text-cayor-sand/70">{o.customer_name}</td>
                    <td className="px-5 py-2.5"><span className={`badge ${ORDER_STATUS_COLORS[o.status]}`}>{ORDER_STATUS_LABELS[o.status]}</span></td>
                    <td className="px-5 py-2.5 text-right font-semibold">{formatPrice(o.total)}</td>
                  </tr>
                ))}
                {stats.recentOrders.length === 0 && (
                  <tr><td colSpan={4} className="text-center py-8 text-cayor-charcoal/50 dark:text-cayor-sand/50">Aucune commande</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={16} className="text-cayor-coral" />
            <h2 className="font-semibold">Stock faible</h2>
          </div>
          <div className="space-y-3">
            {stats.lowStock.length === 0 ? (
              <p className="text-sm text-cayor-charcoal/55 dark:text-cayor-sand/55">Tous les stocks sont sains 👍</p>
            ) : (
              stats.lowStock.map((p) => (
                <div key={p.id} className="flex items-center gap-3">
                  <img src={p.image} alt={p.name} className="h-10 w-10 rounded-md object-cover shrink-0" />
                  <p className="text-sm flex-1 truncate">{p.name}</p>
                  <span className="badge bg-cayor-coral/10 text-cayor-coral text-xs">{p.stock} restant</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {stats.topProducts.length > 0 && (
        <div className="card p-5">
          <h2 className="font-semibold mb-4">Meilleures ventes</h2>
          <div className="space-y-2.5">
            {stats.topProducts.map((p, i) => (
              <div key={p.name} className="flex items-center gap-3">
                <span className="w-6 text-sm font-bold text-cayor-charcoal/40 dark:text-cayor-sand/40">#{i + 1}</span>
                <p className="text-sm flex-1 truncate">{p.name}</p>
                <span className="text-xs text-cayor-charcoal/55 dark:text-cayor-sand/55">{p.total_sold} vendus</span>
                <span className="text-sm font-semibold w-24 text-right">{formatPrice(p.revenue)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
