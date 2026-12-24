// Outils d'affichage partagés par toutes les pages.

/**
 * Crée un élément HTML. Les textes passent par des nœuds texte, jamais par innerHTML.
 * Exemple : creer('a', { class: 'bouton', href: '#' }, 'Suivant')
 */
export function creer(balise, attributs = {}, ...enfants) {
  const element = document.createElement(balise);
  for (const [nom, valeur] of Object.entries(attributs)) {
    if (nom.startsWith('on')) element.addEventListener(nom.slice(2), valeur);
    else if (valeur === true) element.setAttribute(nom, '');
    else if (valeur !== false && valeur != null) element.setAttribute(nom, valeur);
  }
  element.append(...enfants.flat().filter((enfant) => enfant != null && enfant !== false));
  return element;
}

export function barre(pourcentage, libelle) {
  const element = creer('div', {
    class: 'barre',
    role: 'progressbar',
    'aria-label': libelle,
    'aria-valuemin': 0,
    'aria-valuemax': 100,
    'aria-valuenow': pourcentage,
  }, creer('span'));
  element.firstChild.style.width = `${pourcentage}%`;
  return element;
}

export function melanger(liste) {
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

export function initialiserMenu() {
  const bouton = document.querySelector('.menu-bouton');
  const menu = document.querySelector('.menu');
  const basculer = (ouvert) => {
    bouton.setAttribute('aria-expanded', ouvert);
    menu.classList.toggle('menu--ouvert', ouvert);
  };
  bouton.addEventListener('click', () => basculer(bouton.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (evenement) => {
    if (evenement.target.closest('a')) basculer(false);
  });
  document.addEventListener('keydown', (evenement) => {
    if (evenement.key === 'Escape') basculer(false);
  });
}
