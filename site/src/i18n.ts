export type Langue = 'fr' | 'en';

export const ui = {
  fr: {
    nomCourt: 'ONT',
    nom: 'Observatoire National des Transports',
    pays: 'République du Congo',
    nav: [
      ['À propos', '/a-propos/'],
      ['Publications', '/publications/'],
      ['Données', '/donnees/'],
      ['Annuaire', '/annuaire/'],
      ['Actualités', '/actualites/'],
      ['Contact', '/contact/'],
    ],
    menu: 'Menu',
    recherche: 'Rechercher',
    espaceMembre: 'Espace membre',
    autreLangue: ['English', '/en/'],
    pied: "L'Observatoire National des Transports collecte, analyse et diffuse les données sur les transports et le commerce extérieur de la République du Congo.",
    liensUtiles: 'Liens utiles',
    contact: 'Contact',
  },
  en: {
    nomCourt: 'ONT',
    nom: 'National Transport Observatory',
    pays: 'Republic of the Congo',
    nav: [
      ['About', '/en/'],
      ['Publications', '/en/'],
      ['Data', '/en/'],
      ['Directory', '/en/'],
      ['News', '/en/'],
      ['Contact', '/en/'],
    ],
    menu: 'Menu',
    recherche: 'Search',
    espaceMembre: 'Members',
    autreLangue: ['Français', '/'],
    pied: 'The National Transport Observatory collects, analyses and publishes data on transport and foreign trade in the Republic of the Congo.',
    liensUtiles: 'Useful links',
    contact: 'Contact',
  },
} as const;

export const typesPublication: Record<string, string> = {
  'bulletins-statistiques': 'Bulletin statistique',
  'notes-de-conjoncture': 'Note de conjoncture',
  etudes: 'Étude',
  'autres-publications': 'Autre publication',
};

export const modes: Record<string, string> = {
  maritime: 'Maritime',
  routier: 'Routier',
  ferroviaire: 'Ferroviaire',
  aerien: 'Aérien',
  fluvial: 'Fluvial',
  multimodal: 'Multimodal',
};

// Date lisible. Une date « estimée » (reprise d'une mention « il y a 3 mois ») n'affiche que le mois.
export const dateFr = (d: string, estimee = false) =>
  new Date(d).toLocaleDateString('fr-FR', estimee ? { month: 'long', year: 'numeric' } : { day: 'numeric', month: 'long', year: 'numeric' });
