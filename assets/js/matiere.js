// Page d'un cours (matiere.html?matiere=…) : ses QCM et une question d'exemple.

import { chargerMatieres, chargerQuestions, qcmDuCours } from './donnees.js';
import { barre, creer, initialiserMenu, melanger } from './interface.js';
import { lireScores } from './progression.js';

const COULEURS = ['rose', 'violet', 'vert'];

function carteQcm(matiere, qcm, index, scores) {
  const score = scores[`${matiere.id}/${qcm.id}`];
  const fait = score !== undefined;
  const lien = `quiz.html?matiere=${matiere.id}&qcm=${qcm.id}`;
  return creer('article', { class: `carte carte--${COULEURS[index % COULEURS.length]}` },
    creer('div', { class: 'carte__haut' },
      creer('span', { class: 'carte__numero' }, String(index + 1).padStart(2, '0')),
      creer('span', { class: `badge${qcm.facultatif ? ' badge--attente' : ''}` }, qcm.periode)),
    creer('h3', {}, qcm.titre),
    creer('p', {}, qcm.description),
    creer('div', { class: 'carte__bas' },
      creer('p', { class: 'carte__score' }, fait ? `Meilleur score : ${score} %` : 'Pas encore commencé'),
      barre(score ?? 0, `Meilleur score, ${qcm.titre}`),
      creer('a', { class: 'bouton bouton--plein', href: lien, 'aria-label': `${fait ? 'Refaire' : 'Commencer'} : ${qcm.titre}` },
        fait ? 'Refaire' : 'Commencer')));
}

function sectionMatiere(matiere, scores) {
  return creer('section', { class: 'conteneur section' },
    creer('h2', {}, matiere.titre),
    creer('p', { class: 'chapo' }, matiere.description),
    creer('div', { class: 'grille' }, matiere.qcm.map((qcm, i) => carteQcm(matiere, qcm, i, scores))));
}

/** Fiche « Question / réponse » piochée au hasard, à retourner. */
async function afficherExemple(matiere) {
  const [qcm] = melanger(qcmDuCours(matiere));
  const questions = await chargerQuestions(matiere, qcm);
  // Une seule bonne réponse, et une question compréhensible sans voir les choix.
  const [question] = melanger(questions.filter((q) => q.bonnes.length === 1
    && /^(Qu'est-ce|Que |Quel |Quelle |Pourquoi)/.test(q.q) && !/affirmation|ces /.test(q.q)));
  if (!question) return;
  const fiche = document.querySelector('#question-du-jour');
  fiche.append(
    creer('p', { class: 'dossier__titre' }, qcm.titre),
    creer('p', { class: 'dossier__question' }, question.q),
    creer('details', {},
      creer('summary', {}, 'Voir la réponse'),
      creer('p', {}, creer('strong', {}, question.bonnes[0])),
      creer('p', {}, question.explication)));
  fiche.hidden = false;
}

initialiserMenu();
const zone = document.querySelector('#qcm');
const statut = zone.querySelector('.statut');
try {
  const id = new URLSearchParams(location.search).get('matiere');
  const matiere = (await chargerMatieres()).find((m) => m.id === id);
  if (!matiere?.qcm.length) {
    location.replace('index.html'); // cours inconnu ou pas encore disponible
  } else {
    document.title = `${matiere.titre} – QCM Droit L2`;
    for (const lien of document.querySelectorAll('[data-examen]')) lien.href = `quiz.html?mode=examen&matiere=${matiere.id}`;
    zone.replaceChildren(sectionMatiere(matiere, lireScores()));
    // La liste arrive après le chargement : on rejoint l'ancre demandée.
    if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
    await afficherExemple(matiere);
  }
} catch (erreur) {
  console.error(erreur);
  statut.textContent = 'Impossible de charger les QCM. Le site doit être ouvert via un serveur (http://localhost), pas en double-cliquant sur le fichier.';
}
