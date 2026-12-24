// Moteur de QCM.
//   quiz.html?matiere=…&qcm=…  entraînement : correction après chaque question
//   quiz.html?mode=examen      examen blanc sur tous les cours : correction à la fin
//   quiz.html?mode=examen&matiere=…  examen blanc sur un seul cours

import { chargerMatieres, chargerQuestions, chargerToutes } from './donnees.js';
import { barre, creer, initialiserMenu, melanger } from './interface.js';
import { enregistrerScore } from './progression.js';

const NB_QUESTIONS_EXAMEN = 20;
const ACCUEIL = 'index.html';
const zone = document.querySelector('#contenu');

function preparer(question) {
  const choix = [...question.bonnes, ...question.pieges];
  const vraiFaux = choix.length === 2 && choix.includes('Vrai');
  return { ...question, choix: vraiFaux ? ['Vrai', 'Faux'] : melanger(choix) };
}

/** Il faut toutes les bonnes réponses, et aucune mauvaise. */
const estJuste = (question, reponses) =>
  reponses.length === question.bonnes.length && reponses.every((r) => question.bonnes.includes(r));

function afficher(...elements) {
  zone.replaceChildren(...elements);
  window.scrollTo(0, 0);
  // Place le focus sur le titre pour le clavier et les lecteurs d'écran.
  zone.querySelector('h1, legend')?.focus({ preventScroll: true });
}

/** config : { id, titre, examen, source, suivant, retour } */
function lancer(config, selection, estReprise = false) {
  const questions = melanger(selection).map(preparer);
  const resultats = [];

  function afficherQuestion() {
    const index = resultats.length;
    const question = questions[index];
    const multiple = question.bonnes.length > 1;
    const derniere = index === questions.length - 1;
    const libelleSuite = derniere ? 'Voir le résultat' : 'Question suivante';
    let valide = false;

    const options = question.choix.map((texte) => creer('label', { class: 'choix' },
      creer('input', { type: multiple ? 'checkbox' : 'radio', name: 'reponse', value: texte }),
      creer('span', { class: 'choix__texte' }, texte)));
    const bouton = creer('button', { class: 'bouton bouton--violet', type: 'submit', disabled: true },
      config.examen ? libelleSuite : 'Valider');
    const retour = creer('div', { role: 'status' });

    const formulaire = creer('form', { class: 'carte carte--violet question' },
      creer('fieldset', {},
        creer('legend', { tabindex: -1 }, question.q),
        creer('p', { class: 'question__consigne' }, multiple ? 'Plusieurs bonnes réponses' : 'Une seule bonne réponse'),
        options),
      retour,
      creer('div', { class: 'actions' }, bouton));

    const suite = () => (derniere ? afficherResultat() : afficherQuestion());

    formulaire.addEventListener('change', () => {
      if (!valide) bouton.disabled = !formulaire.querySelector('input:checked');
    });
    formulaire.addEventListener('submit', (evenement) => {
      evenement.preventDefault();
      if (valide) return suite();
      const reponses = [...formulaire.querySelectorAll('input:checked')].map((input) => input.value);
      if (!reponses.length) return;
      valide = true;
      const juste = estJuste(question, reponses);
      resultats.push({ question, reponses, juste });
      if (config.examen) return suite();
      corriger(options, question, reponses);
      retour.append(creer('div', { class: `correction correction--${juste ? 'juste' : 'faux'}` },
        creer('strong', {}, juste ? 'Bonne réponse' : messageErreur(question, reponses)),
        creer('p', {}, question.explication)));
      bouton.textContent = libelleSuite;
      bouton.focus();
    });

    afficher(
      creer('div', { class: 'quiz__haut' },
        creer('p', { class: 'quiz__titre' }, config.titre),
        creer('p', { class: 'quiz__compteur' }, `${index + 1} / ${questions.length}`)),
      barre(Math.round((index / questions.length) * 100), 'Avancement'),
      formulaire);
  }

  function afficherResultat() {
    const justes = resultats.filter((r) => r.juste).length;
    const erreurs = resultats.filter((r) => !r.juste);
    const pourcentage = Math.round((justes / questions.length) * 100);
    const note = (Math.round((justes / questions.length) * 40) / 2).toLocaleString('fr-FR');
    // Refaire ses erreurs ne compte pas comme un score sur le QCM entier.
    if (config.id && !estReprise) enregistrerScore(config.id, pourcentage);

    afficher(
      creer('section', { class: 'dossier dossier--resultat' },
        creer('h1', { class: 'dossier__titre', tabindex: -1 }, `Résultat : ${config.titre}`),
        creer('p', { class: 'note' }, note, creer('span', {}, ' / 20')),
        creer('p', {}, `${justes} bonne${justes > 1 ? 's' : ''} réponse${justes > 1 ? 's' : ''} sur ${questions.length}. ${conseil(pourcentage)}`)),
      creer('div', { class: 'actions actions--resultat' },
        erreurs.length > 0 && creer('button', {
          class: 'bouton bouton--rose', type: 'button',
          onclick: () => lancer({ ...config, examen: false }, erreurs.map((e) => e.question), true),
        }, `Refaire mes erreurs (${erreurs.length})`),
        creer('button', { class: 'bouton', type: 'button', onclick: () => lancer(config, config.source()) },
          config.examen || !config.id ? 'Nouvel examen blanc' : 'Recommencer le QCM'),
        config.suivant && creer('a', { class: 'bouton', href: config.suivant }, 'Chapitre suivant'),
        creer('a', { class: 'bouton', href: config.retour }, config.retour === ACCUEIL ? 'Tous les cours' : 'Tous les QCM')),
      erreurs.length > 0 && creer('section', { class: 'corrige' },
        creer('h2', {}, 'À revoir'),
        erreurs.map(ligneCorrige)));
  }

  afficherQuestion();
}

