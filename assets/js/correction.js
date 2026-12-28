// Rubrique « Cours correction ».
//   correction.html              liste des cours
//   correction.html?matiere=…    erreurs relevées dans un cours, point par point

import { chargerCorrection, chargerMatieres } from './donnees.js';
import { creer, initialiserMenu } from './interface.js';

const COULEURS = ['rose', 'violet', 'vert'];
const zone = document.querySelector('#contenu');

function carteCours(matiere, index) {
  const couleur = matiere.correction ? COULEURS[index % COULEURS.length] : 'attente';
  return creer('article', { class: `carte carte--${couleur}` },
    creer('div', { class: 'carte__haut' },
      creer('span', { class: 'carte__numero' }, String(index + 1).padStart(2, '0')),
      creer('span', { class: `badge${matiere.correction ? '' : ' badge--attente'}` }, matiere.correction ? 'Corrigé' : 'Bientôt')),
    creer('h2', {}, matiere.titre),
    creer('p', {}, matiere.description),
    matiere.correction && creer('div', { class: 'carte__bas' },
      creer('a', { class: 'bouton bouton--plein', href: `correction.html?matiere=${matiere.id}`, 'aria-label': `Voir les corrections : ${matiere.titre}` }, 'Voir les corrections')));
}

function afficherListe(matieres) {
  zone.replaceChildren(
    creer('h1', {}, 'Cours correction'),
    creer('p', { class: 'chapo' }, 'Les erreurs relevées dans les notes de cours, corrigées point par point avec leurs sources.'),
    creer('div', { class: 'grille' }, matieres.map(carteCours)));
}

const libellePages = (pages) => `${/[,-]/.test(pages) ? 'Pages' : 'Page'} ${pages}`;

function liensSources(sources = []) {
  if (!sources.length) return null;
  return creer('p', { class: 'erreur__sources' }, sources.length > 1 ? 'Sources : ' : 'Source : ',
    sources.flatMap((source, i) => [i > 0 && ' · ',
      creer('a', { href: source.url, target: '_blank', rel: 'noopener' }, source.titre)]));
}

/** Extrait du PDF, avec l'erreur encadrée. Un clic l'ouvre en grand. */
function capture({ image, page, largeur, hauteur }) {
  return creer('figure', { class: 'capture' },
    creer('a', { href: image, target: '_blank', rel: 'noopener', 'aria-label': `Agrandir l'extrait de la page ${page}` },
      creer('img', { src: image, width: largeur, height: hauteur, loading: 'lazy', alt: `Extrait de la page ${page} des notes, erreur encadrée en rouge` })),
    creer('figcaption', {}, `Notes de cours, page ${page} (cliquer pour agrandir)`));
}

function carteErreur(erreur, index, liste) {
  const bandeau = creer('div', { class: 'erreurs__bandeau' },
    creer('span', { class: 'erreurs__numero' }, `Erreur ${index + 1}/${liste.length}`),
    creer('span', { class: 'erreur__page' }, libellePages(erreur.pages)),
    creer('span', { class: 'badge badge--corail' }, erreur.type));
  const texte = creer('article', { class: 'erreur' },
    creer('h3', {}, erreur.sujet),
    creer('p', { class: 'corrige__faux' }, creer('strong', {}, 'Dans les notes : '), erreur.notes),
    creer('p', { class: 'corrige__juste' }, creer('strong', {}, 'Correction : '), erreur.correction),
    creer('p', {}, erreur.explication),
    liensSources(erreur.sources));
  return creer('li', { class: 'erreurs__ligne' }, bandeau, texte,
    creer('div', { class: 'captures' },
      creer('p', { class: 'captures__titre' }, erreur.captures.length > 1 ? 'Extraits des notes' : 'Extrait des notes'),
      erreur.captures.map(capture)));
}

function cartePoint(point) {
  return creer('li', { class: 'carte erreur' },
    creer('span', { class: 'erreur__page' }, libellePages(point.pages)),
    creer('h3', {}, point.sujet),
    creer('p', {}, point.constat),
    liensSources(point.sources));
}

// Tris proposés : chaque erreur va dans un seul groupe, les groupes vides sont masqués.
const parPage = (a, b) => parseInt(a.pages, 10) - parseInt(b.pages, 10);
const parDate = (a, b) => (a.date ?? '').localeCompare(b.date ?? '');
const creerTris = ({ themes, epoques }) => ({
  type: {
    titre: "Type d'erreur",
    ordre: parPage,
    groupes: [
      ['Dates fausses', (e) => e.categorie === 'Date'],
      ['Noms mal écrits ou mélangés', (e) => e.categorie === 'Nom'],
      ['Mauvaise juridiction', (e) => e.categorie === 'Juridiction'],
      ['Faits et chiffres inexacts', (e) => e.categorie === 'Faits'],
      ['Règles de droit à corriger', (e) => e.categorie === 'Règle'],
    ],
  },
  theme: {
    titre: 'Thème du cours',
    ordre: parPage,
    groupes: themes.map((theme) => [theme, (e) => e.theme === theme]),
  },
  // Un cours d'histoire se classe par époque, les autres par date de décision.
  date: epoques ? {
    titre: 'Époque',
    ordre: parPage,
    groupes: epoques.map((epoque) => [epoque, (e) => e.epoque === epoque]),
  } : {
    titre: 'Date de la décision',
    ordre: parDate,
    groupes: [
      ['Avant 1960', (e) => e.date < '1960'],
      ['De 1960 à 1999', (e) => e.date >= '1960' && e.date < '2000'],
      ['De 2000 à 2014', (e) => e.date >= '2000' && e.date < '2015'],
      ['De 2015 à 2019', (e) => e.date >= '2015' && e.date < '2020'],
      ['Depuis 2020', (e) => e.date >= '2020'],
      ['Sans décision datée', (e) => !e.date],
    ],
  },
});

