/**
 * CONFIGURATION CENTRALE ASR — FACILEMENT MODIFIABLE
 * ==================================================
 * Modifiez ce fichier pour renseigner vos véritables coordonnées,
 * votre numéro WhatsApp, ainsi que le nom, les capacités et le prix de chaque véhicule.
 */

export interface VehicleListing {
  id: string;
  /** Nom du véhicule affiché après clic sur le modèle 3D */
  name: string;
  /** Catégorie du modèle 3D */
  categoryLabel: string;
  /** Chemin public exact vers le fichier GLB */
  modelUrl: string;
  /** Prix du véhicule (modifiable selon votre stock réel) */
  price: string;
  /** Capacités et caractéristiques (modifiables selon votre stock réel) */
  capacities: {
    seats: string;
    engine: string;
    transmission: string;
    fuelType: string;
    driveType: string;
  };
  /** Description neutre affichée uniquement après clic sur la voiture */
  summary: string;
}

/**
 * 1. MÉDIA VIDÉO CINÉMATIQUE (SECTION 01)
 * Fichier MP4 original intégré sans perte de qualité.
 */
export const ASR_VIDEO_CONFIG = {
  src: '/assets/aistudio/asr_hero_scrub.mp4',
  fallbackSrc: '/assets/aistudio/Jeep_Wrangler_driving_forward_e4a2c138__1__94f9dc5d.mp4',
  fallbackPoster: '/src/assets/images/asr_hero_fallback_1796299394655.jpg',
  fallbackAlt: 'Jeep Wrangler Rubicon ASR avançant devant la concession ASR',
};

/**
 * 2. COORDONNÉES & WHATSAPP (À RENSEIGNER)
 * Pour activer WhatsApp, renseignez votre numéro au format international sans "+",
 * par exemple : "22370000000".
 * Laissez vide ("") tant que le numéro réel n'est pas configuré.
 */
export const ASR_CONTACT_CONFIG = {
  brandName: 'ASR',
  signature: 'AUTO SERVICE LA RÉFÉRENCE',
  /** Exemple : "22370000000" (laisser vide tant que non défini) */
  whatsappNumber: '',
  /** Texte affiché tant que les coordonnées réelles ne sont pas renseignées */
  phoneDisplay: '[Numéro de téléphone ASR à renseigner]',
  emailDisplay: '[Adresse e-mail ASR à renseigner]',
  addressDisplay: 'Bamako, Mali — [Adresse exacte à renseigner]',
  hoursDisplay: '[Horaires d’accueil à renseigner]',
  socialLinks: [
    {
      id: 'instagram',
      label: 'Instagram',
      url: '',
      placeholder: '[Compte Instagram à renseigner]',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      url: '',
      placeholder: '[Page LinkedIn à renseigner]',
    },
    {
      id: 'facebook',
      label: 'Facebook',
      url: '',
      placeholder: '[Page Facebook à renseigner]',
    },
  ],
};

/**
 * 2.5 LOCALISATION DU SHOWROOM (SECTION 05 — GOOGLE MAPS)
 * Coordonnées centrées sur Bamako, Mali (modifiables selon l'implantation exacte).
 */
export const ASR_LOCATION_CONFIG = {
  title: 'Showroom ASR — Bamako, Mali',
  addressPlaceholder: 'Bamako, Mali — [Adresse exacte du showroom à renseigner]',
  center: { lat: 12.6392, lng: -8.0029 },
  zoom: 13,
  mapId: 'DEMO_MAP_ID',
};

/**
 * 3. SHOWROOM 3D INTERACTIF — SIX MODÈLES GLB OFFICIELS
 * Renseignez ici le nom exact, les capacités réelles et le prix de chaque véhicule.
 * Aucun prix ou chiffre technique n'est inventé.
 */
