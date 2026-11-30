import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { createInitialLabState } from '../context/LabContext';
import { generateKiCadBundle } from '../utils/kicadExporter';
import { buildZipBlob, buildZipBytes } from '../utils/zipBuilder';
import { generateFrenchEngineeringReport } from '../utils/docGenerator';
import {
  createInitialSimulatorState,
  startSimulatorCycle,
  stepSimulator,
  type SimulatorSensors,
} from '../utils/simulatorEngine';
import { App } from '../App';

describe('Condor PCB Lab — Epistemological Data Integrity', () => {
  it('separates confirmed, inferred, and unknown facts without inventing missing measurements', () => {
    const state = createInitialLabState();

    expect(state.boardIdentity.pcbReference.value).toBe('SN:361430AB12.');
    expect(state.boardIdentity.pcbReference.status).toBe('confirmed');
    expect(state.boardIdentity.machineModel.status).toBe('unknown');
    expect(state.boardIdentity.pcbDimensionsMm.widthMm).toBeNull();
    expect(state.boardIdentity.pcbDimensionsMm.status).toBe('unknown');

    // All 80 MCU pins start untraced on Condor even when Daewoo reference exists
    expect(state.mcuPins).toHaveLength(80);
    expect(state.mcuPins.every((p) => p.condorStatus === 'unknown')).toBe(true);

    const pin55 = state.mcuPins.find((p) => p.pinNumber === 55);
    expect(pin55?.datasheetSymbol).toContain('SDA');
    expect(pin55?.daewooRefFunction).toContain('Daewoo');
    expect(pin55?.condorStatus).toBe('unknown');
  });
});

describe('KiCad Exporter & ZIP Builder', () => {
  it('generates valid KiCad files with explicit unmeasured dimension warning by default', () => {
    const state = createInitialLabState();
    const bundle = generateKiCadBundle(state);

    const pro = JSON.parse(bundle.projectContent) as { meta: { filename: string } };
    expect(pro.meta.filename).toBe('condor-sn361430ab12.kicad_pro');
    expect(bundle.schematicContent).toContain('(kicad_sch (version 20231120)');
    expect(bundle.schematicContent).toContain('(property "Verification" "CONFIRMED"');
    expect(bundle.schematicContent).toContain('(property "Verification" "UNKNOWN"');
    expect(bundle.pcbContent).toContain('(kicad_pcb (version 20240108)');
    expect(bundle.pcbContent).toContain('Dimensions PCB NON MESUREES');
    expect(bundle.bomContent).toContain('MN101EF31GXW');
  });

  it('uses calibrated board dimensions in .kicad_pcb when entered by user', () => {
    const state = createInitialLabState();
    state.boardIdentity.pcbDimensionsMm = {
      widthMm: 245,
      heightMm: 78,
      thicknessMm: 1.6,
      status: 'confirmed',
      notes: 'Mesure pied à coulisse',
    };
    const bundle = generateKiCadBundle(state);
    expect(bundle.pcbContent).toContain('Dimensions mesurees utilisateur: 245 x 78 mm');
  });

  it('packages KiCad files into a valid PKZIP buffer and blob', () => {
    const state = createInitialLabState();
    const bundle = generateKiCadBundle(state);
    const entries = [
      { name: bundle.projectFilename, content: bundle.projectContent },
      { name: bundle.schematicFilename, content: bundle.schematicContent },
    ];
    const buf = buildZipBytes(entries);
    const zip = buildZipBlob(entries);
    // PKZIP local file header signature 0x50 0x4b 0x03 0x04
    expect(buf[0]).toBe(0x50);
    expect(buf[1]).toBe(0x4b);
    expect(buf[2]).toBe(0x03);
    expect(buf[3]).toBe(0x04);
    expect(zip.size).toBe(buf.length);
  });
});

