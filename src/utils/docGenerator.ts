import type { CondorLabState, VerificationStatus } from '../types/pcb';

function statusBadgeFr(status: VerificationStatus): string {
  switch (status) {
    case 'confirmed':
      return '[CONFIRMÉ]';
    case 'inferred':
      return '[DÉDUIT / HYPOTHÈSE]';
    case 'unknown':
      return '[INCONNU / À MESURER]';
  }
}

export function generateFrenchEngineeringReport(state: CondorLabState): string {
  const { boardIdentity: b, reportMetadata: m, components, mcuPins, connections } = state;

  const confirmedCount = components.filter((c) => c.partNumber.status === 'confirmed').length;
  const inferredCount = components.filter((c) => c.partNumber.status === 'inferred').length;
  const unknownCount = components.filter((c) => c.partNumber.status === 'unknown').length;

  const tracedPins = mcuPins.filter((p) => p.condorStatus === 'confirmed');
  const confirmedConns = connections.filter((c) => c.status === 'confirmed');
  const inferredConns = connections.filter((c) => c.status === 'inferred');
  const unknownConns = connections.filter((c) => c.status === 'unknown');

  const dimsLine =
    b.pcbDimensionsMm.widthMm && b.pcbDimensionsMm.heightMm
      ? `${b.pcbDimensionsMm.widthMm} mm × ${b.pcbDimensionsMm.heightMm} mm (épaisseur : ${b.pcbDimensionsMm.thicknessMm ?? 'non renseignée'} mm) ${statusBadgeFr(b.pcbDimensionsMm.status)}`
      : `Non mesurées au pied à coulisse ${statusBadgeFr('unknown')}`;

  return `# PROJET DE RÉTRO-INGÉNIERIE
## Étude d'une carte électronique de commande d'une machine à laver Condor
**Microcontrôleur principal : ${b.mainMcu.value}**

| Champ | Information |
| --- | --- |
| Établissement / département | ${m.institution} |
| Parcours / spécialité | ${m.program} |
| Étudiant(e)s / groupe | ${m.students} |
| Enseignant(e) | ${m.instructor} |
| Année universitaire | ${m.academicYear} |
| Statut du document | ${m.dateLabel} |

---

## Résumé et démarche
Ce rapport est généré à partir des photographies de la carte et des données vérifiées dans **Condor PCB Lab**.
- **Marquages confirmés sur le circuit imprimé** : \`${b.pcbReference.value}\`, \`${b.pcbSubMarking.value}\`, \`${b.pcbRevision.value}\`, \`${b.pcbDateLotCode.value}\`, pastille QC \`${b.qcSticker.value}\`.
- **Microcontrôleur identifié** : \`${b.mainMcu.value}\` (lot \`${b.mcuLotCode.value}\`) ${statusBadgeFr(b.mainMcu.status)}.
- **Dimensions physiques** : ${dimsLine}.
- **Avancement du traçage** : ${tracedPins.length} / 80 broches MCU tracées sur Condor ; ${confirmedConns.length} liaisons confirmées, ${inferredConns.length} hypothèses déduites, ${unknownConns.length} liaisons inconnues.

> **Avertissement méthodologique** : Les marquages visibles et la présence des composants principaux sont confirmés par les photographies. Les liaisons non mesurées au multimètre et les références de composants illisibles restent explicitement séparées sous les statuts **[DÉDUIT / HYPOTHÈSE]** et **[INCONNU / À MESURER]**.

---

## Question 1 — Carte d'identité de la carte

| Élément | Valeur | Statut | Source |
| --- | --- | --- | --- |
| Appareil d'origine | ${b.manufacturer.value} | ${statusBadgeFr(b.manufacturer.status)} | ${b.manufacturer.source} |
| Modèle exact de la machine | ${b.machineModel.value} | ${statusBadgeFr(b.machineModel.status)} | ${b.machineModel.source} |
| Référence inscrite sur le PCB | ${b.pcbReference.value} | ${statusBadgeFr(b.pcbReference.status)} | ${b.pcbReference.source} |
| Autres marquages | ${b.pcbSubMarking.value} ; ${b.pcbRevision.value} ; ${b.pcbDateLotCode.value} | ${statusBadgeFr(b.pcbDateLotCode.status)} | ${b.pcbDateLotCode.source} |
| Microcontrôleur principal | ${b.mainMcu.value} (lot ${b.mcuLotCode.value}) | ${statusBadgeFr(b.mainMcu.status)} | ${b.mainMcu.source} |
| Dimensions physiques PCB | ${dimsLine} | ${statusBadgeFr(b.pcbDimensionsMm.status)} | Mesure directe |

**Justification fonctionnelle** : La carte intègre un afficheur 7 segments à 3 chiffres (\`188\`), 4 boutons-poussoirs tactiles, plusieurs connecteurs (\`WF2\`, \`WF5\`, \`WF3\`), des relais (\`RY1\` peuplé ; \`RY2\`–\`RY4\` vides ; relais bleu) et des zones sérigraphiées \`PRE\`, \`COLD\`, \`HOT\`, \`BUBBLE\` et \`PUMP\`, avec une légende sur \`WF2\` mentionnant notamment \`1-Hot\`, \`2-Cold\`, \`5-Lock_Check\`, \`6-NC\`, \`7-PUMP\` et \`8-Door_lock\`.

---

## Question 2 — Identification des composants

### 2.1 Microcontrôleur principal (${b.mainMcu.value})
- **Fabricant historique** : Panasonic Semiconductor (activité transférée à Nuvoton Technology Corp. Japan en sept. 2020) ${statusBadgeFr('confirmed')} [1].
- **Architecture** : Microcontrôleur 8 bits, boîtier LQFP 80 broches (4 rangées de 20 broches) ${statusBadgeFr('confirmed')} [1].
- **Mémoire (variante MN101EF31G)** : 128 Ko + 4 Ko Flash ROM et 6 Ko RAM selon le tableau constructeur [1] (le manuel Daewoo [2] mentionne 128 kbit / 4 kbit ; suffixe \`GXW\` spécifique à confirmer) ${statusBadgeFr('inferred')}.
- **Périphériques intégrés** : CAN 10 bits, 70 E/S max, UART, I²C, temporisateurs, fonctions clavier et afficheur, alimentation 2,2–5,5 V, horloge jusqu'à 10 MHz (20 MHz PLL) ${statusBadgeFr('inferred')} [1, 2].

### 2.2 Nomenclature provisoire (${components.length} entrées — ${confirmedCount} réf. confirmées, ${inferredCount} déduites, ${unknownCount} inconnues)

| Repère | Désignation | Référence / Valeur | Statut réf. | Rôle / remarque |
| --- | --- | --- | --- | --- |
${components
  .map(
    (c) =>
      `| ${c.designator} | ${c.name} | ${c.partNumber.value} / ${c.valueOrRating.value} | ${statusBadgeFr(c.partNumber.status)} | ${c.role.value} |`,
  )
  .join('\n')}

---

## Question 3 — Étude du firmware et accès mémoire
1. **Rôle du firmware** : Initialisation des ports/périphériques, lecture de l'interface (4 boutons) et de l'afficheur 3 digits, acquisition des capteurs (niveau, température NTC, verrouillage de porte, tachymètre si présent), pilotage séquencé des électrovannes/pompe/moteur/chauffage et gestion des sécurités.
2. **Limite de preuve** : Le code machine embarqué n'étant pas extrait, l'ordre exact des cycles reste une modélisation attendue ${statusBadgeFr('inferred')}.
3. **Accès programmation** : La variante \`MN101EF31G\` possède une mémoire Flash programmable in-situ [1]. Le manuel de service Daewoo [2] documente un connecteur de service (\`NRST\`, \`RXD\`, \`TXD\`, \`DMOD\`, \`+5V\`, \`GND\`), mais **aucun connecteur de programmation n'est confirmé sur cette carte Condor** ${statusBadgeFr('unknown')}. Aucune connexion de programmateur ne doit être tentée sans traçage préalable hors tension.

---

## Question 4 — Broches du microcontrôleur et liaisons PCB

### 4.1 Points documentés MN101E31 [1] vs Référence comparative Daewoo [2] vs Mesures Condor
> Attention : La table Daewoo DWD-F1011 [2] est fournie uniquement comme piste comparative. Elle ne constitue pas le schéma de la carte Condor \`${b.pcbReference.value}\`.

${
  tracedPins.length > 0
    ? `#### Broches confirmées par l'utilisateur sur la carte Condor\n| Broche | Symbole Datasheet | Signal confirmé sur Condor | Point de test | Notes |\n| --- | --- | --- | --- | --- |\n${tracedPins
        .map(
          (p) =>
            `| ${p.pinNumber} | ${p.datasheetSymbol} | ${p.condorObservedSignal} | ${p.condorTestPoint || '—'} | ${p.measurementNotes || '—'} |`,
        )
        .join('\n')}`
    : `#### État du traçage sur Condor\nAucune broche du MCU n'a encore été marquée comme tracée au multimètre sur la carte Condor ${statusBadgeFr('unknown')}.`
}