function corriger(options, question, reponses) {
  for (const option of options) {
    const input = option.querySelector('input');
    input.disabled = true;
    const bonne = question.bonnes.includes(input.value);
    const cochee = reponses.includes(input.value);
    if (!bonne && !cochee) continue;
    option.classList.add(bonne ? 'choix--juste' : 'choix--faux');
    const mention = bonne ? (cochee ? 'Juste' : 'À cocher') : 'Faux';
    option.append(creer('span', { class: 'choix__mention' }, mention));
  }
}

function messageErreur(question, reponses) {
  const incomplet = reponses.every((r) => question.bonnes.includes(r));
  return incomplet ? 'Réponse incomplète' : 'Mauvaise réponse';
}

function conseil(pourcentage) {
  if (pourcentage === 100) return 'Sans-faute.';
  if (pourcentage >= 75) return 'Bon niveau : il reste quelques points à revoir.';
  if (pourcentage >= 50) return 'Les bases sont là : reprenez les questions ratées.';
  return 'Relisez le cours, puis refaites vos erreurs.';
}

function ligneCorrige({ question, reponses }) {
  return creer('article', { class: 'carte corrige__ligne' },
    creer('p', { class: 'corrige__chapitre' }, question.chapitre),
    creer('h3', {}, question.q),
    creer('p', { class: 'corrige__faux' }, creer('strong', {}, 'Votre réponse : '), reponses.join(' ; ')),
    creer('p', { class: 'corrige__juste' }, creer('strong', {}, 'Bonne réponse : '), question.bonnes.join(' ; ')),
    creer('p', {}, question.explication));
}

function afficherErreur(message) {
  afficher(
    creer('h1', { tabindex: -1 }, 'QCM indisponible'),
    creer('p', {}, message),
    creer('div', { class: 'actions' }, creer('a', { class: 'bouton', href: ACCUEIL }, 'Voir tous les cours')));
}

async function demarrer() {
  const parametres = new URLSearchParams(location.search);
  const matieres = await chargerMatieres();
  const matiere = matieres.find((m) => m.id === parametres.get('matiere'));
  const retour = matiere ? `matiere.html?matiere=${matiere.id}#qcm` : ACCUEIL;

  if (parametres.get('mode') === 'examen') {
    const toutes = await chargerToutes(matiere ? [matiere] : matieres);
    if (!toutes.length) return afficherErreur("Ce cours n'a pas encore de questions.");
    const titre = matiere ? `Examen blanc : ${matiere.titre}` : 'Examen blanc';
    const source = () => melanger(toutes).slice(0, NB_QUESTIONS_EXAMEN);
    document.title = `${titre} – QCM Droit L2`;
    return lancer({ titre, examen: true, source, retour }, source());
  }

  const index = matiere?.qcm.findIndex((q) => q.id === parametres.get('qcm')) ?? -1;
  if (index < 0) return afficherErreur("Ce QCM n'existe pas ou a été déplacé.");

  const qcm = matiere.qcm[index];
  const suivant = matiere.qcm[index + 1];
  const questions = await chargerQuestions(matiere, qcm);
  document.title = `${qcm.titre} – QCM Droit L2`;
  lancer({
    id: `${matiere.id}/${qcm.id}`,
    titre: qcm.titre,
    examen: false,
    source: () => questions,
    retour,
    suivant: suivant && `quiz.html?matiere=${matiere.id}&qcm=${suivant.id}`,
  }, questions);
}

initialiserMenu();
demarrer().catch((erreur) => {
  console.error(erreur);
  afficherErreur('Les questions n\'ont pas pu être chargées. Le site doit être ouvert via un serveur (http://localhost).');
});