describe('Washing-Machine Functional Simulator (Question 5)', () => {
  const safeSensors: SimulatorSensors = {
    doorLocked: true,
    waterLevelPct: 80,
    waterTempC: 40,
    tachRpm: 0,
    ntcFault: false,
  };

  it('triggers E01 safe stop when door is unlocked', () => {
    let sim = createInitialSimulatorState();
    sim = startSimulatorCycle(sim, { ...safeSensors, doorLocked: false });
    expect(sim.phase).toBe('ERREUR');
    expect(sim.displayText).toBe('E01');
    expect(Object.values(sim.outputs).every((v) => v === false)).toBe(true);
  });

  it('triggers E02 safe stop on NTC sensor fault', () => {
    let sim = createInitialSimulatorState();
    sim = startSimulatorCycle(sim, safeSensors);
    sim = stepSimulator(sim, { ...safeSensors, ntcFault: true });
    expect(sim.phase).toBe('ERREUR');
    expect(sim.displayText).toBe('E02');
    expect(sim.outputs.HEATER).toBe(false);
  });

  it('progresses through REMPLISSAGE -> LAVAGE -> RINÇAGE -> ESSORAGE -> FIN', () => {
    let sim = createInitialSimulatorState();
    sim = startSimulatorCycle(sim, safeSensors);
    expect(sim.phase).toBe('REMPLISSAGE');

    const seenPhases = new Set<string>([sim.phase]);
    for (let i = 0; i < 40; i++) {
      sim = stepSimulator(sim, safeSensors);
      seenPhases.add(sim.phase);
      if (sim.phase === 'FIN') break;
    }

    expect(seenPhases.has('REMPLISSAGE')).toBe(true);
    expect(seenPhases.has('LAVAGE')).toBe(true);
    expect(seenPhases.has('RINÇAGE')).toBe(true);
    expect(seenPhases.has('ESSORAGE')).toBe(true);
    expect(sim.phase).toBe('FIN');
    expect(sim.displayText).toBe('End');
  });
});

describe('French Engineering Documentation Generator', () => {
  it('generates complete French report with Questions 1-5 and live traced pins', () => {
    const state = createInitialLabState();
    state.mcuPins[54].condorObservedSignal = 'SDA vers R41 (0.2 Ω)';
    state.mcuPins[54].condorStatus = 'confirmed';
    const report = generateFrenchEngineeringReport(state);

    expect(report).toContain('Question 1 — Carte d\'identité de la carte');
    expect(report).toContain('Question 2 — Identification des composants');
    expect(report).toContain('Question 3 — Étude du firmware et accès mémoire');
    expect(report).toContain('Question 4 — Broches du microcontrôleur et liaisons PCB');
    expect(report).toContain('Question 5 — Proposition de maquette équivalente basse tension');
    expect(report).toContain('SDA vers R41 (0.2 Ω)');
  });
});

describe('Condor PCB Lab UI Navigation', () => {
  it('renders overview and switches across all major modules cleanly', () => {
    render(<App />);
    expect(screen.getByText(/Question 1 — Carte d’identité du PCB/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Photos & Annotations/i }));
    expect(screen.getByText(/Repères sur cette vue/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Base Composants \(Q2\)/i }));
    expect(screen.getByPlaceholderText(/Rechercher repère/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Broches MN101EF31GXW \(Q4\)/i }));
    expect(screen.getByText(/Boîtier LQFP-80 — Panasonic MN101EF31GXW/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Liaisons & Connecteurs/i }));
    expect(screen.getByText(/Légende sérigraphiée relevée sur le connecteur WF2/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Éditeur de Schéma/i }));
    expect(screen.getByText(/Relier deux blocs/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Plan PCB 2 Faces/i }));
    expect(screen.getByText(/Dimensions réelles du PCB INCONNUES/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Simulateur Maquette \(Q5\)/i }));
    expect(screen.getByTestId('sim-display')).toHaveTextContent('OFF');

    fireEvent.click(screen.getByRole('button', { name: /Export KiCad/i }));
    expect(screen.getByText(/Export KiCad 7\/8 fidèle/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Rapport Français/i }));
    expect(screen.getByText(/Page de garde & export du rapport universitaire/i)).toBeInTheDocument();
  });
});
