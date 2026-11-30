import React, { useMemo, useState } from 'react';
import { Cpu, Info, Search } from 'lucide-react';
import { useLab } from '../context/LabContext';
import { MN101EF31GXW_SPECS } from '../data/mcuPins';
import { StatusBadge } from './StatusBadge';
import type { VerificationStatus } from '../types/pcb';

export const McuPinAnalyzer: React.FC = () => {
  const { state, updateMcuPin } = useLab();
  const [selectedPinNum, setSelectedPinNum] = useState<number>(55);
  const [filterText, setFilterText] = useState('');
  const [showDaewooOverlay, setShowDaewooOverlay] = useState(true);

  const selectedPin =
    state.mcuPins.find((p) => p.pinNumber === selectedPinNum) ?? state.mcuPins[0];

  const filteredPins = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return state.mcuPins;
    return state.mcuPins.filter(
      (p) =>
        String(p.pinNumber).includes(q) ||
        p.datasheetSymbol.toLowerCase().includes(q) ||
        (p.daewooRefFunction ?? '').toLowerCase().includes(q) ||
        p.condorObservedSignal.toLowerCase().includes(q) ||
        p.condorTestPoint.toLowerCase().includes(q),
    );
  }, [state.mcuPins, filterText]);

  const pinColor = (pinNum: number): string => {
    const p = state.mcuPins[pinNum - 1];
    if (!p) return '#334155';
    if (p.condorStatus === 'confirmed') return '#10b981';
    if (p.condorStatus === 'inferred' || (showDaewooOverlay && p.daewooRefFunction)) return '#f59e0b';
    if (p.datasheetStatus === 'confirmed') return '#38bdf8';
    return '#475569';
  };

  return (
    <div className="space-y-5">
      {/* Warning */}
      <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-100">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <p>
            <strong>Séparation des sources :</strong> Les broches en <span className="text-sky-300">bleu</span> proviennent
            de la documentation constructeur <strong>MN101E31 [1]</strong>. Les pistes jaunes issues du module{' '}
            <strong>Daewoo DWD-F1011 [2]</strong> sont fournies uniquement comme comparaison et ne doivent{' '}
            <strong>pas</strong> être considérées comme confirmées sur la carte Condor{' '}
            <code>SN:361430AB12</code> sans test de continuité.
          </p>
        </div>
      </div>

      {/* Main LQFP-80 Visualizer + Pin Inspector */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 xl:col-span-2">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-sky-400" />
              <h2 className="text-sm font-semibold text-slate-100">
                Boîtier LQFP-80 — Panasonic MN101EF31GXW (repère broche 1 en haut à gauche)
              </h2>
            </div>
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={showDaewooOverlay}
                onChange={(e) => setShowDaewooOverlay(e.target.checked)}
              />
              Afficher comparaison Daewoo [2]
            </label>
          </div>

          <div className="flex justify-center overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3">
            <svg viewBox="0 0 560 560" className="h-[460px] w-[460px] max-w-full">
              {/* PCB Triangle Marker at Pin 1 corner */}
              <polygon points="75,75 95,75 75,95" fill="#38bdf8" opacity="0.85" />
              <text x="64" y="68" fill="#38bdf8" fontSize="11" fontWeight="bold">
                Pin 1
              </text>

              {/* Package Body */}
              <rect
                x="110"
                y="110"
                width="340"
                height="340"
                rx="10"
                fill="#0f172a"
                stroke="#475569"
                strokeWidth="2"
              />
              {/* Pin 1 dimple circle */}
              <circle cx="132" cy="132" r="8" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />

              <text x="280" y="255" textAnchor="middle" fill="#e2e8f0" fontSize="15" fontWeight="bold">
                Panasonic
              </text>
              <text x="280" y="278" textAnchor="middle" fill="#38bdf8" fontSize="16" fontWeight="bold">
                MN101EF31GXW
              </text>
              <text x="280" y="300" textAnchor="middle" fill="#94a3b8" fontSize="12">
                Lot 311P30T5 · LQFP-80
              </text>
              <text x="280" y="324" textAnchor="middle" fill="#64748b" fontSize="11">
                Broche sélectionnée : #{selectedPin.pinNumber} ({selectedPin.datasheetSymbol})
              </text>

              {/* Left side: Pins 1..20 (top to bottom) */}
              {Array.from({ length: 20 }, (_, i) => {
                const pin = i + 1;
                const y = 124 + i * 16;
                const isSel = pin === selectedPinNum;
                return (
                  <g key={pin} onClick={() => setSelectedPinNum(pin)} className="cursor-pointer">
                    <rect
                      x="78"
                      y={y - 5}
                      width="32"
                      height="10"
                      rx="2"
                      fill={isSel ? '#ffffff' : pinColor(pin)}
                      stroke={isSel ? '#38bdf8' : 'none'}
                      strokeWidth="2"
                    />
                    <text
                      x="72"
                      y={y + 3}
                      textAnchor="end"
                      fill={isSel ? '#ffffff' : '#94a3b8'}
                      fontSize="9"
                      fontWeight={isSel ? 'bold' : 'normal'}
                    >
                      {pin}
                    </text>
                  </g>
                );
              })}

              {/* Bottom side: Pins 21..40 (left to right) */}
              {Array.from({ length: 20 }, (_, i) => {
                const pin = 21 + i;
                const x = 124 + i * 16;
                const isSel = pin === selectedPinNum;
                return (
                  <g key={pin} onClick={() => setSelectedPinNum(pin)} className="cursor-pointer">
                    <rect
                      x={x - 5}
                      y="450"
                      width="10"
                      height="32"
                      rx="2"
                      fill={isSel ? '#ffffff' : pinColor(pin)}
                      stroke={isSel ? '#38bdf8' : 'none'}
                      strokeWidth="2"
                    />
                    <text
                      x={x}
                      y="495"
                      textAnchor="middle"
                      fill={isSel ? '#ffffff' : '#94a3b8'}
                      fontSize="9"
                      fontWeight={isSel ? 'bold' : 'normal'}
                    >
                      {pin}
                    </text>
                  </g>
                );
              })}

              {/* Right side: Pins 41..60 (bottom to top) */}
              {Array.from({ length: 20 }, (_, i) => {
                const pin = 41 + i;
                const y = 428 - i * 16;
                const isSel = pin === selectedPinNum;
                return (
                  <g key={pin} onClick={() => setSelectedPinNum(pin)} className="cursor-pointer">
                    <rect
                      x="450"
                      y={y - 5}
                      width="32"
                      height="10"
                      rx="2"
                      fill={isSel ? '#ffffff' : pinColor(pin)}
                      stroke={isSel ? '#38bdf8' : 'none'}
                      strokeWidth="2"
                    />
                    <text
                      x="488"
                      y={y + 3}
                      textAnchor="start"
                      fill={isSel ? '#ffffff' : '#94a3b8'}
                      fontSize="9"
                      fontWeight={isSel ? 'bold' : 'normal'}
                    >
                      {pin}
                    </text>
                  </g>
                );
              })}

              {/* Top side: Pins 61..80 (right to left) */}
              {Array.from({ length: 20 }, (_, i) => {
                const pin = 61 + i;
                const x = 428 - i * 16;
                const isSel = pin === selectedPinNum;
                return (
                  <g key={pin} onClick={() => setSelectedPinNum(pin)} className="cursor-pointer">
                    <rect
                      x={x - 5}
                      y="78"
                      width="10"
                      height="32"
                      rx="2"
                      fill={isSel ? '#ffffff' : pinColor(pin)}
                      stroke={isSel ? '#38bdf8' : 'none'}
                      strokeWidth="2"
                    />
                    <text
                      x={x}
                      y="70"
                      textAnchor="middle"
                      fill={isSel ? '#ffffff' : '#94a3b8'}
                      fontSize="9"
                      fontWeight={isSel ? 'bold' : 'normal'}
                    >
                      {pin}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Confirmé sur Condor (tracé)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Hypothèse / Réf. Daewoo [2]
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-400" /> Datasheet MN101E31 [1]
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-600" /> Non détaillé / Inconnu
            </span>
          </div>
        </div>

        {/* Selected Pin Inspector */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-xs text-sky-400">Broche LQFP #{selectedPin.pinNumber}</p>
              <h3 className="text-base font-bold text-slate-100">{selectedPin.datasheetSymbol}</h3>
            </div>
            <StatusBadge status={selectedPin.condorStatus} />
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sky-300">Datasheet MN101E31 [1]</span>
                <StatusBadge status={selectedPin.datasheetStatus} compact />
              </div>
              <p className="text-slate-300">{selectedPin.datasheetFunction}</p>
            </div>

            {selectedPin.daewooRefFunction && (
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 space-y-1">
                <span className="font-semibold text-amber-300">Comparaison Daewoo DWD-F1011 [2]</span>
                <p className="text-amber-100/90">{selectedPin.daewooRefFunction}</p>
              </div>
            )}

            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 space-y-2">
              <span className="font-semibold text-slate-300">Relevé réel sur carte Condor SN:361430AB12</span>
              <label className="block text-[11px] text-slate-400">
                Signal tracé au multimètre :
                <input
                  value={selectedPin.condorObservedSignal}
                  onChange={(e) =>
                    updateMcuPin(selectedPin.pinNumber, { condorObservedSignal: e.target.value })
                  }
                  className="mt-1 w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-100"
                />
              </label>
              <label className="block text-[11px] text-slate-400">
                Point de test PCB associé (ex: T55, T79) :
                <input
                  value={selectedPin.condorTestPoint}
                  onChange={(e) =>
                    updateMcuPin(selectedPin.pinNumber, { condorTestPoint: e.target.value })
                  }
                  className="mt-1 w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-100"
                />
              </label>
              <label className="block text-[11px] text-slate-400">
                Statut Condor :
                <select
                  value={selectedPin.condorStatus}
                  onChange={(e) =>
                    updateMcuPin(selectedPin.pinNumber, {
                      condorStatus: e.target.value as VerificationStatus,
                    })
                  }
                  className="mt-1 w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-100"
                >
                  <option value="unknown">Inconnu / Non tracé</option>
                  <option value="inferred">Déduit / Hypothèse</option>
                  <option value="confirmed">Confirmé au multimètre</option>
                </select>
              </label>
              <label className="block text-[11px] text-slate-400">
                Notes :
                <textarea
                  rows={2}
                  value={selectedPin.measurementNotes}
                  onChange={(e) =>
                    updateMcuPin(selectedPin.pinNumber, { measurementNotes: e.target.value })
                  }
                  className="mt-1 w-full rounded border border-slate-700 bg-slate-900 p-2 text-xs text-slate-100"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Specs & Searchable 80-pin Table */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
          <h3 className="text-sm font-semibold text-slate-100">
            Spécifications documentaires MN101EF31G / famille MN101E31
          </h3>
          <div className="divide-y divide-slate-800 text-xs">
            {MN101EF31GXW_SPECS.map((s) => (
              <div key={s.parameter} className="flex items-start justify-between gap-3 py-2">
                <div>
                  <p className="font-medium text-slate-300">{s.parameter}</p>
                  <p className="text-slate-100">{s.value}</p>
                  <p className="text-[11px] text-slate-500">{s.source}</p>
                </div>
                <StatusBadge status={s.status} compact />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-100">Table des 80 broches</h3>
            <div className="relative w-56">
              <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                placeholder="Filtrer broche, SDA, T55..."
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 py-1 pr-2.5 pl-8 text-xs text-slate-100"
              />
            </div>
          </div>
          <div className="max-h-96 overflow-y-auto rounded-lg border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-950 text-slate-400">
                <tr>
                  <th className="px-2.5 py-2">#</th>
                  <th className="px-2.5 py-2">Datasheet</th>
                  <th className="px-2.5 py-2">Réf. Daewoo [2]</th>
                  <th className="px-2.5 py-2">Condor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredPins.map((p) => (
                  <tr
                    key={p.pinNumber}
                    onClick={() => setSelectedPinNum(p.pinNumber)}
                    className={`cursor-pointer ${
                      p.pinNumber === selectedPinNum ? 'bg-sky-500/15' : 'hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="px-2.5 py-1.5 font-mono text-sky-300">{p.pinNumber}</td>
                    <td className="px-2.5 py-1.5 text-slate-200">{p.datasheetSymbol}</td>
                    <td className="px-2.5 py-1.5 text-amber-200/80">{p.daewooRefFunction ?? '—'}</td>
                    <td className="px-2.5 py-1.5">
                      <StatusBadge status={p.condorStatus} compact />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
