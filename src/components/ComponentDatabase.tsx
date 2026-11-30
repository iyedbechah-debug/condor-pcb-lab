import React, { useMemo, useState } from 'react';
import { Download, Plus, Search, Wrench } from 'lucide-react';
import { useLab } from '../context/LabContext';
import { StatusBadge } from './StatusBadge';
import type { ComponentCategory, VerificationStatus } from '../types/pcb';

const CATEGORY_LABELS: Record<ComponentCategory, string> = {
  mcu: 'MCU',
  ic: 'Circuits intégrés',
  display: 'Afficheur',
  switch: 'Boutons',
  relay: 'Relais',
  triac_power: 'Triacs / Puissance',
  connector: 'Connecteurs',
  passive: 'Passifs',
  protection: 'Protection',
  magnetics: 'Magnétiques / Alim',
  testpoint: 'Points test',
};

export const ComponentDatabase: React.FC = () => {
  const { state, updateComponent, addComponent } = useLab();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ComponentCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<VerificationStatus | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string>(state.components[0]?.id ?? '');
  const [showAddForm, setShowAddForm] = useState(false);

  const [newComp, setNewComp] = useState({
    designator: '',
    name: '',
    category: 'ic' as ComponentCategory,
    side: 'control' as 'component' | 'control' | 'both',
    partNumber: 'Inconnu',
    partStatus: 'unknown' as VerificationStatus,
    valueOrRating: 'Inconnu',
    packageType: 'Inconnu',
    role: '',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.components.filter((c) => {
      if (categoryFilter !== 'all' && c.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && c.partNumber.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.designator.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.partNumber.value.toLowerCase().includes(q) ||
        c.visibleMarkings.toLowerCase().includes(q) ||
        c.role.value.toLowerCase().includes(q)
      );
    });
  }, [state.components, query, categoryFilter, statusFilter]);

  const selected = state.components.find((c) => c.id === selectedId) ?? filtered[0] ?? null;

  const handleExportCsv = () => {
    const headers = ['Repère', 'Nom', 'Face', 'Peuplé', 'Référence', 'Statut Réf', 'Valeur', 'Rôle', 'Notes'];
    const rows = state.components.map((c) =>
      [
        c.designator,
        c.name,
        c.side,
        c.populated,
        c.partNumber.value,
        c.partNumber.status,
        c.valueOrRating.value,
        c.role.value,
        c.measurementNotes,
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(','),
    );
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'condor-sn361430ab12-bom.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComp.designator.trim() || !newComp.name.trim()) return;
    addComponent({
      designator: newComp.designator.trim(),
      name: newComp.name.trim(),
      category: newComp.category,
      side: newComp.side,
      packageType: {
        value: newComp.packageType.trim() || 'Inconnu',
        status: newComp.packageType.trim() && newComp.packageType !== 'Inconnu' ? 'confirmed' : 'unknown',
        source: 'Ajout utilisateur',
      },
      partNumber: {
        value: newComp.partNumber.trim() || 'Inconnu',
        status: newComp.partStatus,
        source: 'Observation utilisateur',
      },
      valueOrRating: {
        value: newComp.valueOrRating.trim() || 'Inconnu',
        status: newComp.valueOrRating.trim() && newComp.valueOrRating !== 'Inconnu' ? 'confirmed' : 'unknown',
        source: 'Mesure utilisateur',
      },
      visibleMarkings: newComp.partNumber.trim(),
      role: {
        value: newComp.role.trim() || 'À déterminer par traçage',
        status: newComp.role.trim() ? 'inferred' : 'unknown',
        source: 'Ajout utilisateur',
      },
      populated: 'yes',
      measurementNotes: '',
    });
    setShowAddForm(false);
    setNewComp({
      designator: '',
      name: '',
      category: 'ic',
      side: 'control',
      partNumber: 'Inconnu',
      partStatus: 'unknown',
      valueOrRating: 'Inconnu',
      packageType: 'Inconnu',
      role: '',
    });
  };

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher repère (IC1, WF2, RY1, 472...)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 py-1.5 pr-3 pl-9 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as ComponentCategory | 'all')}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200"
          >
            <option value="all">Toutes catégories</option>
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as VerificationStatus | 'all')}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200"
          >
            <option value="all">Tous statuts</option>
            <option value="confirmed">Confirmé</option>
            <option value="inferred">Déduit</option>
            <option value="unknown">Inconnu</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            <Download className="h-3.5 w-3.5" />
            Exporter CSV
          </button>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
          >
            <Plus className="h-3.5 w-3.5" />
            Ajouter composant
          </button>
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="grid grid-cols-1 gap-3 rounded-xl border border-sky-500/40 bg-sky-500/10 p-4 sm:grid-cols-3"
        >
          <input
            required
            placeholder="Repère (ex: D12, C28, TR7)"
            value={newComp.designator}
            onChange={(e) => setNewComp((s) => ({ ...s, designator: e.target.value }))}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
          />
          <input
            required
            placeholder="Désignation"
            value={newComp.name}
            onChange={(e) => setNewComp((s) => ({ ...s, name: e.target.value }))}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
          />
          <select
            value={newComp.category}
            onChange={(e) => setNewComp((s) => ({ ...s, category: e.target.value as ComponentCategory }))}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
          >
            {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <input
            placeholder="Référence / marquage lu"
            value={newComp.partNumber}
            onChange={(e) => setNewComp((s) => ({ ...s, partNumber: e.target.value }))}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
          />
          <select
            value={newComp.partStatus}
            onChange={(e) => setNewComp((s) => ({ ...s, partStatus: e.target.value as VerificationStatus }))}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
          >
            <option value="confirmed">Statut : Confirmé</option>
            <option value="inferred">Statut : Déduit</option>
            <option value="unknown">Statut : Inconnu</option>
          </select>
          <input
            placeholder="Valeur / calibre mesuré"
            value={newComp.valueOrRating}
            onChange={(e) => setNewComp((s) => ({ ...s, valueOrRating: e.target.value }))}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
          />
          <div className="flex gap-2 sm:col-span-3">
            <button
              type="submit"
              className="rounded-lg bg-sky-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
            >
              Enregistrer
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-1.5 text-xs text-slate-300"
            >
              Annuler
            </button>
          </div>
        </form>
      )}

      {/* Table + Detail Editor */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/70 xl:col-span-2">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-950/70 text-slate-400">
              <tr>
                <th className="px-3 py-2.5 font-semibold">Repère</th>
                <th className="px-3 py-2.5 font-semibold">Composant</th>
                <th className="px-3 py-2.5 font-semibold">Référence</th>
                <th className="px-3 py-2.5 font-semibold">Peuplé</th>
                <th className="px-3 py-2.5 font-semibold">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filtered.map((comp) => {
                const isSel = selected?.id === comp.id;
                return (
                  <tr
                    key={comp.id}
                    onClick={() => setSelectedId(comp.id)}
                    className={`cursor-pointer transition ${
                      isSel ? 'bg-sky-500/15' : 'hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="px-3 py-2.5 font-mono font-semibold text-sky-300">{comp.designator}</td>
                    <td className="px-3 py-2.5 text-slate-200">{comp.name}</td>
                    <td className="px-3 py-2.5 text-slate-300">{comp.partNumber.value}</td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                          comp.populated === 'yes'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : comp.populated === 'unpopulated'
                              ? 'bg-slate-700/60 text-slate-400'
                              : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {comp.populated === 'yes' ? 'Oui' : comp.populated === 'unpopulated' ? 'Vide' : 'Partiel'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <StatusBadge status={comp.partNumber.status} compact />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Component Inspector & Live Verification Editor */}
        {selected && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-sm font-bold text-sky-400">{selected.designator}</p>
                <h3 className="text-base font-semibold text-slate-100">{selected.name}</h3>
              </div>
              <StatusBadge status={selected.partNumber.status} />
            </div>

            <div className="space-y-3 text-xs">
              <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-400">Boîtier</span>
                  <StatusBadge status={selected.packageType.status} compact />
                </div>
                <p className="text-slate-200">{selected.packageType.value}</p>
                <p className="text-[11px] text-slate-500">Source : {selected.packageType.source}</p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-400">Référence exacte (modifiable après lecture macro)</span>
                  <StatusBadge status={selected.partNumber.status} compact />
                </div>
                <input
                  value={selected.partNumber.value}
                  onChange={(e) =>
                    updateComponent(selected.id, {
                      partNumber: { ...selected.partNumber, value: e.target.value },
                    })
                  }
                  className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-100"
                />
                <select
                  value={selected.partNumber.status}
                  onChange={(e) =>
                    updateComponent(selected.id, {
                      partNumber: {
                        ...selected.partNumber,
                        status: e.target.value as VerificationStatus,
                        source: 'Mise à jour laboratoire utilisateur',
                      },
                    })
                  }
                  className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-200"
                >
                  <option value="confirmed">Confirmé (lu sur boîtier)</option>
                  <option value="inferred">Déduit / Hypothèse</option>
                  <option value="unknown">Inconnu (illisible)</option>
                </select>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-400">Valeur / Calibre</span>
                  <StatusBadge status={selected.valueOrRating.status} compact />
                </div>
                <input
                  value={selected.valueOrRating.value}
                  onChange={(e) =>
                    updateComponent(selected.id, {
                      valueOrRating: { ...selected.valueOrRating, value: e.target.value },
                    })
                  }
                  className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-100"
                />
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-400">Rôle</span>
                  <StatusBadge status={selected.role.status} compact />
                </div>
                <p className="text-slate-200">{selected.role.value}</p>
              </div>

              <div className="space-y-1">
                <label className="flex items-center gap-1.5 font-semibold text-slate-400">
                  <Wrench className="h-3.5 w-3.5 text-sky-400" />
                  Notes de mesure / multimètre
                </label>
                <textarea
                  rows={2}
                  value={selected.measurementNotes}
                  onChange={(e) => updateComponent(selected.id, { measurementNotes: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-xs text-slate-100"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