### 4.2 État des liaisons et connecteurs (${connections.length} nets suivis)

| Net | Origine | Destination | Statut | Preuve / observation |
| --- | --- | --- | --- | --- |
${connections
  .map(
    (conn) =>
      `| \`${conn.netName}\` | ${conn.fromNode} | ${conn.toNode} | ${statusBadgeFr(conn.status)} | ${conn.evidence} |`,
  )
  .join('\n')}

---

## Question 5 — Proposition de maquette équivalente basse tension
Pour reproduire la fonction de commande à des fins pédagogiques sans risque secteur 230 V AC :
- **Unité de commande** : Arduino Nano/Uno ou STM32 Nucleo (alimentation USB 5 V isolée uniquement).
- **Interface** : Afficheur 7 segments 3 digits + 4 boutons-poussoirs.
- **Entrées simulées** : Potentiomètre NTC (température), potentiomètre pressostat (niveau d'eau), interrupteur verrou de porte, signal tachymètre simulé.
- **Sorties simulées (LED basse tension)** : \`PRE\`, \`COLD\`, \`HOT\`, \`BUBBLE\`, \`PUMP\`, \`MOTOR\`, \`LOCK\`, \`HEATER\`.
- **Machine à états** : \`REPOS\` → \`REMPLISSAGE\` → \`LAVAGE\` → \`RINÇAGE\` → \`ESSORAGE\` → \`FIN / ERREUR\`.

---

## Conclusion et travaux restant à réaliser
- Relever les marquages exacts des circuits intégrés secondaires (\`IC6\`, drivers SOIC-16 près de l'afficheur) et des composants de puissance (\`RY1\`, relais bleu, \`TRC2\`, \`TRC3\`, \`TRC4\`) par macrophotographie rasant la surface.
- Mesurer les dimensions physiques du PCB au pied à coulisse.
- Tracer au multimètre (carte débranchée et condensateurs déchargés) la continuité entre \`WF2\`, \`WF5\`, \`WF3\`, les boutons, l'afficheur et les 80 broches de \`IC1\`.

---

## Bibliographie et sources
- **[1]** Panasonic Semiconductor / Nuvoton Technology Corporation Japan, *MN101E31 Series — 8-bit Single-chip Microcontroller*, fiche technique, révision HEM, février 2012.
- **[2]** N. A. Tyunin & A. V. Rodin, *Ремонт электронных модулей стиральных машин* [Réparation des modules électroniques de machines à laver], Solon-Press, Moscou, 2015, ch. 6.2 (module Daewoo DWD-F1011 / MN101EF31GXW — comparaison technique uniquement).
- **[3]** Sujet pédagogique : *Projet de rétro-ingénierie : carte réelle à base d'un microcontrôleur*.
- **[4]** Photographies originales de la carte Condor \`${b.pcbReference.value}\` (faces composants, commande et vues macro \`IC1\`).

> **Avertissement de sécurité** : ${b.safetyNotice}
`;
}
