import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileText, Printer } from 'lucide-react';
import { useLab } from '../context/LabContext';
import { generateFrenchEngineeringReport } from '../utils/docGenerator';

export const DocGenerator: React.FC = () => {
  const { state, updateReportMetadata } = useLab();
  const [copied, setCopied] = useState(false);

  const markdown = useMemo(() => generateFrenchEngineeringReport(state), [state]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const handleDownloadMd = () => {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rapport-retro-ingenierie-condor-sn361430ab12.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Editable Cover Metadata */}
      <div className="no-print rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-sky-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              Page de garde & export du rapport universitaire (Français)
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copié' : 'Copier Markdown'}
            </button>
            <button
              type="button"
              onClick={handleDownloadMd}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
            >
              <Download className="h-3.5 w-3.5" /> Télécharger .md
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              <Printer className="h-3.5 w-3.5" /> Imprimer / PDF
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 text-xs">
          <label className="text-slate-400">
            Établissement / département
            <input
              value={state.reportMetadata.institution}
              onChange={(e) => updateReportMetadata({ institution: e.target.value })}
              className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-100"
            />
          </label>
          <label className="text-slate-400">
            Parcours / spécialité
            <input
              value={state.reportMetadata.program}
              onChange={(e) => updateReportMetadata({ program: e.target.value })}
              className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-100"
            />
          </label>
          <label className="text-slate-400">
            Étudiant(e)s / groupe
            <input
              value={state.reportMetadata.students}
              onChange={(e) => updateReportMetadata({ students: e.target.value })}
              className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-100"
            />
          </label>
          <label className="text-slate-400">
            Enseignant(e)
            <input
              value={state.reportMetadata.instructor}
              onChange={(e) => updateReportMetadata({ instructor: e.target.value })}
              className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-100"
            />
          </label>
          <label className="text-slate-400">
            Année universitaire
            <input
              value={state.reportMetadata.academicYear}
              onChange={(e) => updateReportMetadata({ academicYear: e.target.value })}
              className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-100"
            />
          </label>
          <label className="text-slate-400">
            Mention de version
            <input
              value={state.reportMetadata.dateLabel}
              onChange={(e) => updateReportMetadata({ dateLabel: e.target.value })}
              className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-100"
            />
          </label>
        </div>
      </div>

      {/* Live Document Preview */}
      <div className="print-only-container rounded-xl border border-slate-800 bg-slate-950 p-6">
        <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-200">
          {markdown}
        </pre>
      </div>
    </div>
  );
};
