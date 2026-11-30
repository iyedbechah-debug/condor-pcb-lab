# Condor PCB Lab

Atelier web React + TypeScript + Vite dédié à la rétro-ingénierie de la carte électronique de machine à laver **Condor `SN:361430AB12. M's 5TH STANDBY V1.1 121112`** équipée du microcontrôleur **Panasonic `MN101EF31GXW`**.

## Principes d'intégrité technique
Toutes les données de l'application séparent explicitement :
- **Confirmé** : éléments directement visibles sur les photographies fournies, sur la sérigraphie PCB ou documentés dans la fiche constructeur `MN101E31` `[1]`.
- **Déduit / Hypothèse** : hypothèses d'ingénierie ou pistes comparatives issues du manuel de service Daewoo DWD-F1011 `[2]` (non confirmées sur Condor).
- **Inconnu / À mesurer** : dimensions physiques non mesurées au pied à coulisse, marquages illisibles (`IC6`, drivers SOIC-16, triacs/relais) et broches/pistes non tracées au multimètre.

## Modules inclus
1. **Vue générale (Q1)** : Carte d'identité du PCB, saisie des dimensions mesurées au pied à coulisse et sauvegarde/import JSON.
2. **Visionneuse PCB annotée** : Les 6 photographies réelles (faces composants, commande, macros MCU) avec zoom, rotation 90°, déplacement et ajout d'annotations géolocalisées.
3. **Base de composants (Q2)** : Inventaire filtrable et éditable avec export CSV.
4. **Analyseur de broches `MN101EF31GXW` (Q4)** : Boîtier interactif LQFP-80 séparant datasheet `[1]`, comparaison Daewoo `[2]` et relevés Condor réels.
5. **Cartographie des liaisons & connecteurs** : Légende sérigraphiée `WF2` (8 broches), `WF5`, `WF3` et journal de continuité ohmique.
6. **Éditeur de schéma** : Éditeur SVG interactif (glisser-déposer de blocs, câblage de nets avec statut de vérification).
7. **Plan PCB 2 faces** : Implantation relative Top/Bottom, séparation commande/puissance et calibration en mm.
8. **Simulateur fonctionnel basse tension (Q5)** : Afficheur 3 digits, 4 boutons tactiles, entrées capteurs simulées, sécurité porte/NTC (`E01`/`E02`) et 8 voyants LED basse tension.
9. **Exportateur KiCad natif** : Génération et téléchargement (`.zip` ou fichiers individuels) `.kicad_pro`, `.kicad_sch`, `.kicad_pcb` et nomenclature `.csv`.
10. **Générateur de rapport français** : Export Markdown (`.md`) et impression PDF alignés sur les questions 1 à 5 du projet universitaire.

## Développement & Tests
```bash
npm install
npm run dev
npm run typecheck
npm test
npm run build
```

> **Avertissement de sécurité** : Toute mesure physique sur la carte Condor doit être réalisée hors tension secteur, après décharge des condensateurs.
