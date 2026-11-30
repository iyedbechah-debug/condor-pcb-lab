import React, { useState } from 'react';
import {
  AlertTriangle,
  Cpu,
  Download,
  FileCheck2,
  FolderUp,
  RotateCcw,
  Ruler,
  ShieldAlert,
} from 'lucide-react';
import { useLab } from '../context/LabContext';
import { StatusBadge } from './StatusBadge';
import type { ModuleId } from '../types/pcb';

export const OverviewBoard: React.FC<{ onNavigate: (mod: ModuleId) => void }> = ({ onNavigate }) => {
  const { state, updateBoardDimensions, importStateJson, resetToBaseline } = useLab();
  const { boardIdentity: b, components, mcuPins, connections, annotations } = state;

  const [widthInput, setWidthInput] = useState(
    b.pcbDimensionsMm.widthMm !== null ? String(b.pcbDimensionsMm.widthMm) : '',
  );
  const [heightInput, setHeightInput] = useState(
    b.pcbDimensionsMm.heightMm !== null ? String(b.pcbDimensionsMm.heightMm) : '',
  );
  const [thickInput, setThickInput] = useState(
    b.pcbDimensionsMm.thicknessMm !== null ? String(b.pcbDimensionsMm.thicknessMm) : '',
  );
  const [importFeedback, setImportFeedback] = useState<string | null>(null);

  const tracedMcuCount = mcuPins.filter((p) => p.condorStatus === 'confirmed').length;
  const confirmedConns = connections.filter((c) => c.status === 'confirmed').length;
  const confirmedCmps = components.filter((c) => c.partNumber.status === 'confirmed').length;

  const handleSaveDimensions = (e: React.FormEvent) => {
    e.preventDefault();
    const w = widthInput.trim() ? Number(widthInput) : null;
    const h = heightInput.trim() ? Number(heightInput) : null;
    const t = thickInput.trim() ? Number(thickInput) : null;
    updateBoardDimensions(
      w && !Number.isNaN(w) && w > 0 ? w : null,
      h && !Number.isNaN(h) && h > 0 ? h : null,
      t && !Number.isNaN(t) && t > 0 ? t : null,
    );
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'condor-pcb-lab-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importStateJson(String(reader.result ?? ''));
      setImportFeedback(res.ok ? 'Sauvegarde JSON importée avec succès.' : `Erreur : ${res.error}`);
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Safety Banner */}
      <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-amber-100">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-amber-300">Protocole de sécurité & intégrité scientifique</p>
            <p className="text-amber-100/90">{b.safetyNotice}</p>
            <p className="text-xs text-amber-200/80">
              Toutes les données ci-dessous séparent strictement ce qui est{' '}
              <strong className="text-emerald-300">Confirmé</strong> (photos/datasheet),{' '}
              <strong className="text-amber-300">Déduit / Hypothèse</strong> (comparaison Daewoo / contexte) et{' '}
              <strong className="text-rose-300">Inconnu / À mesurer</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('photos')}
          className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-left transition hover:border-sky-500/50 hover:bg-slate-900"
        >
          <p className="text-xs uppercase tracking-wider text-slate-400">Photographies & repères</p>
          <p className="mt-1 text-2xl font-bold text-slate-100">6 photos</p>
          <p className="mt-1 text-xs text-sky-400">{annotations.length} annotations géolocalisées →</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('components')}
          className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-left transition hover:border-sky-500/50 hover:bg-slate-900"
        >
          <p className="text-xs uppercase tracking-wider text-slate-400">Composants inventoriés</p>
          <p className="mt-1 text-2xl font-bold text-slate-100">{components.length}</p>
          <p className="mt-1 text-xs text-emerald-400">{confirmedCmps} références confirmées →</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('mcu')}
          className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-left transition hover:border-sky-500/50 hover:bg-slate-900"
        >
          <p className="text-xs uppercase tracking-wider text-slate-400">Broches MCU MN101EF31GXW</p>
          <p className="mt-1 text-2xl font-bold text-slate-100">{tracedMcuCount} / 80</p>
          <p className="mt-1 text-xs text-rose-400">Traçage Condor au multimètre →</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('connections')}
          className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-left transition hover:border-sky-500/50 hover:bg-slate-900"
        >
          <p className="text-xs uppercase tracking-wider text-slate-400">Liaisons & connecteurs</p>
          <p className="mt-1 text-2xl font-bold text-slate-100">{connections.length} nets</p>
          <p className="mt-1 text-xs text-amber-400">{confirmedConns} confirmée(s) seulement →</p>
        </button>
      </div>

      {/* Identity Table + Caliper Measurement Card */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <Cpu className="h-5 w-5 text-sky-400" />
            <h2 className="text-lg font-semibold text-slate-100">Question 1 — Carte d’identité du PCB</h2>
          </div>
          <div className="divide-y divide-slate-800">
            {[
              { label: 'Appareil d’origine', field: b.manufacturer },
              { label: 'Modèle exact machine', field: b.machineModel },
              { label: 'Référence PCB', field: b.pcbReference },
              { label: 'Marquage secondaire', field: b.pcbSubMarking },
              { label: 'Révision PCB', field: b.pcbRevision },
              { label: 'Code date / lot PCB', field: b.pcbDateLotCode },
              { label: 'Étiquette QC usine', field: b.qcSticker },
              { label: 'Microcontrôleur principal', field: b.mainMcu },
              { label: 'Lot / marquage MCU', field: b.mcuLotCode },
            ].map((row) => (
              <div key={row.label} className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-400">{row.label}</p>
                  <p className="text-sm font-medium text-slate-100">{row.field.value}</p>
                  <p className="text-xs text-slate-500">Source : {row.field.source}</p>
                </div>
                <StatusBadge status={row.field.status} className="self-start sm:self-center" />
              </div>
            ))}
          </div>
        </div>

        {/* Physical Dimensions + Project State */}
        <div className="space-y-6">
          <form
            onSubmit={handleSaveDimensions}
            className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Ruler className="h-5 w-5 text-sky-400" />
                <h3 className="text-base font-semibold text-slate-100">Dimensions physiques</h3>
              </div>
              <StatusBadge status={b.pcbDimensionsMm.status} compact />
            </div>
            <p className="text-xs text-slate-400">{b.pcbDimensionsMm.notes}</p>
            <div className="grid grid-cols-3 gap-2">
              <label className="text-xs text-slate-400">
                Longueur (mm)
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  placeholder="Inconnu"
                  value={widthInput}
                  onChange={(e) => setWidthInput(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
                />
              </label>
              <label className="text-xs text-slate-400">
                Largeur (mm)
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  placeholder="Inconnu"
                  value={heightInput}
                  onChange={(e) => setHeightInput(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
                />
              </label>
              <label className="text-xs text-slate-400">
                Épaiss. (mm)
                <input
                  type="number"
                  step="0.1"
                  min="0.4"
                  placeholder="Inconnu"
                  value={thickInput}
                  onChange={(e) => setThickInput(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
                />
              </label>
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-sky-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-sky-500"
            >
              Enregistrer les mesures réelles
            </button>
          </form>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <FileCheck2 className="h-5 w-5 text-emerald-400" />
              <h3 className="text-base font-semibold text-slate-100">Sauvegarde du laboratoire</h3>
            </div>
            <p className="text-xs text-slate-400">
              Vos annotations, mesures de continuité, schémas et placements sont sauvegardés automatiquement dans le
              navigateur.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExportBackup}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                <Download className="h-3.5 w-3.5" />
                Exporter JSON
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700">
                <FolderUp className="h-3.5 w-3.5" />
                Importer JSON
                <input type="file" accept="application/json" onChange={handleImportBackup} className="hidden" />
              </label>
              <button
                type="button"
                onClick={() => {
                  resetToBaseline();
                  setWidthInput('');
                  setHeightInput('');
                  setThickInput('');
                  setImportFeedback('Base réinitialisée aux données initiales vérifiées.');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Réinitialiser
              </button>
            </div>
            {importFeedback && (
              <p className="flex items-center gap-1.5 text-xs text-sky-300">
                <AlertTriangle className="h-3.5 w-3.5" />
                {importFeedback}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
