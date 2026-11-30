import React, { createContext, useContext, useEffect, useState } from 'react';
import type {
  BoardIdentity,
  CondorLabState,
  LayoutFootprint,
  McuPinInfo,
  PcbComponent,
  PcbConnection,
  PhotoAnnotation,
  ReportMetadata,
  SchematicSymbol,
  SchematicWire,
} from '../types/pcb';
import { INITIAL_BOARD_IDENTITY, INITIAL_REPORT_METADATA } from '../data/boardIdentity';
import { INITIAL_PHOTO_ANNOTATIONS } from '../data/photos';
import { INITIAL_COMPONENTS } from '../data/components';
import { INITIAL_MCU_PINS } from '../data/mcuPins';
import { INITIAL_CONNECTIONS } from '../data/connections';
import {
  INITIAL_LAYOUT_FOOTPRINTS,
  INITIAL_SCHEMATIC_SYMBOLS,
  INITIAL_SCHEMATIC_WIRES,
} from '../data/schematicLayout';

const STORAGE_KEY = 'condor-pcb-lab-state-v1';

export function createInitialLabState(): CondorLabState {
  return {
    boardIdentity: structuredClone(INITIAL_BOARD_IDENTITY),
    annotations: structuredClone(INITIAL_PHOTO_ANNOTATIONS),
    components: structuredClone(INITIAL_COMPONENTS),
    mcuPins: structuredClone(INITIAL_MCU_PINS),
    connections: structuredClone(INITIAL_CONNECTIONS),
    schematicSymbols: structuredClone(INITIAL_SCHEMATIC_SYMBOLS),
    schematicWires: structuredClone(INITIAL_SCHEMATIC_WIRES),
    layoutFootprints: structuredClone(INITIAL_LAYOUT_FOOTPRINTS),
    reportMetadata: structuredClone(INITIAL_REPORT_METADATA),
  };
}

interface LabContextValue {
  state: CondorLabState;
  updateBoardDimensions: (widthMm: number | null, heightMm: number | null, thicknessMm: number | null) => void;
  updateBoardIdentityField: (key: keyof Omit<BoardIdentity, 'pcbDimensionsMm' | 'safetyNotice'>, value: string) => void;
  addAnnotation: (ann: Omit<PhotoAnnotation, 'id'>) => void;
  deleteAnnotation: (id: string) => void;
  updateComponent: (id: string, patch: Partial<PcbComponent>) => void;
  addComponent: (comp: Omit<PcbComponent, 'id'>) => void;
  updateMcuPin: (pinNumber: number, patch: Partial<McuPinInfo>) => void;
  addConnection: (conn: Omit<PcbConnection, 'id'>) => void;
  updateConnection: (id: string, patch: Partial<PcbConnection>) => void;
  deleteConnection: (id: string) => void;
  setSchematicSymbols: React.Dispatch<React.SetStateAction<SchematicSymbol[]>>;
  setSchematicWires: React.Dispatch<React.SetStateAction<SchematicWire[]>>;
  setLayoutFootprints: React.Dispatch<React.SetStateAction<LayoutFootprint[]>>;
  updateReportMetadata: (patch: Partial<ReportMetadata>) => void;
  importStateJson: (jsonText: string) => { ok: boolean; error?: string };
  resetToBaseline: () => void;
}

const LabContext = createContext<LabContextValue | null>(null);

function loadPersistedState(): CondorLabState {
  if (typeof window === 'undefined') return createInitialLabState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialLabState();
    const parsed = JSON.parse(raw) as Partial<CondorLabState>;
    const base = createInitialLabState();
    return {
      boardIdentity: parsed.boardIdentity ?? base.boardIdentity,
      annotations: Array.isArray(parsed.annotations) ? parsed.annotations : base.annotations,
      components: Array.isArray(parsed.components) ? parsed.components : base.components,
      mcuPins: Array.isArray(parsed.mcuPins) && parsed.mcuPins.length === 80 ? parsed.mcuPins : base.mcuPins,
      connections: Array.isArray(parsed.connections) ? parsed.connections : base.connections,
      schematicSymbols: Array.isArray(parsed.schematicSymbols) ? parsed.schematicSymbols : base.schematicSymbols,
      schematicWires: Array.isArray(parsed.schematicWires) ? parsed.schematicWires : base.schematicWires,
      layoutFootprints: Array.isArray(parsed.layoutFootprints) ? parsed.layoutFootprints : base.layoutFootprints,
      reportMetadata: parsed.reportMetadata ?? base.reportMetadata,
    };
  } catch {
    return createInitialLabState();
  }
}

