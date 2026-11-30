import React, { useEffect, useState } from 'react';
import { AlertOctagon, Cpu, Play, Pause, RotateCcw, ShieldCheck } from 'lucide-react';
import {
  createInitialSimulatorState,
  startSimulatorCycle,
  stepSimulator,
  WASH_PROGRAMS,
  type SimulatorSensors,
  type SimulatorState,
  type WashProgramId,
} from '../utils/simulatorEngine';

const OUTPUT_LABELS: { key: keyof SimulatorState['outputs']; label: string; color: string }[] = [
  { key: 'PRE', label: 'PRE (Prélavage)', color: 'bg-sky-400' },
  { key: 'COLD', label: 'COLD (Eau froide)', color: 'bg-cyan-400' },
  { key: 'HOT', label: 'HOT (Eau chaude — opt)', color: 'bg-orange-400' },
  { key: 'BUBBLE', label: 'BUBBLE (Bulles)', color: 'bg-indigo-400' },
  { key: 'PUMP', label: 'PUMP (Pompe vidange)', color: 'bg-teal-400' },
  { key: 'MOTOR', label: 'MOTOR (Moteur)', color: 'bg-emerald-400' },
  { key: 'LOCK', label: 'LOCK (Verrou porte)', color: 'bg-amber-400' },
  { key: 'HEATER', label: 'HEATER (Chauffage)', color: 'bg-rose-500' },
];

