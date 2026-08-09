import { Outlet, useNavigate } from "react-router-dom";
import { Bike, LogOut, LocateFixed } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { delivererApi } from "../api/axios";
import ThemeToggle from "../components/ThemeToggle";

export default function DelivererLayout() {
  const { deliverer, logoutDeliverer } = useAuth();
  const navigate = useNavigate();
  const [sharing, setSharing] = useState(false);
  const [shared, setShared] = useState(false);

  function sharePosition() {
    if (!navigator.geolocation) return;
    setSharing(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          await delivererApi.put("/deliverers/me/location", {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
          setShared(true);
          setTimeout(() => setShared(false), 2000);
        } finally {
          setSharing(false);
        }
      },
      () => setSharing(false),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  return (
    <div className="min-h-screen bg-cayor-sand dark:bg-cayor-ink">
      <header className="sticky top-0 z-20 bg-cayor-night text-cayor-sand">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cayor-gold text-cayor-night">
              <Bike size={16} />
            </span>
            <div>
              <p className="font-display font-bold text-sm leading-none">CayorShop</p>
              <p className="text-[10px] text-cayor-sand/50 mt-0.5">{deliverer?.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <button
              onClick={() => { logoutDeliverer(); navigate("/livreur/login"); }}
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/10 text-cayor-coral"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
        <button
          onClick={sharePosition}
          disabled={sharing}
          className="w-full flex items-center justify-center gap-2 bg-white/10 py-2 text-xs font-semibold hover:bg-white/15 transition-colors"
        >
          <LocateFixed size={13} className={sharing ? "animate-pulse" : ""} />
          {shared ? "Position partagée ✓" : sharing ? "Localisation en cours..." : "Partager ma position actuelle"}
        </button>
      </header>
      <main className="p-4 max-w-lg mx-auto">
        <Outlet />
      </main>
    </div>
  );
}