export function LabProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CondorLabState>(loadPersistedState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [state]);

  const updateBoardDimensions = (widthMm: number | null, heightMm: number | null, thicknessMm: number | null) => {
    const hasWidthAndHeight = widthMm !== null && widthMm > 0 && heightMm !== null && heightMm > 0;
    setState((prev) => ({
      ...prev,
      boardIdentity: {
        ...prev.boardIdentity,
        pcbDimensionsMm: {
          widthMm,
          heightMm,
          thicknessMm,
          status: hasWidthAndHeight ? 'confirmed' : 'unknown',
          notes: hasWidthAndHeight
            ? 'Dimensions saisies manuellement après mesure utilisateur.'
            : 'Aucune mesure au pied à coulisse effectuée. Saisissez les dimensions réelles mesurées hors tension.',
        },
      },
    }));
  };

  const updateBoardIdentityField: LabContextValue['updateBoardIdentityField'] = (key, value) => {
    setState((prev) => ({
      ...prev,
      boardIdentity: {
        ...prev.boardIdentity,
        [key]: {
          ...prev.boardIdentity[key],
          value,
        },
      },
    }));
  };

  const addAnnotation = (ann: Omit<PhotoAnnotation, 'id'>) => {
    const id = `ann-user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setState((prev) => ({
      ...prev,
      annotations: [...prev.annotations, { ...ann, id, userCreated: true }],
    }));
  };

  const deleteAnnotation = (id: string) => {
    setState((prev) => ({
      ...prev,
      annotations: prev.annotations.filter((a) => a.id !== id),
    }));
  };

  const updateComponent = (id: string, patch: Partial<PcbComponent>) => {
    setState((prev) => ({
      ...prev,
      components: prev.components.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const addComponent = (comp: Omit<PcbComponent, 'id'>) => {
    const id = `cmp-user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setState((prev) => ({
      ...prev,
      components: [...prev.components, { ...comp, id }],
    }));
  };

  const updateMcuPin = (pinNumber: number, patch: Partial<McuPinInfo>) => {
    setState((prev) => ({
      ...prev,
      mcuPins: prev.mcuPins.map((p) => (p.pinNumber === pinNumber ? { ...p, ...patch } : p)),
    }));
  };

  const addConnection = (conn: Omit<PcbConnection, 'id'>) => {
    const id = `conn-user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setState((prev) => ({
      ...prev,
      connections: [...prev.connections, { ...conn, id }],
    }));
  };

  const updateConnection = (id: string, patch: Partial<PcbConnection>) => {
    setState((prev) => ({
      ...prev,
      connections: prev.connections.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const deleteConnection = (id: string) => {
    setState((prev) => ({
      ...prev,
      connections: prev.connections.filter((c) => c.id !== id),
    }));
  };

  const setSchematicSymbols: LabContextValue['setSchematicSymbols'] = (updater) => {
    setState((prev) => ({
      ...prev,
      schematicSymbols: typeof updater === 'function' ? updater(prev.schematicSymbols) : updater,
    }));
  };

  const setSchematicWires: LabContextValue['setSchematicWires'] = (updater) => {
    setState((prev) => ({
      ...prev,
      schematicWires: typeof updater === 'function' ? updater(prev.schematicWires) : updater,
    }));
  };

  const setLayoutFootprints: LabContextValue['setLayoutFootprints'] = (updater) => {
    setState((prev) => ({
      ...prev,
      layoutFootprints: typeof updater === 'function' ? updater(prev.layoutFootprints) : updater,
    }));
  };

  const updateReportMetadata = (patch: Partial<ReportMetadata>) => {
    setState((prev) => ({
      ...prev,
      reportMetadata: { ...prev.reportMetadata, ...patch },
    }));
  };

  const importStateJson = (jsonText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonText) as CondorLabState;
      if (!parsed || !parsed.boardIdentity || !Array.isArray(parsed.components) || !Array.isArray(parsed.mcuPins)) {
        return { ok: false, error: 'Structure JSON invalide pour Condor PCB Lab.' };
      }
      setState(parsed);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Erreur de lecture JSON.' };
    }
  };

  const resetToBaseline = () => {
    setState(createInitialLabState());
  };

  return (
    <LabContext.Provider
      value={{
        state,
        updateBoardDimensions,
        updateBoardIdentityField,
        addAnnotation,
        deleteAnnotation,
        updateComponent,
        addComponent,
        updateMcuPin,
        addConnection,
        updateConnection,
        deleteConnection,
        setSchematicSymbols,
        setSchematicWires,
        setLayoutFootprints,
        updateReportMetadata,
        importStateJson,
        resetToBaseline,
      }}
    >
      {children}
    </LabContext.Provider>
  );
}

export function useLab(): LabContextValue {
  const ctx = useContext(LabContext);
  if (!ctx) throw new Error('useLab must be used inside LabProvider');
  return ctx;
}
