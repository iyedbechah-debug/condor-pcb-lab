import type { CondorLabState, VerificationStatus } from '../types/pcb';

export interface KiCadGeneratedBundle {
  projectFilename: string;
  schematicFilename: string;
  pcbFilename: string;
  bomFilename: string;
  readmeFilename: string;
  projectContent: string;
  schematicContent: string;
  pcbContent: string;
  bomContent: string;
  readmeContent: string;
}

function esc(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, ' ');
}

function statusTag(status: VerificationStatus): string {
  return status === 'confirmed' ? 'CONFIRMED' : status === 'inferred' ? 'INFERRED' : 'UNKNOWN';
}

function stableUuid(seed: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const hex = (n: number, len: number) => (n >>> 0).toString(16).padStart(len, '0');
  const p1 = hex(h1, 8);
  const p2 = hex(h2, 4).slice(0, 4);
  const p3 = '4' + hex(h1 ^ h2, 4).slice(1, 4);
  const p4 = '8' + hex(h2 >>> 4, 4).slice(1, 4);
  const p5 = hex(h1 ^ 0x12345678, 8) + hex(h2 ^ 0x87654321, 4).slice(0, 4);
  return `${p1}-${p2}-${p3}-${p4}-${p5}`;
}

export function generateKiCadBundle(state: CondorLabState): KiCadGeneratedBundle {
  const baseName = 'condor-sn361430ab12';
  const dims = state.boardIdentity.pcbDimensionsMm;
  const hasMeasuredDims =
    dims.widthMm !== null && dims.widthMm > 0 && dims.heightMm !== null && dims.heightMm > 0;

  // Placeholder relative canvas if physical caliper dimensions are not yet measured
  const boardWidthMm = hasMeasuredDims ? dims.widthMm! : 240;
  const boardHeightMm = hasMeasuredDims ? dims.heightMm! : 75;
  const boardOriginX = 30;
  const boardOriginY = 40;

  const projectObj = {
    board: {
      design_settings: {
        defaults: {
          board_outline_line_width: 0.1,
          copper_line_width: 0.25,
        },
      },
    },
    meta: {
      filename: `${baseName}.kicad_pro`,
      version: 1,
    },
    schematic: {
      meta: { version: 1 },
    },
    sheets: [[stableUuid('root-sheet'), 'Root']],
  };

  // Build KiCad 7/8 Schematic (.kicad_sch)
  const schLines: string[] = [
    `(kicad_sch (version 20231120) (generator "condor-pcb-lab")`,
    `  (uuid "${stableUuid('sch-root')}")`,
    `  (paper "A3")`,
    `  (title_block`,
    `    (title "Condor ${esc(state.boardIdentity.pcbReference.value)} - ${esc(state.boardIdentity.pcbSubMarking.value)}")`,
    `    (rev "${esc(state.boardIdentity.pcbRevision.value)}")`,
    `    (comment 1 "MCU: ${esc(state.boardIdentity.mainMcu.value)}")`,
    `    (comment 2 "AVERTISSEMENT: Liaisons CONFIRMED/INFERRED/UNKNOWN separees. Ne pas cabler sans verification multimetre.")`,
    `  )`,
    `  (lib_symbols`,
    `    (symbol "CondorLab:GenericBlock"`,
    `      (in_bom yes) (on_board yes)`,
    `      (property "Reference" "U" (at 0 2 0) (effects (font (size 1.27 1.27))))`,
    `      (property "Value" "Block" (at 0 -2 0) (effects (font (size 1.27 1.27))))`,
    `      (symbol "GenericBlock_0_1"`,
    `        (rectangle (start -10.16 5.08) (end 10.16 -5.08) (stroke (width 0.254) (type default)) (fill (type background)))`,
    `      )`,
    `      (symbol "GenericBlock_1_1"`,
    `        (pin passive line (at -12.7 2.54 0) (length 2.54) (name "IN" (effects (font (size 1.27 1.27)))) (number "1" (effects (font (size 1.27 1.27)))))`,
    `        (pin passive line (at 12.7 2.54 180) (length 2.54) (name "OUT" (effects (font (size 1.27 1.27)))) (number "2" (effects (font (size 1.27 1.27)))))`,
    `      )`,
    `    )`,
    `  )`,
  ];

  // Add warning banner text in schematic
  schLines.push(
    `  (text "EXPORT PROVISOIRE CONDOR PCB LAB - VERIFICATION MULTIMETRE REQUISE\\nLes elements INFERRED et UNKNOWN ne sont pas des connexions verifiees." (exclude_from_sim no) (at 25 25 0) (effects (font (size 2 2) (bold yes))))`,
  );

  // Place schematic symbols scaled from canvas coords to mm (on A3 sheet 420x297)
  const symbolPosMap = new Map<string, { xMm: number; yMm: number }>();
  for (const sym of state.schematicSymbols) {
    const xMm = Number((25 + (sym.x / 1000) * 320).toFixed(2));
    const yMm = Number((45 + (sym.y / 600) * 200).toFixed(2));
    symbolPosMap.set(sym.id, { xMm, yMm });
    schLines.push(
      `  (symbol (lib_id "CondorLab:GenericBlock") (at ${xMm} ${yMm} 0) (unit 1)`,
      `    (in_bom yes) (on_board yes) (dnp no)`,
      `    (uuid "${stableUuid(`sym-${sym.id}`)}")`,
      `    (property "Reference" "${esc(sym.ref)}" (at ${xMm} ${(yMm - 7).toFixed(2)} 0) (effects (font (size 1.27 1.27))))`,
      `    (property "Value" "${esc(sym.label)} [${statusTag(sym.status)}]" (at ${xMm} ${(yMm + 7).toFixed(2)} 0) (effects (font (size 1.27 1.27))))`,
      `    (property "Footprint" "" (at ${xMm} ${yMm} 0) (effects (font (size 1.27 1.27)) hide))`,
      `    (property "Verification" "${statusTag(sym.status)}" (at ${xMm} ${(yMm + 10).toFixed(2)} 0) (effects (font (size 1 1))))`,
      `    (property "Notes" "${esc(sym.value)}" (at ${xMm} ${(yMm + 12.5).toFixed(2)} 0) (effects (font (size 0.9 0.9)) hide))`,
      `  )`,
    );
  }

  // Emit wires and net labels with explicit verification suffix
  for (const wire of state.schematicWires) {
    const pFrom = symbolPosMap.get(wire.fromSymbolId);
    const pTo = symbolPosMap.get(wire.toSymbolId);
    if (!pFrom || !pTo) continue;
    const midX = Number(((pFrom.xMm + pTo.xMm) / 2).toFixed(2));
    const midY = Number(((pFrom.yMm + pTo.yMm) / 2).toFixed(2));
    const netTag = `${wire.netName}_${statusTag(wire.status)}`;
    schLines.push(
      `  (wire (pts (xy ${pFrom.xMm} ${pFrom.yMm}) (xy ${midX} ${pFrom.yMm}) (xy ${midX} ${pTo.yMm}) (xy ${pTo.xMm} ${pTo.yMm}))`,
      `    (stroke (width 0) (type ${wire.status === 'confirmed' ? 'default' : 'dash'}))`,
      `    (uuid "${stableUuid(`wire-${wire.id}`)}")`,
      `  )`,
      `  (label "${esc(netTag)}" (at ${midX} ${midY} 0) (fields_autoplaced yes) (effects (font (size 1.1 1.1))) (uuid "${stableUuid(`lbl-${wire.id}`)}"))`,
    );
  }

  schLines.push(`  (sheet_instances (path "/" (page "1")))`, `)`);

  // Build KiCad 7/8 PCB (.kicad_pcb)
  const pcbLines: string[] = [
    `(kicad_pcb (version 20240108) (generator "condor-pcb-lab")`,
    `  (general (thickness ${dims.thicknessMm && dims.thicknessMm > 0 ? dims.thicknessMm : 1.6}))`,
    `  (paper "A4")`,
    `  (layers`,
    `    (0 "F.Cu" signal)`,
    `    (31 "B.Cu" signal)`,
    `    (36 "B.SilkS" user "B.Silkscreen")`,
    `    (37 "F.SilkS" user "F.Silkscreen")`,
    `    (44 "Edge.Cuts" user)`,
    `    (46 "B.CrtYd" user "B.Courtyard")`,
    `    (47 "F.CrtYd" user "F.Courtyard")`,
    `    (48 "B.Fab" user)`,
    `    (49 "F.Fab" user)`,
    `    (40 "Dwgs.User" user "User.Drawings")`,
    `    (41 "Cmts.User" user "User.Comments")`,
    `  )`,
    `  (net 0 "")`,
    `  (gr_rect (start ${boardOriginX} ${boardOriginY}) (end ${(boardOriginX + boardWidthMm).toFixed(2)} ${(boardOriginY + boardHeightMm).toFixed(2)}) (stroke (width 0.15) (type default)) (fill none) (layer "Edge.Cuts") (uuid "${stableUuid('edge-cuts')}"))`,
    `  (gr_text "${
      hasMeasuredDims
        ? `Dimensions mesurees utilisateur: ${boardWidthMm} x ${boardHeightMm} mm`
        : 'ATTENTION: Dimensions PCB NON MESUREES au pied a coulisse - contour relatif indicatif'
    }" (at ${(boardOriginX + boardWidthMm / 2).toFixed(2)} ${(boardOriginY - 6).toFixed(2)} 0) (layer "Cmts.User") (uuid "${stableUuid('pcb-dim-warn')}") (effects (font (size 2 2) (thickness 0.3))))`,
  ];

  for (const fp of state.layoutFootprints) {
    const x = Number((boardOriginX + (fp.xPct / 100) * boardWidthMm).toFixed(2));
    const y = Number((boardOriginY + (fp.yPct / 100) * boardHeightMm).toFixed(2));
    const layer = fp.layer === 'top' ? 'F.Cu' : 'B.Cu';
    const silkLayer = fp.layer === 'top' ? 'F.SilkS' : 'B.SilkS';
    const wMm = Number(((fp.wPct / 100) * boardWidthMm).toFixed(2));
    const hMm = Number(((fp.hPct / 100) * boardHeightMm).toFixed(2));

    pcbLines.push(
      `  (footprint "CondorLab:${esc(fp.footprintName.replace(/\s+/g, '_'))}" (layer "${layer}")`,
      `    (uuid "${stableUuid(`fp-${fp.id}`)}")`,
      `    (at ${x} ${y} ${fp.rotationDeg})`,
      `    (property "Reference" "${esc(fp.ref)}" (at 0 ${(-hMm / 2 - 2).toFixed(2)} 0) (layer "${silkLayer}") (uuid "${stableUuid(`fpref-${fp.id}`)}") (effects (font (size 1.2 1.2) (thickness 0.15))))`,
      `    (property "Value" "${esc(fp.label)} [${statusTag(fp.status)}]" (at 0 ${(hMm / 2 + 2).toFixed(2)} 0) (layer "${silkLayer}") (uuid "${stableUuid(`fpval-${fp.id}`)}") (effects (font (size 1 1) (thickness 0.15))))`,
      `    (fp_rect (start ${(-wMm / 2).toFixed(2)} ${(-hMm / 2).toFixed(2)}) (end ${(wMm / 2).toFixed(2)} ${(hMm / 2).toFixed(2)}) (stroke (width 0.15) (type solid)) (fill none) (layer "${fp.layer === 'top' ? 'F.CrtYd' : 'B.CrtYd'}") (uuid "${stableUuid(`fprect-${fp.id}`)}"))`,
      `  )`,
    );
  }

  pcbLines.push(`)`);

  // Build CSV BOM
  const csvHeader = [
    'Designator',
    'Name',
    'Category',
    'Side',
    'Populated',
    'PartNumber',
    'PartNumberStatus',
    'Package',
    'ValueOrRating',
    'ValueStatus',
    'VisibleMarkings',
    'Notes',
  ].join(',');

  const csvRows = state.components.map((c) =>
    [
      c.designator,
      c.name,
      c.category,
      c.side,
      c.populated,
      c.partNumber.value,
      statusTag(c.partNumber.status),
      c.packageType.value,
      c.valueOrRating.value,
      statusTag(c.valueOrRating.status),
      c.visibleMarkings,
      c.measurementNotes,
    ]
      .map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`)
      .join(','),
  );

  const readmeContent = [
    `Condor PCB Lab - Export KiCad (${baseName})`,
    `========================================================`,
    `Carte : ${state.boardIdentity.pcbReference.value} (${state.boardIdentity.pcbSubMarking.value}, ${state.boardIdentity.pcbRevision.value})`,
    `MCU   : ${state.boardIdentity.mainMcu.value}`,
    ``,
    `STATUT DES DIMENSIONS PCB :`,
    hasMeasuredDims
      ? `  Mesurees par l'utilisateur : ${boardWidthMm} mm x ${boardHeightMm} mm`
      : `  INCONNU : Aucune mesure au pied a coulisse saisie. Le contour (${boardWidthMm} x ${boardHeightMm} mm) est uniquement un gabarit relatif.`,
    ``,
    `CONTENU DU PAQUET :`,
    `  - ${baseName}.kicad_pro : Projet KiCad`,
    `  - ${baseName}.kicad_sch : Schema avec etiquette Verification (CONFIRMED/INFERRED/UNKNOWN)`,
    `  - ${baseName}.kicad_pcb : Implantation relative 2 faces (F.Cu / B.Cu)`,
    `  - bom-${baseName}.csv   : Nomenclature provisoire`,
    ``,
    `AVERTISSEMENT DE SECURITE :`,
    `  Ne pas utiliser ce fichier pour fabriquer ou cabler un module secteur sans`,
    `  avoir trace l'ensemble des broches au multimetre hors tension.`,
  ].join('\n');

  return {
    projectFilename: `${baseName}.kicad_pro`,
    schematicFilename: `${baseName}.kicad_sch`,
    pcbFilename: `${baseName}.kicad_pcb`,
    bomFilename: `bom-${baseName}.csv`,
    readmeFilename: 'README-EXPORT.txt',
    projectContent: JSON.stringify(projectObj, null, 2),
    schematicContent: schLines.join('\n'),
    pcbContent: pcbLines.join('\n'),
    bomContent: [csvHeader, ...csvRows].join('\n'),
    readmeContent,
  };
}
