// Meilleurs scores, conservés uniquement dans le navigateur de l'étudiant.

const CLE = 'qcm-droit-l2:scores';

export function lireScores() {
  try {
    return JSON.parse(localStorage.getItem(CLE)) ?? {};
  } catch {
    return {}; // stockage bloqué ou illisible : le site reste utilisable
  }
}

/** Enregistre un score en pourcentage s'il dépasse le précédent. */
export function enregistrerScore(id, pourcentage) {
  const scores = lireScores();
  if (pourcentage <= (scores[id] ?? -1)) return;
  try {
    localStorage.setItem(CLE, JSON.stringify({ ...scores, [id]: pourcentage }));
  } catch {
    // Navigation privée stricte : on ignore.
  }
}
