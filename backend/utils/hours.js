// Calcule le statut d'ouverture de la boutique et, le cas échéant, le
// prochain horaire de traitement d'une commande passée en dehors des
// heures d'ouverture. La boutique n'a pas de jour de fermeture hebdomadaire
// à ce stade : seules des heures d'ouverture/fermeture quotidiennes sont
// paramétrées (ex : 08h30 - 20h00).
//
// Remarque : les horodatages SQLite (datetime('now')) sont exprimés en UTC,
// ce qui correspond directement à l'heure du Sénégal (UTC+0, pas d'heure
// d'été) — aucune conversion de fuseau n'est donc nécessaire ici.

function parseHM(hm, fallback) {
  if (!hm || !/^\d{1,2}:\d{2}$/.test(hm)) return fallback;
  const [h, m] = hm.split(":").map(Number);
  return { h, m };
}

function getStoreHours(settings) {
  const opening = parseHM(settings.store_opening_time, { h: 8, m: 30 });
  const closing = parseHM(settings.store_closing_time, { h: 20, m: 0 });
  return { opening, closing };
}

// Retourne { isOpen, opensAtLabel, closesAtLabel }
function getStoreStatus(settings, now = new Date()) {
  const { opening, closing } = getStoreHours(settings);
  const minutesNow = now.getUTCHours() * 60 + now.getUTCMinutes();
  const minutesOpen = opening.h * 60 + opening.m;
  const minutesClose = closing.h * 60 + closing.m;
  const isOpen = minutesNow >= minutesOpen && minutesNow < minutesClose;
  const label = (t) => `${String(t.h).padStart(2, "0")}h${String(t.m).padStart(2, "0")}`;
  return { isOpen, opensAtLabel: label(opening), closesAtLabel: label(closing) };
}

// Détermine si une commande créée à `date` (Date JS) tombe hors des heures
// d'ouverture, et calcule la date/heure de traitement attendue (prochaine
// ouverture de la boutique).
function computeProcessingInfo(settings, date = new Date()) {
  const { opening, closing } = getStoreHours(settings);
  const minutesNow = date.getUTCHours() * 60 + date.getUTCMinutes();
  const minutesOpen = opening.h * 60 + opening.m;
  const minutesClose = closing.h * 60 + closing.m;
  const isAfterHours = minutesNow < minutesOpen || minutesNow >= minutesClose;

  if (!isAfterHours) {
    return { placedAfterHours: false, expectedProcessingAt: null };
  }

  const next = new Date(date);
  next.setUTCHours(opening.h, opening.m, 0, 0);
  if (minutesNow >= minutesClose) {
    // Passée après la fermeture : traitement le lendemain à l'ouverture
    next.setUTCDate(next.getUTCDate() + 1);
  }
  // Si minutesNow < minutesOpen (ex: commande à minuit), le prochain
  // horaire d'ouverture est déjà "aujourd'hui" à l'heure d'ouverture.

  const iso = next.toISOString().slice(0, 19).replace("T", " ");
  return { placedAfterHours: true, expectedProcessingAt: iso };
}

module.exports = { getStoreHours, getStoreStatus, computeProcessingInfo };
