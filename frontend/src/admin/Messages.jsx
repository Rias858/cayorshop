import { useEffect, useState } from "react";
import { Mail, Phone, Trash2, Inbox } from "lucide-react";
import { adminApi } from "../api/axios";
import Loader from "../components/Loader";
import { formatDateTime, CONTACT_STATUS_LABELS } from "../utils/format";

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState(null);

  function load() {
    setLoading(true);
    adminApi.get("/contact").then((res) => setMessages(res.data)).finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function open(msg) {
    setOpenId(msg.id === openId ? null : msg.id);
    if (msg.status === "nouveau") {
      await adminApi.put(`/contact/${msg.id}/status`, { status: "lu" });
      load();
    }
  }

  async function setTreated(id) {
    await adminApi.put(`/contact/${id}/status`, { status: "traite" });
    load();
  }

  async function remove(id) {
    if (!confirm("Supprimer ce message ?")) return;
    await adminApi.delete(`/contact/${id}`);
    load();
  }

  if (loading) return <Loader label="Chargement des messages..." />;

  return (
    <div>
      {messages.length === 0 ? (
        <div className="card p-14 text-center">
          <Inbox size={36} className="mx-auto text-cayor-charcoal/25 dark:text-cayor-sand/25 mb-3" />
          <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60">Aucun message reçu pour le moment.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => (
            <div key={m.id} className="card p-4">
              <button onClick={() => open(m)} className="w-full text-left flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {m.status === "nouveau" && <span className="h-2 w-2 rounded-full bg-cayor-coral shrink-0" />}
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{m.name}</p>
                    <p className="text-xs text-cayor-charcoal/55 dark:text-cayor-sand/55 truncate">{m.message}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="badge bg-black/5 dark:bg-white/10 text-xs">{CONTACT_STATUS_LABELS[m.status]}</span>
                  <span className="text-xs text-cayor-charcoal/45 dark:text-cayor-sand/45 hidden sm:inline">{formatDateTime(m.created_at)}</span>
                </div>
              </button>

              {openId === m.id && (
                <div className="mt-4 pt-4 border-t border-black/10 dark:border-cayor-borderDark">
                  <p className="text-sm text-cayor-charcoal/80 dark:text-cayor-sand/80 whitespace-pre-wrap mb-3">{m.message}</p>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-cayor-charcoal/60 dark:text-cayor-sand/60 mb-3">
                    <a href={`mailto:${m.email}`} className="flex items-center gap-1.5 hover:text-cayor-blue dark:hover:text-cayor-gold"><Mail size={13} /> {m.email}</a>
                    {m.phone && <a href={`tel:${m.phone}`} className="flex items-center gap-1.5 hover:text-cayor-blue dark:hover:text-cayor-gold"><Phone size={13} /> {m.phone}</a>}
                  </div>
                  <div className="flex gap-2">
                    {m.status !== "traite" && (
                      <button onClick={() => setTreated(m.id)} className="btn-outline !py-1.5 !px-3 text-xs">Marquer comme traité</button>
                    )}
                    <button onClick={() => remove(m.id)} className="btn-outline !py-1.5 !px-3 text-xs !text-cayor-coral">
                      <Trash2 size={13} /> Supprimer
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
