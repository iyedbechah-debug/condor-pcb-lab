import React, { useMemo, useState } from 'react';
import { Archive, Download, FileCode2, ShieldAlert } from 'lucide-react';
import { useLab } from '../context/LabContext';
import { generateKiCadBundle } from '../utils/kicadExporter';
import { buildZipBlob } from '../utils/zipBuilder';

type PreviewTab = 'sch' | 'pcb' | 'pro' | 'bom' | 'readme';

export const KiCadExporter: React.FC = () => {
  const { state } = useLab();
  const [activeFile, setActiveFile] = useState<PreviewTab>('sch');

  const bundle = useMemo(() => generateKiCadBundle(state), [state]);

  const fileMap: Record<PreviewTab, { filename: string; content: string; label: string }> = {
    sch: {
      filename: bundle.schematicFilename,
      content: bundle.schematicContent,
      label: 'Schéma KiCad (.kicad_sch)',
    },
    pcb: {
      filename: bundle.pcbFilename,
      content: bundle.pcbContent,
      label: 'PCB KiCad (.kicad_pcb)',
    },
    pro: {
      filename: bundle.projectFilename,
      content: bundle.projectContent,
      label: 'Projet KiCad (.kicad_pro)',
    },
    bom: {
      filename: bundle.bomFilename,
      content: bundle.bomContent,
      label: 'Nomenclature (.csv)',
    },
    readme: {
      filename: bundle.readmeFilename,
      content: bundle.readmeContent,
      label: 'Notes d’export (.txt)',
    },
  };

  const downloadSingle = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadZip = () => {
    const zipBlob = buildZipBlob([
      { name: bundle.projectFilename, content: bundle.projectContent },
      { name: bundle.schematicFilename, content: bundle.schematicContent },
      { name: bundle.pcbFilename, content: bundle.pcbContent },
      { name: bundle.bomFilename, content: bundle.bomContent },
      { name: bundle.readmeFilename, content: bundle.readmeContent },
    ]);
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'condor-sn361430ab12-kicad.zip';
    a.click();
    URL.revokeObjectURL(url);
  };

  const current = fileMap[activeFile];

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-100">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div className="space-y-1">
            <p className="font-semibold text-amber-300">Export KiCad 7/8 fidèle à l’état de vérification</p>
            <p>
              Chaque symbole et liaison généré conserve la propriété <code>Verification</code> (
              <code>CONFIRMED</code> / <code>INFERRED</code> / <code>UNKNOWN</code>).{' '}
              {state.boardIdentity.pcbDimensionsMm.widthMm
                ? `Le contour Edge.Cuts utilise vos dimensions mesurées (${state.boardIdentity.pcbDimensionsMm.widthMm} × ${state.boardIdentity.pcbDimensionsMm.heightMm} mm).`
                : 'Les dimensions physiques n’étant pas mesurées au pied à coulisse, le fichier .kicad_pcb inclut explicitement un texte d’avertissement indiquant que le contour est un gabarit relatif.'}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/70 p-3">
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(fileMap) as PreviewTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveFile(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                activeFile === tab
                  ? 'bg-sky-600 text-white'
                  : 'border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {fileMap[tab].label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => downloadSingle(current.filename, current.content)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            <Download className="h-3.5 w-3.5" /> Télécharger {current.filename}
          </button>
          <button
            type="button"
            onClick={downloadZip}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            <Archive className="h-3.5 w-3.5" /> Télécharger Projet KiCad (.zip)
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
        <div className="mb-2 flex items-center gap-2 text-xs text-slate-400">
          <FileCode2 className="h-4 w-4 text-sky-400" />
          <span className="font-mono text-slate-200">{current.filename}</span>
          <span>({current.content.split('\n').length} lignes)</span>
        </div>
        <pre className="max-h-[460px] overflow-auto rounded-lg border border-slate-800 bg-slate-900/70 p-3 font-mono text-xs text-slate-200">
          {current.content}
        </pre>
      </div>
    </div>
  );
};
