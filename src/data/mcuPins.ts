import type { McuPinInfo, VerificationStatus } from '../types/pcb';

export interface McuSpecItem {
  parameter: string;
  value: string;
  status: VerificationStatus;
  source: string;
}

export const MN101EF31GXW_SPECS: McuSpecItem[] = [
  {
    parameter: 'Référence marquée sur le boîtier',
    value: 'Panasonic MN101EF31GXW (lot 311P30T5)',
    status: 'confirmed',
    source: 'Photos macro IC1 + sujet',
  },
  {
    parameter: 'Fabricant historique',
    value: 'Panasonic Semiconductor (activité transférée à Nuvoton Technology Corp. Japan en sept. 2020)',
    status: 'confirmed',
    source: 'Fiche technique MN101E31 [1]',
  },
  {
    parameter: 'Architecture',
    value: 'Microcontrôleur 8 bits (famille MN101E31)',
    status: 'confirmed',
    source: 'Fiche technique MN101E31 [1]',
  },
  {
    parameter: 'Mémoire Flash programme',
    value: '128 Ko + 4 Ko ROM Flash (variante MN101EF31G [1] ; doc Daewoo [2] indique 128 kbit + 4 kbit — suffixe GXW à confirmer)',
    status: 'inferred',
    source: 'Tableau constructeur MN101EF31G [1] vs manuel Daewoo [2]',
  },
  {
    parameter: 'Mémoire RAM',
    value: '6 Ko (spécification variante MN101EF31G ; suffixe GXW à confirmer)',
    status: 'inferred',
    source: 'Fiche technique MN101E31 [1]',
  },
  {
    parameter: 'Boîtier',
    value: 'LQFP 80 broches (dimensions physiques au pied à coulisse non vérifiées sur carte)',
    status: 'confirmed',
    source: 'Comptage 4×20 broches sur photos macro + fiche famille [1]',
  },
  {
    parameter: 'Ports E/S générales',
    value: 'Jusqu’à 70 broches d’E/S annoncées pour la famille',
    status: 'inferred',
    source: 'Fiche technique MN101E31 [1]',
  },
  {
    parameter: 'CAN intégré',
    value: 'CAN 10 bits, jusqu’à 12 entrées analogiques (documentation application comparable)',
    status: 'inferred',
    source: 'Documentations [1] et [2]',
  },
  {
    parameter: 'Tension de fonctionnement',
    value: '2,2 V à 5,5 V (variante G ; rail réel sur la carte Condor à mesurer)',
    status: 'inferred',
    source: 'Fiche technique MN101E31 [1]',
  },
  {
    parameter: 'Horloge',
    value: 'Oscillateur externe jusqu’à 10 MHz / mode PLL jusqu’à 20 MHz (quartz réel Condor illisible sur photos)',
    status: 'inferred',
    source: 'Fiche technique MN101E31 [1]',
  },
  {
    parameter: 'Interfaces intégrées',
    value: 'Interfaces série (UART, I²C), temporisateurs, clavier et commande d’afficheur',
    status: 'confirmed',
    source: 'Fiche technique MN101E31 [1]',
  },
  {
    parameter: 'Protection de lecture / connecteur service Condor',
    value: 'Inconnu : aucun connecteur de programmation Condor confirmé ni vérification de verrouillage Flash',
    status: 'unknown',
    source: 'Rapport Q3.3 (ne pas appliquer le brochage Daewoo WF11 sans traçage)',
  },
];

function getSideForPin(pin: number): McuPinInfo['side'] {
  if (pin <= 20) return 'left';
  if (pin <= 40) return 'bottom';
  if (pin <= 60) return 'right';
  return 'top';
}

const KNOWN_DATASHEET_PINS: Record<number, { symbol: string; fn: string; status: VerificationStatus }> = {
  9: { symbol: 'VREF+', fn: 'Référence analogique positive (CAN)', status: 'confirmed' },
  15: { symbol: 'VSS', fn: 'Masse logique (GND)', status: 'confirmed' },
  16: { symbol: 'OSC1', fn: 'Entrée oscillateur externe', status: 'confirmed' },
  17: { symbol: 'OSC2', fn: 'Sortie oscillateur externe', status: 'confirmed' },
  18: { symbol: 'VDD5', fn: 'Alimentation logique (+5 V / 2,2–5,5 V)', status: 'confirmed' },
  28: { symbol: 'IRQ0 / Port', fn: 'Entrée d’interruption externe 0 (détection passage par zéro possible)', status: 'confirmed' },
  29: { symbol: 'IRQ1 / Port', fn: 'Entrée d’interruption externe 1', status: 'confirmed' },
  30: { symbol: 'IRQ2 / Port', fn: 'Entrée d’interruption externe 2', status: 'confirmed' },
  42: { symbol: 'P50', fn: 'Port E/S général / fonction alternative clavier ou série', status: 'confirmed' },
  43: { symbol: 'P51', fn: 'Port E/S général / fonction alternative clavier ou série', status: 'confirmed' },
  44: { symbol: 'P52', fn: 'Port E/S général / fonction alternative clavier ou série', status: 'confirmed' },
  45: { symbol: 'P53', fn: 'Port E/S général / fonction alternative clavier ou série', status: 'confirmed' },
  46: { symbol: 'P54', fn: 'Port E/S général / fonction alternative clavier ou série', status: 'confirmed' },
  47: { symbol: 'P55', fn: 'Port E/S général / fonction alternative clavier ou série', status: 'confirmed' },
  48: { symbol: 'P56', fn: 'Port E/S général / fonction alternative clavier ou série', status: 'confirmed' },
  49: { symbol: 'P57', fn: 'Port E/S général / fonction alternative clavier ou série', status: 'confirmed' },
  55: { symbol: 'SDA (alt. I²C)', fn: 'Ligne données bus I²C (fonction alternative)', status: 'confirmed' },
  56: { symbol: 'SCL (alt. I²C)', fn: 'Ligne horloge bus I²C (fonction alternative)', status: 'confirmed' },
};