export const WashingSimulator: React.FC = () => {
  const [sim, setSim] = useState<SimulatorState>(createInitialSimulatorState);
  const [sensors, setSensors] = useState<SimulatorSensors>({
    doorLocked: true,
    waterLevelPct: 0,
    waterTempC: 22,
    tachRpm: 0,
    ntcFault: false,
  });

  useEffect(() => {
    if (sim.phase === 'REPOS' || sim.phase === 'FIN' || sim.phase === 'ERREUR' || sim.paused) {
      return;
    }
    const timer = window.setInterval(() => {
      setSim((prev) => stepSimulator(prev, sensors));
      setSensors((s) => {
        let nextLevel = s.waterLevelPct;
        let nextTemp = s.waterTempC;
        let nextRpm = 0;
        if (sim.outputs.COLD || sim.outputs.PRE) nextLevel = Math.min(100, s.waterLevelPct + 12);
        if (sim.outputs.PUMP) nextLevel = Math.max(0, s.waterLevelPct - 18);
        if (sim.outputs.HEATER) nextTemp = Math.min(60, s.waterTempC + 3);
        if (sim.outputs.MOTOR) nextRpm = sim.motorDirection === 'SPIN' ? 1000 : 55;
        return { ...s, waterLevelPct: nextLevel, waterTempC: nextTemp, tachRpm: nextRpm };
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, [sim.phase, sim.paused, sim.outputs, sim.motorDirection, sensors]);

  const cycleProgram = () => {
    if (sim.phase !== 'REPOS' && sim.phase !== 'FIN') return;
    const keys = Object.keys(WASH_PROGRAMS) as WashProgramId[];
    const nextIdx = (keys.indexOf(sim.programId) + 1) % keys.length;
    setSim((prev) => ({ ...prev, programId: keys[nextIdx], phase: 'REPOS', displayText: 'OFF' }));
  };

  const handleReset = () => {
    setSim(createInitialSimulatorState());
    setSensors((s) => ({ ...s, waterLevelPct: 0, waterTempC: 22, tachRpm: 0, ntcFault: false }));
  };

  const currentProg = WASH_PROGRAMS[sim.programId];

  return (
    <div className="space-y-5">
      {/* Safety Perimeter Notice */}
      <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-xs text-emerald-100">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          <p>
            <strong>Question 5 — Maquette basse tension isolée :</strong> Ce simulateur reproduit la logique
            séquentielle (<code>REPOS → REMPLISSAGE → LAVAGE → RINÇAGE → ESSORAGE → FIN/ERREUR</code>) sur des
            voyants basse tension uniquement. Il ne modélise pas un firmware extrait ni ne commande de charges 230 V AC.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Front Panel (3-digit LED + 4 tactile buttons + drum animation) */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-100">Façade simulée (3 digits + 4 boutons)</h2>
            <span className="rounded-full border border-sky-500/40 bg-sky-500/15 px-2.5 py-0.5 font-mono text-xs text-sky-300">
              {sim.phase}
            </span>
          </div>

          {/* 7-segment display replica */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-700 bg-slate-950 p-5 shadow-inner">
            <div className="rounded-lg border border-slate-800 bg-black px-8 py-4 shadow-[0_0_25px_rgba(244,63,94,0.15)]">
              <span
                data-testid="sim-display"
                className="font-mono text-5xl font-bold tracking-[0.2em] text-rose-500 drop-shadow-[0_0_10px_rgba(244,63,94,0.75)]"
              >
                {sim.displayText}
              </span>
            </div>
            <p className="mt-3 text-xs text-slate-400">Programme : {currentProg.label}</p>
          </div>

          {/* 4 Tactile Buttons */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setSim((prev) => startSimulatorCycle(prev, sensors))}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              {sim.phase === 'REPOS' || sim.phase === 'FIN' || sim.paused ? (
                <Play className="h-4 w-4" />
              ) : (
                <Pause className="h-4 w-4" />
              )}
              {sim.phase === 'REPOS' || sim.phase === 'FIN'
                ? 'SW1 : Départ'
                : sim.paused
                  ? 'SW1 : Reprendre'
                  : 'SW1 : Pause'}
            </button>

            <button
              type="button"
              onClick={cycleProgram}
              disabled={sim.phase !== 'REPOS' && sim.phase !== 'FIN'}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-40"
            >
              SW2 : Programme
            </button>

            <button
              type="button"
              onClick={() => setSim((prev) => stepSimulator(prev, sensors))}
              disabled={sim.phase === 'REPOS' || sim.phase === 'FIN' || sim.phase === 'ERREUR'}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-40"
            >
              SW3 : Avancer pas (+1s)
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/25"
            >
              <RotateCcw className="h-3.5 w-3.5" /> SW4 : Reset
            </button>
          </div>

          {/* Drum Status */}
          <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs">
            <span className="text-slate-400">Tambour simulé :</span>
            <span className="font-mono font-semibold text-slate-100">
              {sim.motorDirection} ({sensors.tachRpm} tr/min)
            </span>
          </div>
        </div>

        {/* Simulated Sensor Inputs (Potentiometers & Faults) */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-100">Entrées simulées (capteurs basse tension)</h2>

          <label className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs">
            <span className="text-slate-200">Interrupteur verrou de porte (Lock_Check)</span>
            <input
              type="checkbox"
              checked={sensors.doorLocked}
              onChange={(e) => setSensors((s) => ({ ...s, doorLocked: e.target.checked }))}
              className="h-4 w-4"
            />
          </label>

          <label className="block rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs">
            <div className="mb-1.5 flex justify-between">
              <span className="text-slate-300">Potentiomètre Niveau d’eau (Pressostat)</span>
              <span className="font-mono text-sky-300">{sensors.waterLevelPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={sensors.waterLevelPct}
              onChange={(e) => setSensors((s) => ({ ...s, waterLevelPct: Number(e.target.value) }))}
              className="w-full"
            />
          </label>

          <label className="block rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs">
            <div className="mb-1.5 flex justify-between">
              <span className="text-slate-300">Potentiomètre Sonde NTC (Température)</span>
              <span className="font-mono text-orange-300">{sensors.waterTempC} °C</span>
            </div>
            <input
              type="range"
              min={10}
              max={90}
              value={sensors.waterTempC}
              onChange={(e) => setSensors((s) => ({ ...s, waterTempC: Number(e.target.value) }))}
              className="w-full"
            />
          </label>

          <label className="flex items-center justify-between rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs">
            <span className="inline-flex items-center gap-1.5 text-rose-200">
              <AlertOctagon className="h-4 w-4 text-rose-400" />
              Injecter défaut sonde NTC (Erreur E02)
            </span>
            <input
              type="checkbox"
              checked={sensors.ntcFault}
              onChange={(e) => setSensors((s) => ({ ...s, ntcFault: e.target.checked }))}
              className="h-4 w-4"
            />
          </label>
        </div>

        {/* Low-Voltage Output LEDs + Hardware Equivalence */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-100">Sorties LED basse tension simulées</h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {OUTPUT_LABELS.map((item) => {
              const active = sim.outputs[item.key];
              return (
                <div
                  key={item.key}
                  className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs transition ${
                    active
                      ? 'border-slate-600 bg-slate-800 text-slate-100'
                      : 'border-slate-800/80 bg-slate-950 text-slate-500'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`h-3 w-3 rounded-full transition ${
                      active ? `${item.color} shadow-[0_0_10px_currentColor]` : 'bg-slate-800'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-[11px] text-slate-400 space-y-1">
            <p className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
              <Cpu className="h-3.5 w-3.5 text-sky-400" /> Équivalent matériel (Question 5)
            </p>
            <p>MCU : Arduino Nano/Uno ou STM32 Nucleo (USB 5 V isolé).</p>
            <p>Afficheur 7 seg. + boutons + potentiomètres NTC/niveau + 8 LEDs de sortie.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
