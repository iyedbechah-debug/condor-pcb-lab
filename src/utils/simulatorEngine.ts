export type WashState = 'REPOS' | 'REMPLISSAGE' | 'LAVAGE' | 'RINÇAGE' | 'ESSORAGE' | 'FIN' | 'ERREUR';

export type WashProgramId = 'COTON_40' | 'RAPIDE_30' | 'SYNTHETIQUE' | 'ESSORAGE_SEUL';

export interface WashProgramConfig {
  id: WashProgramId;
  label: string;
  targetTempC: number;
  targetLevelPct: number;
  washSeconds: number;
  rinseSeconds: number;
  spinSeconds: number;
  usePrewash: boolean;
  useBubble: boolean;
}

export const WASH_PROGRAMS: Record<WashProgramId, WashProgramConfig> = {
  COTON_40: {
    id: 'COTON_40',
    label: 'Coton 40°C + Bulles',
    targetTempC: 40,
    targetLevelPct: 70,
    washSeconds: 10,
    rinseSeconds: 6,
    spinSeconds: 6,
    usePrewash: true,
    useBubble: true,
  },
  RAPIDE_30: {
    id: 'RAPIDE_30',
    label: 'Rapide 30°C',
    targetTempC: 30,
    targetLevelPct: 55,
    washSeconds: 6,
    rinseSeconds: 4,
    spinSeconds: 4,
    usePrewash: false,
    useBubble: false,
  },
  SYNTHETIQUE: {
    id: 'SYNTHETIQUE',
    label: 'Synthétique 40°C',
    targetTempC: 40,
    targetLevelPct: 65,
    washSeconds: 8,
    rinseSeconds: 5,
    spinSeconds: 5,
    usePrewash: false,
    useBubble: true,
  },
  ESSORAGE_SEUL: {
    id: 'ESSORAGE_SEUL',
    label: 'Vidange + Essorage',
    targetTempC: 20,
    targetLevelPct: 0,
    washSeconds: 0,
    rinseSeconds: 0,
    spinSeconds: 6,
    usePrewash: false,
    useBubble: false,
  },
};

export interface SimulatorSensors {
  doorLocked: boolean;
  waterLevelPct: number;
  waterTempC: number;
  tachRpm: number;
  ntcFault: boolean;
}

export interface SimulatorOutputs {
  PRE: boolean;
  COLD: boolean;
  HOT: boolean;
  BUBBLE: boolean;
  PUMP: boolean;
  MOTOR: boolean;
  LOCK: boolean;
  HEATER: boolean;
}

export interface SimulatorState {
  phase: WashState;
  programId: WashProgramId;
  paused: boolean;
  phaseElapsedSec: number;
  rinseDrained: boolean;
  errorCode: string | null;
  displayText: string;
  motorDirection: 'STOP' | 'CW' | 'CCW' | 'SPIN';
  outputs: SimulatorOutputs;
}

export function createInitialSimulatorState(): SimulatorState {
  return {
    phase: 'REPOS',
    programId: 'COTON_40',
    paused: false,
    phaseElapsedSec: 0,
    rinseDrained: false,
    errorCode: null,
    displayText: 'OFF',
    motorDirection: 'STOP',
    outputs: {
      PRE: false,
      COLD: false,
      HOT: false,
      BUBBLE: false,
      PUMP: false,
      MOTOR: false,
      LOCK: false,
      HEATER: false,
    },
  };
}

function allOutputsOff(): SimulatorOutputs {
  return {
    PRE: false,
    COLD: false,
    HOT: false,
    BUBBLE: false,
    PUMP: false,
    MOTOR: false,
    LOCK: false,
    HEATER: false,
  };
}

function formatRemainingDisplay(remainingSec: number): string {
  const clamped = Math.max(0, Math.min(99, Math.ceil(remainingSec)));
  return `t${String(clamped).padStart(2, '0')}`;
}

