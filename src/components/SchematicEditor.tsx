import React, { useRef, useState } from 'react';
import { GitCommitHorizontal, Plus, Trash2, Unlink } from 'lucide-react';
import { useLab } from '../context/LabContext';
import { StatusBadge } from './StatusBadge';
import type { SchematicSymbol, VerificationStatus } from '../types/pcb';

const STATUS_STROKE: Record<VerificationStatus, string> = {
  confirmed: '#34d399',
  inferred: '#fbbf24',
  unknown: '#fb7185',
};

export const SchematicEditor: React.FC = () => {
  const { state, setSchematicSymbols, setSchematicWires } = useLab();
  const [selectedSymbolId, setSelectedSymbolId] = useState<string | null>(
    state.schematicSymbols[0]?.id ?? null,
  );
  const [wireStartSymId, setWireStartSymId] = useState<string | null>(null);
  const [wireMode, setWireMode] = useState(false);
  const [newWireStatus, setNewWireStatus] = useState<VerificationStatus>('inferred');
  const [newWireNet, setNewWireNet] = useState('NET_NEW');

  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingSym = useRef<{ id: string; offsetX: number; offsetY: number } | null>(null);

  const selectedSymbol = state.schematicSymbols.find((s) => s.id === selectedSymbolId) ?? null;

  const toSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 100, y: 100 };
    const rect = svg.getBoundingClientRect();
    return {
      x: Math.round(((clientX - rect.left) / rect.width) * 1060),
      y: Math.round(((clientY - rect.top) / rect.height) * 580),
    };
  };

  const handleSymbolMouseDown = (e: React.MouseEvent, sym: SchematicSymbol) => {
    e.stopPropagation();
    if (wireMode) {
      if (!wireStartSymId) {
        setWireStartSymId(sym.id);
      } else if (wireStartSymId !== sym.id) {
        const fromSym = state.schematicSymbols.find((s) => s.id === wireStartSymId);
        if (fromSym) {
          setSchematicWires((prev) => [
            ...prev,
            {
              id: `wire-${Date.now()}`,
              fromSymbolId: fromSym.id,
              fromPin: fromSym.pins[0] ?? 'OUT',
              toSymbolId: sym.id,
              toPin: sym.pins[0] ?? 'IN',
              netName: newWireNet.trim() || `${fromSym.ref}_TO_${sym.ref}`,
              status: newWireStatus,
              notes: 'Ajouté dans l’éditeur de schéma',
            },
          ]);
        }
        setWireStartSymId(null);
        setWireMode(false);
      }
      return;
    }

    setSelectedSymbolId(sym.id);
    const pt = toSvgCoords(e.clientX, e.clientY);
    draggingSym.current = { id: sym.id, offsetX: sym.x - pt.x, offsetY: sym.y - pt.y };
  };

  const handleSvgMouseMove = (e: React.MouseEvent) => {
    if (!draggingSym.current) return;
    const pt = toSvgCoords(e.clientX, e.clientY);
    const { id, offsetX, offsetY } = draggingSym.current;
    const nx = Math.max(70, Math.min(990, Math.round((pt.x + offsetX) / 10) * 10));
    const ny = Math.max(45, Math.min(535, Math.round((pt.y + offsetY) / 10) * 10));
    setSchematicSymbols((prev) => prev.map((s) => (s.id === id ? { ...s, x: nx, y: ny } : s)));
  };

  const handleSvgMouseUp = () => {
    draggingSym.current = null;
  };

  const handleAddSymbol = (kind: SchematicSymbol['kind']) => {
    const count = state.schematicSymbols.length + 1;
    const refPrefix =
      kind === 'resistor' ? 'R' : kind === 'capacitor' ? 'C' : kind === 'relay' ? 'RY' : kind === 'triac' ? 'TRC' : 'U';
    const id = `sym-${Date.now()}`;
    setSchematicSymbols((prev) => [
      ...prev,
      {
        id,
        ref: `${refPrefix}${count}`,
        label: `Nouveau ${kind}`,
        kind,
        x: 260 + (count % 4) * 90,
        y: 120 + (count % 3) * 80,
        status: 'unknown',
        value: 'Valeur à mesurer',
        pins: ['1', '2'],
      },
    ]);
    setSelectedSymbolId(id);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/70 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleAddSymbol('resistor')}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
          >
            <Plus className="h-3.5 w-3.5" /> Résistance
          </button>
          <button
            type="button"
            onClick={() => handleAddSymbol('triac')}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
          >
            <Plus className="h-3.5 w-3.5" /> Triac
          </button>
          <button
            type="button"
            onClick={() => handleAddSymbol('connector')}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
          >
            <Plus className="h-3.5 w-3.5" /> Connecteur
          </button>
          <button
            type="button"
            onClick={() => handleAddSymbol('ic')}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
          >
            <Plus className="h-3.5 w-3.5" /> CI
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            value={newWireNet}
            onChange={(e) => setNewWireNet(e.target.value)}
            placeholder="Nom net..."
            className="w-32 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-100"
          />
          <select
            value={newWireStatus}
            onChange={(e) => setNewWireStatus(e.target.value as VerificationStatus)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200"
          >
            <option value="confirmed">Fil : Confirmé</option>
            <option value="inferred">Fil : Déduit</option>
            <option value="unknown">Fil : Inconnu</option>
          </select>
          <button
            type="button"
            onClick={() => {
              setWireMode((v) => !v);
              setWireStartSymId(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              wireMode
                ? 'bg-amber-500 text-slate-950'
                : 'bg-sky-600 text-white hover:bg-sky-500'
            }`}
          >
            <GitCommitHorizontal className="h-3.5 w-3.5" />
            {wireMode
              ? wireStartSymId
                ? 'Cliquez bloc cible…'
                : 'Cliquez bloc source…'
              : 'Relier deux blocs'}
          </button>
        </div>
      </div>

      {/* Canvas + Inspector */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950 xl:col-span-2">
          <svg
            ref={svgRef}
            viewBox="0 0 1060 580"
            onMouseMove={handleSvgMouseMove}
            onMouseUp={handleSvgMouseUp}
            onMouseLeave={handleSvgMouseUp}
            className="h-[520px] w-full select-none"
          >
            <defs>
              <pattern id="sch-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.8" />
              </pattern>
            </defs>
            <rect width="1060" height="580" fill="url(#sch-grid)" />

            {/* Wires */}
            {state.schematicWires.map((w) => {
              const from = state.schematicSymbols.find((s) => s.id === w.fromSymbolId);
              const to = state.schematicSymbols.find((s) => s.id === w.toSymbolId);
              if (!from || !to) return null;
              const midX = (from.x + to.x) / 2;
              const midY = (from.y + to.y) / 2;
              const color = STATUS_STROKE[w.status];
              return (
                <g key={w.id}>
                  <path
                    d={`M ${from.x} ${from.y} L ${midX} ${from.y} L ${midX} ${to.y} L ${to.x} ${to.y}`}
                    fill="none"
                    stroke={color}
                    strokeWidth="2.2"
                    strokeDasharray={w.status === 'confirmed' ? undefined : '6 4'}
                  />
                  <rect
                    x={midX - 58}
                    y={midY - 10}
                    width="116"
                    height="18"
                    rx="4"
                    fill="#020617"
                    stroke={color}
                    strokeWidth="0.8"
                  />
                  <text x={midX} y={midY + 3} textAnchor="middle" fill={color} fontSize="9" fontFamily="monospace">
                    {w.netName.slice(0, 18)}
                  </text>
                </g>
              );
            })}

            {/* Symbols */}
            {state.schematicSymbols.map((sym) => {
              const isSel = sym.id === selectedSymbolId || sym.id === wireStartSymId;
              const stroke = STATUS_STROKE[sym.status];
              return (
                <g
                  key={sym.id}
                  transform={`translate(${sym.x}, ${sym.y})`}
                  onMouseDown={(e) => handleSymbolMouseDown(e, sym)}
                  className="cursor-move"
                >
                  <rect
                    x="-68"
                    y="-32"
                    width="136"
                    height="64"
                    rx="8"
                    fill="#0f172a"
                    stroke={isSel ? '#ffffff' : stroke}
                    strokeWidth={isSel ? '2.5' : '1.8'}
                  />
                  <text x="0" y="-12" textAnchor="middle" fill={stroke} fontSize="11" fontWeight="bold">
                    {sym.ref}
                  </text>
                  <text x="0" y="5" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="600">
                    {sym.label.slice(0, 20)}
                  </text>
                  <text x="0" y="21" textAnchor="middle" fill="#94a3b8" fontSize="9">
                    {sym.value.slice(0, 22)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right Panel: Selected Symbol & Wires */}
        <div className="space-y-4">
          {selectedSymbol && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-100">Bloc sélectionné : {selectedSymbol.ref}</h3>
                <StatusBadge status={selectedSymbol.status} compact />
              </div>
              <label className="block text-xs text-slate-400">
                Libellé :
                <input
                  value={selectedSymbol.label}
                  onChange={(e) =>
                    setSchematicSymbols((prev) =>
                      prev.map((s) => (s.id === selectedSymbol.id ? { ...s, label: e.target.value } : s)),
                    )
                  }
                  className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-100"
                />
              </label>
              <label className="block text-xs text-slate-400">
                Valeur / remarque :
                <input
                  value={selectedSymbol.value}
                  onChange={(e) =>
                    setSchematicSymbols((prev) =>
                      prev.map((s) => (s.id === selectedSymbol.id ? { ...s, value: e.target.value } : s)),
                    )
                  }
                  className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-100"
                />
              </label>
              <label className="block text-xs text-slate-400">
                Statut :
                <select
                  value={selectedSymbol.status}
                  onChange={(e) =>
                    setSchematicSymbols((prev) =>
                      prev.map((s) =>
                        s.id === selectedSymbol.id
                          ? { ...s, status: e.target.value as VerificationStatus }
                          : s,
                      ),
                    )
                  }
                  className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-100"
                >
                  <option value="confirmed">Confirmé</option>
                  <option value="inferred">Déduit / Hypothèse</option>
                  <option value="unknown">Inconnu</option>
                </select>
              </label>
              <button
                type="button"
                onClick={() => {
                  setSchematicSymbols((prev) => prev.filter((s) => s.id !== selectedSymbol.id));
                  setSchematicWires((prev) =>
                    prev.filter(
                      (w) => w.fromSymbolId !== selectedSymbol.id && w.toSymbolId !== selectedSymbol.id,
                    ),
                  );
                  setSelectedSymbolId(null);
                }}
                className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" /> Supprimer bloc
              </button>
            </div>
          )}

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
            <h3 className="text-sm font-semibold text-slate-200">
              Liaisons du schéma ({state.schematicWires.length})
            </h3>
            <div className="max-h-60 space-y-1.5 overflow-y-auto pr-1">
              {state.schematicWires.map((w) => (
                <div
                  key={w.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono text-slate-200">{w.netName}</p>
                    <StatusBadge status={w.status} compact className="mt-1" />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSchematicWires((prev) => prev.filter((x) => x.id !== w.id))
                    }
                    className="rounded p-1 text-slate-500 hover:bg-rose-500/15 hover:text-rose-400"
                    title="Supprimer liaison"
                  >
                    <Unlink className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
