import React, { useMemo, useState } from 'react';
import { Cable, Plus, Trash2 } from 'lucide-react';
import { useLab } from '../context/LabContext';
import { StatusBadge } from './StatusBadge';
import type { PcbConnection, VerificationStatus } from '../types/pcb';

const SUBSYSTEM_LABELS: Record<PcbConnection['subsystem'], string> = {
  power: 'Alimentation',
  ui: 'Interface (Affichage / Boutons)',
  valves_pump: 'Vannes / Pompe / Verrou',
  motor_heater: 'Moteur / Chauffage / Relais',
  sensors: 'Capteurs / Retours',
  mcu_service: 'MCU / Bus / Pull-up',
  unknown: 'Non classé',
};

export const ConnectionMapper: React.FC = () => {
  const { state, addConnection, updateConnection, deleteConnection } = useLab();
  const [subsystemFilter, setSubsystemFilter] = useState<PcbConnection['subsystem'] | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<VerificationStatus | 'all'>('all');
  const [showAdd, setShowAdd] = useState(false);

  const [draft, setDraft] = useState<Omit<PcbConnection, 'id'>>({
    netName: '',
    fromNode: '',
    toNode: '',
    subsystem: 'mcu_service',
    signalType: 'digital_out',
    status: 'confirmed',
    evidence: 'Test de continuité au multimètre hors tension',
    continuityOhms: '0.2 Ω',
    notes: '',
  });

  const filtered = useMemo(() => {
    return state.connections.filter((c) => {
      if (subsystemFilter !== 'all' && c.subsystem !== subsystemFilter) return false;
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      return true;
    });
  }, [state.connections, subsystemFilter, statusFilter]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.netName.trim() || !draft.fromNode.trim() || !draft.toNode.trim()) return;
    addConnection({
      ...draft,
      netName: draft.netName.trim().toUpperCase().replace(/\s+/g, '_'),
      fromNode: draft.fromNode.trim(),
      toNode: draft.toNode.trim(),
    });
    setShowAdd(false);
    setDraft((d) => ({ ...d, netName: '', fromNode: '', toNode: '', notes: '' }));
  };

  return (
    <div className="space-y-5">
      {/* WF2 Silkscreen Reference Banner */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cable className="h-4 w-4 text-sky-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              Légende sérigraphiée relevée sur le connecteur WF2 (8 broches)
            </h2>
          </div>
          <StatusBadge status="confirmed" compact />
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4 lg:grid-cols-8">
          {[
            { pin: '1', label: '1-Hot', st: 'confirmed' as const },
            { pin: '2', label: '2-Cold', st: 'confirmed' as const },
            { pin: '3', label: '3-Pre_Pump?', st: 'inferred' as const },
            { pin: '4', label: '4-Illisible', st: 'unknown' as const },
            { pin: '5', label: '5-Lock_Check', st: 'confirmed' as const },
            { pin: '6', label: '6-NC', st: 'confirmed' as const },
            { pin: '7', label: '7-PUMP', st: 'confirmed' as const },
            { pin: '8', label: '8-Door_lock', st: 'confirmed' as const },
          ].map((item) => (
            <div key={item.pin} className="rounded-lg border border-slate-800 bg-slate-950 p-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-slate-400">Pin {item.pin}</span>
                <span
                  className={`h-2 w-2 rounded-full ${
                    item.st === 'confirmed'
                      ? 'bg-emerald-400'
                      : item.st === 'inferred'
                        ? 'bg-amber-400'
                        : 'bg-rose-400'
                  }`}
                />
              </div>
              <p className="mt-1 font-mono text-xs font-semibold text-slate-100">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/70 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={subsystemFilter}
            onChange={(e) => setSubsystemFilter(e.target.value as PcbConnection['subsystem'] | 'all')}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200"
          >
            <option value="all">Tous sous-systèmes</option>
            {Object.entries(SUBSYSTEM_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as VerificationStatus | 'all')}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200"
          >
            <option value="all">Tous statuts</option>
            <option value="confirmed">Confirmées</option>
            <option value="inferred">Déduites / Hypothèses</option>
            <option value="unknown">Inconnues</option>
          </select>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
        >
          <Plus className="h-3.5 w-3.5" />
          Enregistrer une continuité
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="grid grid-cols-1 gap-3 rounded-xl border border-sky-500/40 bg-sky-500/10 p-4 sm:grid-cols-3"
        >
          <input
            required
            placeholder="Nom du Net (ex: IC1_PIN55_T55)"
            value={draft.netName}
            onChange={(e) => setDraft((d) => ({ ...d, netName: e.target.value }))}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
          />
          <input
            required
            placeholder="Origine (ex: IC1.55 / T55)"
            value={draft.fromNode}
            onChange={(e) => setDraft((d) => ({ ...d, fromNode: e.target.value }))}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
          />
          <input
            required
            placeholder="Destination (ex: R41 broche 1)"
            value={draft.toNode}
            onChange={(e) => setDraft((d) => ({ ...d, toNode: e.target.value }))}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
          />
          <select
            value={draft.subsystem}
            onChange={(e) =>
              setDraft((d) => ({ ...d, subsystem: e.target.value as PcbConnection['subsystem'] }))
            }
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
          >
            {Object.entries(SUBSYSTEM_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <select
            value={draft.status}
            onChange={(e) =>
              setDraft((d) => ({ ...d, status: e.target.value as VerificationStatus }))
            }
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
          >
            <option value="confirmed">Confirmé (mesuré)</option>
            <option value="inferred">Déduit / Hypothèse</option>
            <option value="unknown">Inconnu</option>
          </select>
          <input
            placeholder="Résistance mesurée (ex: 0.3 Ω)"
            value={draft.continuityOhms}
            onChange={(e) => setDraft((d) => ({ ...d, continuityOhms: e.target.value }))}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
          />
          <div className="flex gap-2 sm:col-span-3">
            <button
              type="submit"
              className="rounded-lg bg-sky-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
            >
              Ajouter liaison
            </button>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-1.5 text-xs text-slate-300"
            >
              Annuler
            </button>
          </div>
        </form>
      )}

      {/* Visual Connectivity Graph + Editable Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <h3 className="mb-3 text-sm font-semibold text-slate-200">
          Carte de liaisons ({filtered.length} affichée(s))
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-950/70 text-slate-400">
              <tr>
                <th className="px-3 py-2">Net</th>
                <th className="px-3 py-2">Origine</th>
                <th className="px-3 py-2">Destination</th>
                <th className="px-3 py-2">Mesure Ω</th>
                <th className="px-3 py-2">Statut</th>
                <th className="px-3 py-2">Preuve / Notes</th>
                <th className="px-3 py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filtered.map((conn) => (
                <tr key={conn.id} className="hover:bg-slate-800/30">
                  <td className="px-3 py-2.5 font-mono font-semibold text-sky-300">{conn.netName}</td>
                  <td className="px-3 py-2.5 text-slate-200">{conn.fromNode}</td>
                  <td className="px-3 py-2.5 text-slate-200">{conn.toNode}</td>
                  <td className="px-3 py-2.5">
                    <input
                      placeholder="Ω..."
                      value={conn.continuityOhms}
                      onChange={(e) =>
                        updateConnection(conn.id, { continuityOhms: e.target.value })
                      }
                      className="w-20 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-100"
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <select
                      value={conn.status}
                      onChange={(e) =>
                        updateConnection(conn.id, {
                          status: e.target.value as VerificationStatus,
                        })
                      }
                      className="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200"
                    >
                      <option value="confirmed">Confirmé</option>
                      <option value="inferred">Déduit</option>
                      <option value="unknown">Inconnu</option>
                    </select>
                  </td>
                  <td className="px-3 py-2.5 text-slate-400">
                    <p>{conn.evidence}</p>
                    {conn.notes && <p className="text-[11px] text-slate-500">{conn.notes}</p>}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => deleteConnection(conn.id)}
                      className="rounded p-1 text-slate-500 hover:bg-rose-500/15 hover:text-rose-400"
                      title="Supprimer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