export function stepSimulator(prev: SimulatorState, sensors: SimulatorSensors): SimulatorState {
  const prog = WASH_PROGRAMS[prev.programId];

  if (prev.phase === 'REPOS') {
    return {
      ...prev,
      outputs: allOutputsOff(),
      motorDirection: 'STOP',
      displayText: 'OFF',
    };
  }

  if (prev.phase === 'FIN') {
    return {
      ...prev,
      outputs: allOutputsOff(),
      motorDirection: 'STOP',
      displayText: 'End',
    };
  }

  if (prev.phase === 'ERREUR') {
    return {
      ...prev,
      outputs: allOutputsOff(),
      motorDirection: 'STOP',
      displayText: prev.errorCode ?? 'E01',
    };
  }

  if (prev.paused) {
    return {
      ...prev,
      outputs: { ...allOutputsOff(), LOCK: sensors.doorLocked },
      motorDirection: 'STOP',
      displayText: 'PAU',
    };
  }

  // Safety checks
  if (!sensors.doorLocked) {
    return {
      ...prev,
      phase: 'ERREUR',
      errorCode: 'E01',
      outputs: allOutputsOff(),
      motorDirection: 'STOP',
      displayText: 'E01',
    };
  }

  if (sensors.ntcFault) {
    return {
      ...prev,
      phase: 'ERREUR',
      errorCode: 'E02',
      outputs: allOutputsOff(),
      motorDirection: 'STOP',
      displayText: 'E02',
    };
  }

  const nextElapsed = prev.phaseElapsedSec + 1;

  if (prev.phase === 'REMPLISSAGE') {
    if (prog.id === 'ESSORAGE_SEUL') {
      return {
        ...prev,
        phase: 'ESSORAGE',
        phaseElapsedSec: 0,
        outputs: { ...allOutputsOff(), LOCK: true, PUMP: true, MOTOR: true },
        motorDirection: 'SPIN',
        displayText: formatRemainingDisplay(prog.spinSeconds),
      };
    }

    if (sensors.waterLevelPct >= prog.targetLevelPct || nextElapsed >= 12) {
      return {
        ...prev,
        phase: 'LAVAGE',
        phaseElapsedSec: 0,
        outputs: {
          ...allOutputsOff(),
          LOCK: true,
          MOTOR: true,
          BUBBLE: prog.useBubble,
          HEATER: sensors.waterTempC < prog.targetTempC,
        },
        motorDirection: 'CW',
        displayText: formatRemainingDisplay(prog.washSeconds + prog.rinseSeconds + prog.spinSeconds),
      };
    }

    return {
      ...prev,
      phaseElapsedSec: nextElapsed,
      outputs: {
        ...allOutputsOff(),
        LOCK: true,
        COLD: true,
        PRE: prog.usePrewash && nextElapsed <= 3,
      },
      motorDirection: 'STOP',
      displayText: formatRemainingDisplay(prog.washSeconds + prog.rinseSeconds + prog.spinSeconds + 3),
    };
  }

  if (prev.phase === 'LAVAGE') {
    if (nextElapsed >= prog.washSeconds) {
      return {
        ...prev,
        phase: 'RINÇAGE',
        phaseElapsedSec: 0,
        rinseDrained: false,
        outputs: { ...allOutputsOff(), LOCK: true, PUMP: true },
        motorDirection: 'STOP',
        displayText: formatRemainingDisplay(prog.rinseSeconds + prog.spinSeconds),
      };
    }

    const dir = nextElapsed % 4 < 2 ? 'CW' : 'CCW';
    return {
      ...prev,
      phaseElapsedSec: nextElapsed,
      outputs: {
        ...allOutputsOff(),
        LOCK: true,
        MOTOR: true,
        BUBBLE: prog.useBubble,
        HEATER: sensors.waterTempC < prog.targetTempC,
      },
      motorDirection: dir,
      displayText: formatRemainingDisplay(prog.washSeconds - nextElapsed + prog.rinseSeconds + prog.spinSeconds),
    };
  }

  if (prev.phase === 'RINÇAGE') {
    if (nextElapsed >= prog.rinseSeconds) {
      return {
        ...prev,
        phase: 'ESSORAGE',
        phaseElapsedSec: 0,
        outputs: { ...allOutputsOff(), LOCK: true, PUMP: true, MOTOR: true },
        motorDirection: 'SPIN',
        displayText: formatRemainingDisplay(prog.spinSeconds),
      };
    }

    const draining = nextElapsed <= Math.ceil(prog.rinseSeconds / 2);
    return {
      ...prev,
      phaseElapsedSec: nextElapsed,
      rinseDrained: !draining,
      outputs: {
        ...allOutputsOff(),
        LOCK: true,
        PUMP: draining,
        COLD: !draining && sensors.waterLevelPct < 45,
        MOTOR: !draining,
      },
      motorDirection: draining ? 'STOP' : 'CW',
      displayText: formatRemainingDisplay(prog.rinseSeconds - nextElapsed + prog.spinSeconds),
    };
  }

  if (prev.phase === 'ESSORAGE') {
    if (nextElapsed >= prog.spinSeconds) {
      return {
        ...prev,
        phase: 'FIN',
        phaseElapsedSec: 0,
        outputs: allOutputsOff(),
        motorDirection: 'STOP',
        displayText: 'End',
      };
    }
    return {
      ...prev,
      phaseElapsedSec: nextElapsed,
      outputs: {
        ...allOutputsOff(),
        LOCK: true,
        PUMP: true,
        MOTOR: true,
      },
      motorDirection: 'SPIN',
      displayText: formatRemainingDisplay(prog.spinSeconds - nextElapsed),
    };
  }

  return prev;
}

export function startSimulatorCycle(prev: SimulatorState, sensors: SimulatorSensors): SimulatorState {
  if (!sensors.doorLocked) {
    return {
      ...prev,
      phase: 'ERREUR',
      errorCode: 'E01',
      paused: false,
      outputs: allOutputsOff(),
      motorDirection: 'STOP',
      displayText: 'E01',
    };
  }
  if (prev.phase === 'REPOS' || prev.phase === 'FIN') {
    const prog = WASH_PROGRAMS[prev.programId];
    return {
      ...prev,
      phase: prog.id === 'ESSORAGE_SEUL' ? 'ESSORAGE' : 'REMPLISSAGE',
      paused: false,
      phaseElapsedSec: 0,
      rinseDrained: false,
      errorCode: null,
      outputs:
        prog.id === 'ESSORAGE_SEUL'
          ? { ...allOutputsOff(), LOCK: true, PUMP: true, MOTOR: true }
          : { ...allOutputsOff(), LOCK: true, COLD: true, PRE: prog.usePrewash },
      motorDirection: prog.id === 'ESSORAGE_SEUL' ? 'SPIN' : 'STOP',
      displayText: formatRemainingDisplay(prog.washSeconds + prog.rinseSeconds + prog.spinSeconds),
    };
  }
  if (prev.phase !== 'ERREUR') {
    return { ...prev, paused: !prev.paused };
  }
  return prev;
}