export const ASR_DEMO_VEHICLES: VehicleListing[] = [
  {
    id: 'box-off-roader',
    name: 'Box Off-Roader — Sélection ASR',
    categoryLabel: 'BOX OFF-ROADER',
    modelUrl: '/models/boxy-off-roader.glb',
    price: 'Sur demande — [Prix à renseigner]',
    capacities: {
      seats: '[Nombre de places à renseigner]',
      engine: '[Motorisation à renseigner]',
      transmission: '[Transmission à renseigner]',
      fuelType: '[Carburant à renseigner]',
      driveType: '[Motricité 4x4 à renseigner]',
    },
    summary:
      'Véhicule tout-terrain sélectionné par ASR à Bamako. Contactez notre équipe pour recevoir la fiche complète, les capacités exactes et le tarif.',
  },
  {
    id: 'executive-sedan',
    name: 'Executive Sedan — Sélection ASR',
    categoryLabel: 'EXECUTIVE SEDAN',
    modelUrl: '/models/executive-sedan.glb',
    price: 'Sur demande — [Prix à renseigner]',
    capacities: {
      seats: '[Nombre de places à renseigner]',
      engine: '[Motorisation à renseigner]',
      transmission: '[Transmission à renseigner]',
      fuelType: '[Carburant à renseigner]',
      driveType: '[Motricité à renseigner]',
    },
    summary:
      'Berline executive sélectionnée par ASR à Bamako. Contactez notre équipe pour recevoir la fiche complète, les capacités exactes et le tarif.',
  },
  {
    id: 'luxury-limousine',
    name: 'Luxury Limousine — Sélection ASR',
    categoryLabel: 'LUXURY LIMOUSINE',
    modelUrl: '/models/luxury-limousine.glb',
    price: 'Sur demande — [Prix à renseigner]',
    capacities: {
      seats: '[Nombre de places à renseigner]',
      engine: '[Motorisation à renseigner]',
      transmission: '[Transmission à renseigner]',
      fuelType: '[Carburant à renseigner]',
      driveType: '[Motricité à renseigner]',
    },
    summary:
      'Limousine de prestige sélectionnée par ASR à Bamako. Contactez notre équipe pour recevoir la fiche complète, les capacités exactes et le tarif.',
  },
  {
    id: 'luxury-suv',
    name: 'Luxury SUV — Sélection ASR',
    categoryLabel: 'LUXURY SUV',
    modelUrl: '/models/luxury-suv.glb',
    price: 'Sur demande — [Prix à renseigner]',
    capacities: {
      seats: '[Nombre de places à renseigner]',
      engine: '[Motorisation à renseigner]',
      transmission: '[Transmission à renseigner]',
      fuelType: '[Carburant à renseigner]',
      driveType: '[Motricité 4x4 à renseigner]',
    },
    summary:
      'SUV de luxe sélectionné par ASR à Bamako. Contactez notre équipe pour recevoir la fiche complète, les capacités exactes et le tarif.',
  },
  {
    id: 'sports-coupe',
    name: 'Sports Coupe — Sélection ASR',
    categoryLabel: 'SPORTS COUPE',
    modelUrl: '/models/rear-engine-sports-coupe.glb',
    price: 'Sur demande — [Prix à renseigner]',
    capacities: {
      seats: '[Nombre de places à renseigner]',
      engine: '[Motorisation à renseigner]',
      transmission: '[Transmission à renseigner]',
      fuelType: '[Carburant à renseigner]',
      driveType: '[Motricité à renseigner]',
    },
    summary:
      'Coupé sportif sélectionné par ASR à Bamako. Contactez notre équipe pour recevoir la fiche complète, les capacités exactes et le tarif.',
  },
  {
    id: 'sport-sedan',
    name: 'Sport Sedan — Sélection ASR',
    categoryLabel: 'SPORT SEDAN',
    modelUrl: '/models/sport-sedan.glb',
    price: 'Sur demande — [Prix à renseigner]',
    capacities: {
      seats: '[Nombre de places à renseigner]',
      engine: '[Motorisation à renseigner]',
      transmission: '[Transmission à renseigner]',
      fuelType: '[Carburant à renseigner]',
      driveType: '[Motricité à renseigner]',
    },
    summary:
      'Berline sportive sélectionnée par ASR à Bamako. Contactez notre équipe pour recevoir la fiche complète, les capacités exactes et le tarif.',
  },
];

export const ASR_EDITORIAL_IMAGES = {
  vision: '/src/assets/images/asr_vision_editorial_1796299392969.jpg',
  visionAlt:
    'Habitacle premium en cuir clair et architecture lumineuse incarnant l’esprit ASR',
  glassBackground: '/src/assets/images/asr_luxury_glass_bg_1796302728144.jpg',
};

/**
 * Utilitaire pour générer un lien WhatsApp uniquement si un numéro réel est configuré.
 */
export function buildWhatsAppUrl(message: string): string | null {
  const cleanNumber = ASR_CONTACT_CONFIG.whatsappNumber.replace(/[^\d]/g, '');
  if (!cleanNumber) {
    return null;
  }
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
