// Page d'accueil : liste des cours.

import { chargerMatieres, qcmDuCours } from './donnees.js';
import { barre, creer, initialiserMenu } from './interface.js';
import { lireScores } from './progression.js';

const COULEURS = ['rose', 'violet', 'vert'];

function carteCours(matiere, index, scores) {
  const qcms = qcmDuCours(matiere);
  const total = qcms.length;
  const disponible = total > 0;
  const faits = qcms.filter((qcm) => `${matiere.id}/${qcm.id}` in scores).length;
  const couleur = disponible ? COULEURS[index % COULEURS.length] : 'attente';
  return creer('article', { class: `carte carte--${couleur}` },
    creer('div', { class: 'carte__haut' },
      creer('span', { class: 'carte__numero' }, String(index + 1).padStart(2, '0')),
      creer('span', { class: `badge${disponible ? '' : ' badge--attente'}` }, disponible ? `${total} QCM` : 'Bientôt')),
    creer('h2', {}, matiere.titre),
    creer('p', {}, matiere.description),
    disponible && creer('div', { class: 'carte__bas' },
      creer('p', { class: 'carte__score' }, `${faits} QCM terminé${faits > 1 ? 's' : ''} sur ${total}`),
      barre(Math.round((faits / total) * 100), `Avancement, ${matiere.titre}`),
      creer('a', { class: 'bouton bouton--plein', href: `matiere.html?matiere=${matiere.id}`, 'aria-label': `Réviser : ${matiere.titre}` }, 'Réviser ce cours')));
}

initialiserMenu();
const zone = document.querySelector('#cours');
try {
  const matieres = await chargerMatieres();
  const scores = lireScores();
  zone.replaceChildren(...matieres.map((matiere, i) => carteCours(matiere, i, scores)));
} catch (erreur) {
  console.error(erreur);
  zone.querySelector('.statut').textContent = 'Impossible de charger les cours. Le site doit être ouvert via un serveur (http://localhost), pas en double-cliquant sur le fichier.';
}
