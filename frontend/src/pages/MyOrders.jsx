import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import api from "../api/axios";
import Loader from "../components/Loader";
import { formatPrice, formatDateTime, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from "../utils/format";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/orders/mine").then((res) => setOrders(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Chargement de vos commandes..." />;

  return (
    <div className="container-shop py-10 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold font-display mb-6">Mes commandes</h1>

      {orders.length === 0 ? (
        <div className="card p-10 text-center">
          <Package size={36} className="mx-auto text-cayor-charcoal/25 dark:text-cayor-sand/25 mb-3" />
          <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60 mb-4">Vous n'avez pas encore passé de commande.</p>
          <Link to="/boutique" className="btn-primary">Découvrir la boutique</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="card p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <p className="font-semibold text-sm">{order.order_number}</p>
                  <p className="text-xs text-cayor-charcoal/55 dark:text-cayor-sand/55">{formatDateTime(order.created_at)}</p>
                </div>
                <span className={`badge ${ORDER_STATUS_COLORS[order.status]}`}>{ORDER_STATUS_LABELS[order.status]}</span>
              </div>
              <div className="flex -space-x-2 mb-3">
                {order.items.slice(0, 5).map((it) => (
                  <img key={it.id} src={it.image} alt={it.product_name} className="h-11 w-11 rounded-lg object-cover border-2 border-white dark:border-cayor-surfaceDark" />
                ))}
                {order.items.length > 5 && (
                  <div className="h-11 w-11 rounded-lg bg-black/5 dark:bg-white/10 border-2 border-white dark:border-cayor-surfaceDark flex items-center justify-center text-xs font-semibold">
                    +{order.items.length - 5}
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between">
                <p className="text-sm text-cayor-charcoal/65 dark:text-cayor-sand/65">{order.items.length} article{order.items.length > 1 ? "s" : ""}</p>
                <p className="font-display font-bold">{formatPrice(order.total)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
