// Chargement du catalogue et des questions (dossier /data).

async function lireJson(chemin) {
  const reponse = await fetch(chemin);
  if (!reponse.ok) throw new Error(`${chemin} : erreur ${reponse.status}`);
  return reponse.json();
}

export const chargerMatieres = () => lireJson('data/matieres.json');

/** Charge les questions d'un QCM et rattache à chacune le titre de son chapitre. */
export async function chargerQuestions(matiere, qcm) {
  const questions = await lireJson(`data/${matiere.id}/${qcm.id}.json`);
  return questions.map((question) => ({ ...question, chapitre: qcm.titre }));
}

export const chargerCorrection = (matiere) => lireJson(`data/corrections/${matiere.id}.json`);

/** QCM tirés du cours, sans les QCM facultatifs. */
export const qcmDuCours = (matiere) => matiere.qcm.filter((qcm) => !qcm.facultatif);

/** Charge toutes les questions de plusieurs matières, sans les QCM facultatifs. */
export async function chargerToutes(matieres) {
  const listes = await Promise.all(
    matieres.flatMap((matiere) => qcmDuCours(matiere).map((qcm) => chargerQuestions(matiere, qcm))),
  );
  return listes.flat();
}
