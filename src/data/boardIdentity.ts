import type { BoardIdentity, ReportMetadata } from '../types/pcb';

export const INITIAL_BOARD_IDENTITY: BoardIdentity = {
  manufacturer: {
    value: 'Condor (lave-linge)',
    status: 'confirmed',
    source: 'Information fournie par le propriétaire + contexte du projet',
  },
  machineModel: {
    value: 'Non identifié (aucune plaque signalétique ni référence machine disponible)',
    status: 'unknown',
    source: 'Rapport provisoire Q1',
    notes: 'À compléter si la plaque signalétique du châssis est retrouvée.',
  },
  pcbReference: {
    value: 'SN:361430AB12.',
    status: 'confirmed',
    source: 'Sérigraphie face composants (photos 2 et 6)',
  },
  pcbSubMarking: {
    value: "M's 5TH STANDBY",
    status: 'confirmed',
    source: 'Sérigraphie face composants (photos 2 et 6)',
  },
  pcbRevision: {
    value: 'V1.1',
    status: 'confirmed',
    source: 'Sérigraphie face composants (photos 2 et 6)',
  },
  pcbDateLotCode: {
    value: '121112 (interprétation date/lot non confirmée)',
    status: 'inferred',
    source: 'Sérigraphie face composants — format exact non confirmé sans fiche usine',
  },
  qcSticker: {
    value: 'FCT SUNHO (GP)',
    status: 'confirmed',
    source: 'Étiquette circulaire jaune face composants',
  },
  mainMcu: {
    value: 'Panasonic MN101EF31GXW',
    status: 'confirmed',
    source: 'Marquage boîtier IC1 (photos macro 3 et 4) + sujet universitaire',
  },
  mcuLotCode: {
    value: '311P30T5',
    status: 'confirmed',
    source: 'Marquage laser visible sous MN101EF31GXW (photo macro 4)',
  },
  pcbDimensionsMm: {
    widthMm: null,
    heightMm: null,
    thicknessMm: null,
    status: 'unknown',
    notes:
      'Aucune mesure au pied à coulisse effectuée. Saisissez les dimensions réelles mesurées hors tension pour calibrer la vue PCB et l’export KiCad.',
  },
  safetyNotice:
    'AVERTISSEMENT : Carte alimentée sur secteur 230 V AC en fonctionnement réel. Toute mesure de continuité doit être effectuée carte débranchée et condensateurs électrolytiques déchargés.',
};

export const INITIAL_REPORT_METADATA: ReportMetadata = {
  institution: 'À compléter (Établissement / Département)',
  program: 'À compléter (Parcours / Spécialité)',
  students: 'À compléter (Étudiant(e)s / Groupe)',
  instructor: 'À compléter (Enseignant(e))',
  academicYear: '2026-2027',
  dateLabel: 'Rapport provisoire — Rétro-ingénierie',
};