const DAEWOO_COMPARATIVE_PINS: Record<number, string> = {
  3: 'Entrée sonde NTC (réf. Daewoo DWD-F1011 [2] — non confirmé sur Condor)',
  5: 'Commande relais chauffage (réf. Daewoo DWD-F1011 [2] — non confirmé sur Condor)',
  29: 'Entrée tachymètre (réf. Daewoo DWD-F1011 [2] — non confirmé sur Condor)',
  30: 'Retour verrouillage de porte (réf. Daewoo DWD-F1011 [2] — non confirmé sur Condor)',
  35: 'Commande pompe / sortie triac (plage 35–40 réf. Daewoo [2] — non confirmé sur Condor)',
  36: 'Commande pompe / sortie triac (plage 35–40 réf. Daewoo [2] — non confirmé sur Condor)',
  37: 'Commande pompe / sortie triac (plage 35–40 réf. Daewoo [2] — non confirmé sur Condor)',
  38: 'Commande pompe / sortie triac (plage 35–40 réf. Daewoo [2] — non confirmé sur Condor)',
  39: 'Commande pompe / sortie triac (plage 35–40 réf. Daewoo [2] — non confirmé sur Condor)',
  40: 'Commande pompe / sortie triac (plage 35–40 réf. Daewoo [2] — non confirmé sur Condor)',
  42: 'Boutons / clavier (plage 42–45 réf. Daewoo [2] — non confirmé sur Condor)',
  43: 'Boutons / clavier (plage 42–45 réf. Daewoo [2] — non confirmé sur Condor)',
  44: 'Boutons / clavier (plage 42–45 réf. Daewoo [2] — non confirmé sur Condor)',
  45: 'Boutons / clavier (plage 42–45 réf. Daewoo [2] — non confirmé sur Condor)',
  55: 'Bus EEPROM 24C02 SDA (réf. Daewoo DWD-F1011 [2] — EEPROM non confirmée sur Condor)',
  56: 'Bus EEPROM 24C02 SCL (réf. Daewoo DWD-F1011 [2] — EEPROM non confirmée sur Condor)',
};

const NEARBY_OBSERVED_TESTPOINTS: Record<number, string> = {
  19: 'T19 observé sur PCB (continuité à mesurer)',
  20: 'T20 observé sur PCB (continuité à mesurer)',
  25: 'T25 observé sur PCB (continuité à mesurer)',
  37: 'T37 observé sur PCB (continuité à mesurer)',
  38: 'T38 observé sur PCB (continuité à mesurer)',
  39: 'T39 observé sur PCB (continuité à mesurer)',
  44: 'T44 observé près du bord (continuité à mesurer)',
  45: 'T45 observé près du bord (continuité à mesurer)',
  47: 'T47 observé près du bord (continuité à mesurer)',
  55: 'T55 observé près de R40/R41 (472) — continuité à mesurer',
  56: 'T56 observé près de R40/R41 (472) — continuité à mesurer',
  79: 'T79 / TT79 observés vers IC6 — continuité à mesurer',
};

export const INITIAL_MCU_PINS: McuPinInfo[] = Array.from({ length: 80 }, (_, idx) => {
  const pinNumber = idx + 1;
  const ds = KNOWN_DATASHEET_PINS[pinNumber];
  const isDisplayEndRange = pinNumber >= 61;

  return {
    pinNumber,
    side: getSideForPin(pinNumber),
    datasheetSymbol: ds
      ? ds.symbol
      : isDisplayEndRange
        ? 'Port / SEG-COM (fin de brochage)'
        : `Pin ${pinNumber} (fiche complète requise)`,
    datasheetFunction: ds
      ? ds.fn
      : isDisplayEndRange
        ? 'Zone de fin de brochage accueillant des ports E/S et fonctions P82–P87 / SEG-COM dans la famille MN101E31 [1] (affectation exacte à vérifier dans la table complète).'
        : 'Broche LQFP-80 non détaillée individuellement dans les extraits du rapport ; consulter la table complète du manuel MN101E31 [1].',
    datasheetStatus: ds ? ds.status : isDisplayEndRange ? 'inferred' : 'unknown',
    daewooRefFunction: DAEWOO_COMPARATIVE_PINS[pinNumber] ?? (isDisplayEndRange ? 'Zone SEG/COM afficheur dans l’exemple Daewoo [2] (non confirmé sur Condor)' : null),
    condorObservedSignal: 'Inconnu — non tracé au multimètre sur la carte Condor',
    condorTestPoint: NEARBY_OBSERVED_TESTPOINTS[pinNumber] ?? '',
    condorStatus: 'unknown',
    measurementNotes: '',
  };
});
