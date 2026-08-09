export function formatPrice(value) {
  const n = Number(value) || 0;
  return `${n.toLocaleString("fr-FR")} FCFA`;
}

export function formatDate(value) {
  if (!value) return "";
  const d = new Date(value.replace(" ", "T") + (value.includes("Z") ? "" : "Z"));
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatDateTime(value) {
  if (!value) return "";
  const d = new Date(value.replace(" ", "T") + (value.includes("Z") ? "" : "Z"));
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const ORDER_STATUS_LABELS = {
  en_attente: "En attente",
  confirmee: "Confirmée",
  expediee: "Expédiée",
  livree: "Livrée",
  annulee: "Annulée",
};

export const ORDER_STATUS_COLORS = {
  en_attente: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300",
  confirmee: "bg-blue-100 text-blue-800 dark:bg-blue-400/15 dark:text-blue-300",
  expediee: "bg-purple-100 text-purple-800 dark:bg-purple-400/15 dark:text-purple-300",
  livree: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300",
  annulee: "bg-red-100 text-red-800 dark:bg-red-400/15 dark:text-red-300",
};

export const PAYMENT_METHOD_LABELS = {
  wave: "Wave",
  orange_money: "Orange Money",
};

export const PAYMENT_STATUS_LABELS = {
  en_attente_paiement: "En attente de paiement",
  en_attente: "En attente",
  paye: "Payé",
  echoue: "Échoué",
};

export const REVIEW_STATUS_LABELS = {
  en_attente: "En attente",
  approuve: "Approuvé",
  rejete: "Rejeté",
};

export const CONTACT_STATUS_LABELS = {
  nouveau: "Nouveau",
  lu: "Lu",
  traite: "Traité",
};

// Coordonnées par défaut : centre de Thiès, Sénégal
export const THIES_CENTER = { lat: 14.7910, lng: -16.9359 };

export function googleMapsLink(lat, lng) {
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

export function wazeLink(lat, lng) {
  return `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`;
}

export function whatsappLink(phone, message = "") {
  const clean = (phone || "").replace(/\D/g, "");
  const withCountry = clean.startsWith("221") ? clean : `221${clean.replace(/^0/, "")}`;
  return `https://wa.me/${withCountry}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}