function volet(titre, cartes, attributs = {}) {
  return creer('details', { class: 'volet', ...attributs },
    creer('summary', {}, creer('span', { class: 'volet__titre' }, titre), creer('span', { class: 'badge' }, String(cartes.length))),
    creer('ol', { class: 'erreurs' }, cartes));
}

function sectionErreurs({ erreurs, ...classement }) {
  const tris = creerTris(classement);
  const volets = creer('div', { class: 'volets' });
  const bascule = creer('button', { class: 'bouton', type: 'button', onclick: () => {
    const ouvrir = !toutOuvert();
    for (const element of volets.children) element.open = ouvrir;
  } });
  const toutOuvert = () => [...volets.children].every((element) => element.open);
  const majBascule = () => { bascule.textContent = toutOuvert() ? 'Tout fermer' : 'Tout ouvrir'; };
  const boutons = Object.entries(tris).map(([cle, tri]) => creer('button', { class: 'tri', type: 'button', onclick: () => trier(cle), 'data-tri': cle }, tri.titre));

  function trier(cle) {
    const { ordre, groupes } = tris[cle];
    for (const bouton of boutons) bouton.setAttribute('aria-pressed', bouton.dataset.tri === cle);
    volets.replaceChildren(...groupes
      .map(([titre, filtre]) => [titre, erreurs.filter(filtre).sort(ordre)])
      .filter(([, liste]) => liste.length)
      .map(([titre, liste]) => volet(titre, liste.map(carteErreur), { ontoggle: majBascule })));
    majBascule();
  }

  trier('type');
  return creer('section', { class: 'section', id: 'erreurs' },
    creer('h2', {}, 'Erreurs corrigées'),
    creer('p', { class: 'chapo' }, 'Choisissez un classement, puis ouvrez un volet.'),
    creer('div', { class: 'tris', role: 'group', 'aria-label': 'Classer les erreurs par' }, boutons, bascule),
    volets);
}

function section(id, titre, texte, points) {
  return creer('section', { class: 'section', id },
    creer('h2', {}, titre),
    creer('p', { class: 'chapo' }, texte),
    creer('div', { class: 'volets' }, volet('Voir la liste', points.map(cartePoint))));
}

function afficherCorrection(matiere, correction) {
  const { erreurs, aVerifier, manques } = correction;
  document.title = `Correction : ${matiere.titre} – QCM Droit L2`;
  // Les raccourcis du haut ouvrent directement la liste visée.
  const raccourci = (id, texte, classe = 'bouton') => creer('a', { class: classe, href: `#${id}`, onclick: () => {
    if (id !== 'erreurs') document.querySelector(`#${id} .volet`).open = true;
  } }, texte);
  zone.replaceChildren(
    creer('a', { class: 'retour', href: 'correction.html' }, '← Tous les cours corrigés'),
    creer('h1', {}, `Correction : ${matiere.titre}`),
    creer('p', { class: 'chapo' }, "Chaque correction a été comparée à une source, en lien sous le point concerné. Tout le cours n'a pas été contrôlé : un point absent de cette page n'est pas forcément exact."),
    creer('div', { class: 'actions' },
      raccourci('erreurs', `${erreurs.length} erreurs corrigées`, 'bouton bouton--violet'),
      raccourci('a-verifier', `${aVerifier.length} points à vérifier`),
      raccourci('manques', `${manques.length} manques`)),
    sectionErreurs(correction),
    section('a-verifier', 'À vérifier avec le professeur', "Ces points n'ont pas pu être confirmés. Ce ne sont pas des corrections.", aVerifier),
    section('manques', 'Ce qui manque dans les notes', 'Ce ne sont pas des erreurs, mais des passages incomplets. Un complément est donné quand une source le permet.', manques));
}

initialiserMenu();
try {
  const matieres = await chargerMatieres();
  const id = new URLSearchParams(location.search).get('matiere');
  const matiere = matieres.find((m) => m.id === id && m.correction);
  if (matiere) afficherCorrection(matiere, await chargerCorrection(matiere));
  else afficherListe(matieres);
  // Le contenu arrive après le chargement : on rejoint l'ancre demandée.
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
} catch (erreur) {
  console.error(erreur);
  zone.replaceChildren(creer('p', { class: 'statut', role: 'status' }, 'Impossible de charger les corrections. Le site doit être ouvert via un serveur (http://localhost), pas en double-cliquant sur le fichier.'));
}
