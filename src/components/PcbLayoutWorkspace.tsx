import React, { useRef, useState } from 'react';
import { AlertTriangle, Layers, Plus, Ruler, Trash2 } from 'lucide-react';
import { useLab } from '../context/LabContext';
import { StatusBadge, STATUS_META } from './StatusBadge';
import type { LayoutFootprint, VerificationStatus } from '../types/pcb';

export const PcbLayoutWorkspace: React.FC = () => {
  const { state, setLayoutFootprints, updateBoardDimensions } = useLab();
  const [showTop, setShowTop] = useState(true);
  const [showBottom, setShowBottom] = useState(true);
  const [showIsolationZone, setShowIsolationZone] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(
    state.layoutFootprints[0]?.id ?? null,
  );

  const dims = state.boardIdentity.pcbDimensionsMm;
  const hasDims =
    dims.widthMm !== null && dims.widthMm > 0 && dims.heightMm !== null && dims.heightMm > 0;

  const [wInput, setWInput] = useState(dims.widthMm ? String(dims.widthMm) : '');
  const [hInput, setHInput] = useState(dims.heightMm ? String(dims.heightMm) : '');

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragState = useRef<{ id: string; offsetX: number; offsetY: number } | null>(null);

  const selected = state.layoutFootprints.find((f) => f.id === selectedId) ?? null;

  const visibleFootprints = state.layoutFootprints.filter((f) =>
    f.layer === 'top' ? showTop : showBottom,
  );

  const toPct = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { xPct: 50, yPct: 50 };
    const rect = svg.getBoundingClientRect();
    return {
      xPct: ((clientX - rect.left) / rect.width) * 100,
      yPct: ((clientY - rect.top) / rect.height) * 100,
    };
  };

  const handleFpMouseDown = (e: React.MouseEvent, fp: LayoutFootprint) => {
    e.stopPropagation();
    setSelectedId(fp.id);
    const pt = toPct(e.clientX, e.clientY);
    dragState.current = { id: fp.id, offsetX: fp.xPct - pt.xPct, offsetY: fp.yPct - pt.yPct };
  };

  const handleSvgMove = (e: React.MouseEvent) => {
    if (!dragState.current) return;
    const pt = toPct(e.clientX, e.clientY);
    const { id, offsetX, offsetY } = dragState.current;
    const nx = Math.max(1, Math.min(94, Number((pt.xPct + offsetX).toFixed(1))));
    const ny = Math.max(2, Math.min(90, Number((pt.yPct + offsetY).toFixed(1))));
    setLayoutFootprints((prev) =>
      prev.map((f) => (f.id === id ? { ...f, xPct: nx, yPct: ny } : f)),
    );
  };

  const handleSvgUp = () => {
    dragState.current = null;
  };

  const handleAddFootprint = () => {
    const id = `fp-user-${Date.now()}`;
    setLayoutFootprints((prev) => [
      ...prev,
      {
        id,
        ref: `U${prev.length + 1}`,
        label: 'Nouvelle empreinte',
        layer: 'bottom',
        xPct: 45,
        yPct: 45,
        wPct: 6,
        hPct: 12,
        rotationDeg: 0,
        footprintName: 'Custom_Footprint',
        status: 'unknown',
        zone: 'À préciser',
      },
    ]);
    setSelectedId(id);
  };

  return (
    <div className="space-y-4">
      {/* Dimension Epistemological Banner */}
      <div
        className={`rounded-xl border p-3.5 text-xs ${
          hasDims
            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
            : 'border-rose-500/40 bg-rose-500/10 text-rose-100'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            {hasDims ? (
              <Ruler className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            )}
            <div>
              <p className="font-semibold">
                {hasDims
                  ? `Dimensions mesurées par l’utilisateur : ${dims.widthMm} mm × ${dims.heightMm} mm`
                  : 'Dimensions réelles du PCB INCONNUES (grille en coordonnées relatives % uniquement)'}
              </p>
              <p className="opacity-85">
                {hasDims
                  ? 'Le contour et l’export KiCad utilisent vos cotes mesurées.'
                  : 'Aucune cote en millimètres n’est inventée. Mesurez la carte hors tension au pied à coulisse pour calibrer ce plan.'}
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const w = Number(wInput);
              const h = Number(hInput);
              updateBoardDimensions(
                w > 0 ? w : null,
                h > 0 ? h : null,
                dims.thicknessMm,
              );
            }}
            className="flex items-center gap-1.5"
          >
            <input
              type="number"
              step="0.1"
              placeholder="L (mm)"
              value={wInput}
              onChange={(e) => setWInput(e.target.value)}
              className="w-20 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-100"
            />
            <span>×</span>
            <input
              type="number"
              step="0.1"
              placeholder="H (mm)"
              value={hInput}
              onChange={(e) => setHInput(e.target.value)}
              className="w-20 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-100"
            />
            <button
              type="submit"
              className="rounded bg-sky-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-sky-500"
            >
              Calibrer
            </button>
          </form>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-300">
            <Layers className="h-4 w-4 text-sky-400" /> Couches :
          </span>
          <label className="inline-flex items-center gap-1.5 text-amber-300">
            <input type="checkbox" checked={showTop} onChange={(e) => setShowTop(e.target.checked)} />
            Face Composants (Top)
          </label>
          <label className="inline-flex items-center gap-1.5 text-emerald-300">
            <input
              type="checkbox"
              checked={showBottom}
              onChange={(e) => setShowBottom(e.target.checked)}
            />
            Face Commande / Cuivre (Bottom)
          </label>
          <label className="inline-flex items-center gap-1.5 text-rose-300">
            <input
              type="checkbox"
              checked={showIsolationZone}
              onChange={(e) => setShowIsolationZone(e.target.checked)}
            />
            Séparation Commande / Puissance
          </label>
        </div>
        <button
          type="button"
          onClick={handleAddFootprint}
          className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 font-semibold text-white hover:bg-sky-500"
        >
          <Plus className="h-3.5 w-3.5" /> Ajouter empreinte
        </button>
      </div>

      {/* Board Floorplan Canvas + Inspector */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 xl:col-span-2">
          <svg
            ref={svgRef}
            viewBox="0 0 1000 340"
            onMouseMove={handleSvgMove}
            onMouseUp={handleSvgUp}
            onMouseLeave={handleSvgUp}
            className="w-full select-none rounded-lg border border-slate-800 bg-slate-900"
          >
            {/* Board substrate visual */}
            <rect
              x="10"
              y="10"
              width="980"
              height="320"
              rx="8"
              fill={showBottom && !showTop ? '#064e3b' : '#452b17'}
              fillOpacity="0.45"
              stroke="#eab308"
              strokeWidth="2"
            />
            <text x="500" y="26" textAnchor="middle" fill="#fde68a" fontSize="11" fontFamily="monospace">
              SN:361430AB12. M&apos;s 5TH STANDBY V1.1 121112 {hasDims ? `(${dims.widthMm} × ${dims.heightMm} mm)` : '(Échelle relative % — cotes mm non mesurées)'}
            </text>

            {/* Power / Control Isolation Zone */}
            {showIsolationZone && (
              <>
                <line
                  x1="690"
                  y1="30"
                  x2="690"
                  y2="320"
                  stroke="#f43f5e"
                  strokeWidth="2"
                  strokeDasharray="8 5"
                />
                <text x="698" y="46" fill="#fda4af" fontSize="10" fontWeight="bold">
                  ZONE PUISSANCE / SECTEUR (isolement à vérifier)
                </text>
              </>
            )}

            {/* Footprints */}
            {visibleFootprints.map((fp) => {
              const x = (fp.xPct / 100) * 980 + 10;
              const y = (fp.yPct / 100) * 320 + 10;
              const w = (fp.wPct / 100) * 980;
              const h = (fp.hPct / 100) * 320;
              const isSel = fp.id === selectedId;
              const layerColor = fp.layer === 'top' ? '#f59e0b' : '#10b981';
              const cx = x + w / 2;
              const cy = y + h / 2;

              return (
                <g
                  key={fp.id}
                  onMouseDown={(e) => handleFpMouseDown(e, fp)}
                  transform={`rotate(${fp.rotationDeg} ${cx} ${cy})`}
                  className="cursor-move"
                >
                  <rect
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    rx="4"
                    fill={layerColor}
                    fillOpacity={fp.layer === 'top' ? 0.22 : 0.28}
                    stroke={isSel ? '#ffffff' : layerColor}
                    strokeWidth={isSel ? 2.5 : 1.5}
                    strokeDasharray={fp.status === 'unknown' ? '4 3' : undefined}
                  />
                  <text
                    x={cx}
                    y={cy - 2}
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="10"
                    fontWeight="bold"
                  >
                    {fp.ref}
                  </text>
                  <text x={cx} y={cy + 10} textAnchor="middle" fill="#cbd5e1" fontSize="8">
                    {fp.label.slice(0, 14)}
                  </text>
                </g>
              );
            })}
          </svg>
          <p className="mt-2 text-[11px] text-slate-400">
            Astuce : Faites glisser les empreintes pour ajuster leur position relative sur la carte (synchronisé avec l’export KiCad <code>.kicad_pcb</code>).
          </p>
        </div>

        {/* Selected Footprint Editor */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
          {selected ? (
            <>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono text-xs text-sky-400">{selected.ref}</p>
                  <h3 className="text-sm font-bold text-slate-100">{selected.label}</h3>
                </div>
                <StatusBadge status={selected.status} compact />
              </div>

              <div className="space-y-2 text-xs">
                <label className="block text-slate-400">
                  Empreinte :
                  <input
                    value={selected.footprintName}
                    onChange={(e) =>
                      setLayoutFootprints((prev) =>
                        prev.map((f) =>
                          f.id === selected.id ? { ...f, footprintName: e.target.value } : f,
                        ),
                      )
                    }
                    className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-slate-100"
                  />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-slate-400">
                    Face :
                    <select
                      value={selected.layer}
                      onChange={(e) =>
                        setLayoutFootprints((prev) =>
                          prev.map((f) =>
                            f.id === selected.id
                              ? { ...f, layer: e.target.value as 'top' | 'bottom' }
                              : f,
                          ),
                        )
                      }
                      className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-slate-100"
                    >
                      <option value="top">Top (Composants)</option>
                      <option value="bottom">Bottom (Commande)</option>
                    </select>
                  </label>
                  <label className="text-slate-400">
                    Statut :
                    <select
                      value={selected.status}
                      onChange={(e) =>
                        setLayoutFootprints((prev) =>
                          prev.map((f) =>
                            f.id === selected.id
                              ? { ...f, status: e.target.value as VerificationStatus }
                              : f,
                          ),
                        )
                      }
                      className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-slate-100"
                    >
                      <option value="confirmed">Confirmé</option>
                      <option value="inferred">Déduit</option>
                      <option value="unknown">Inconnu</option>
                    </select>
                  </label>
                </div>
                <p className="font-mono text-[11px] text-slate-400">
                  Position relative : X={selected.xPct}% · Y={selected.yPct}% · Rot={selected.rotationDeg}°
                </p>
                {hasDims && dims.widthMm && dims.heightMm && (
                  <p className="font-mono text-[11px] text-emerald-300">
                    Position estimée sur carte : {((selected.xPct / 100) * dims.widthMm).toFixed(1)} mm ×{' '}
                    {((selected.yPct / 100) * dims.heightMm).toFixed(1)} mm
                  </p>
                )}
                <p className="text-[11px] text-slate-500">
                  Zone : {selected.zone} · Statut : {STATUS_META[selected.status].label}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setLayoutFootprints((prev) => prev.filter((f) => f.id !== selected.id));
                    setSelectedId(null);
                  }}
                  className="inline-flex items-center gap-1 text-rose-400 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Supprimer empreinte
                </button>
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-400">Sélectionnez une empreinte sur le plan PCB.</p>
          )}
        </div>
      </div>
    </div>
  );
};
