import React, { useState } from 'react';
import {
  Activity,
  Cable,
  Camera,
  Cpu,
  Database,
  FileCode2,
  FileText,
  GitBranch,
  LayoutDashboard,
  Layers,
  Menu,
  X,
} from 'lucide-react';
import { LabProvider, useLab } from './context/LabContext';
import type { ModuleId } from './types/pcb';
import { OverviewBoard } from './components/OverviewBoard';
import { PhotoViewer } from './components/PhotoViewer';
import { ComponentDatabase } from './components/ComponentDatabase';
import { McuPinAnalyzer } from './components/McuPinAnalyzer';
import { ConnectionMapper } from './components/ConnectionMapper';
import { SchematicEditor } from './components/SchematicEditor';
import { PcbLayoutWorkspace } from './components/PcbLayoutWorkspace';
import { WashingSimulator } from './components/WashingSimulator';
import { KiCadExporter } from './components/KiCadExporter';
import { DocGenerator } from './components/DocGenerator';

const NAV_ITEMS: { id: ModuleId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Vue générale (Q1)', icon: LayoutDashboard },
  { id: 'photos', label: 'Photos & Annotations', icon: Camera },
  { id: 'components', label: 'Base Composants (Q2)', icon: Database },
  { id: 'mcu', label: 'Broches MN101EF31GXW (Q4)', icon: Cpu },
  { id: 'connections', label: 'Liaisons & Connecteurs', icon: Cable },
  { id: 'schematic', label: 'Éditeur de Schéma', icon: GitBranch },
  { id: 'layout', label: 'Plan PCB 2 Faces', icon: Layers },
  { id: 'simulator', label: 'Simulateur Maquette (Q5)', icon: Activity },
  { id: 'kicad', label: 'Export KiCad', icon: FileCode2 },
  { id: 'docs', label: 'Rapport Français', icon: FileText },
];

function LabShell() {
  const [activeModule, setActiveModule] = useState<ModuleId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { state } = useLab();

  const currentNav = NAV_ITEMS.find((n) => n.id === activeModule) ?? NAV_ITEMS[0];

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100 lg:flex-row">
      {/* Sidebar Desktop / Mobile Drawer */}
      <aside
        className={`no-print border-b border-slate-800 bg-slate-900/90 lg:w-68 lg:shrink-0 lg:border-r lg:border-b-0 ${
          mobileMenuOpen ? 'block' : 'hidden lg:block'
        }`}
      >
        <div className="border-b border-slate-800 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold tracking-wide text-sky-400">CONDOR PCB LAB</p>
              <p className="font-mono text-[11px] text-slate-400">
                {state.boardIdentity.pcbReference.value} · {state.boardIdentity.pcbRevision.value}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded p-1 text-slate-400 hover:bg-slate-800 lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">MCU : Panasonic MN101EF31GXW</p>
        </div>

        <nav className="space-y-1 p-2.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeModule;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveModule(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                  active
                    ? 'bg-sky-600/20 text-sky-300 ring-1 ring-sky-500/40'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="m-3 rounded-lg border border-slate-800 bg-slate-950/70 p-3 text-[11px] text-slate-400 space-y-1">
          <p className="font-semibold text-slate-300">Légende d’intégrité</p>
          <p className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" /> Confirmé (photo / datasheet)
          </p>
          <p className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-400" /> Déduit / Hypothèse (Daewoo)
          </p>
          <p className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-400" /> Inconnu / À mesurer
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="no-print flex items-center justify-between border-b border-slate-800 bg-slate-900/60 px-4 py-3 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-200 lg:hidden"
              aria-label="Menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-bold text-slate-100">{currentNav.label}</h1>
              <p className="text-xs text-slate-400">
                Atelier de rétro-ingénierie — Carte Condor SN:361430AB12 (M&apos;s 5TH STANDBY V1.1)
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs">
            <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
              MN101EF31GXW
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          {activeModule === 'overview' && <OverviewBoard onNavigate={setActiveModule} />}
          {activeModule === 'photos' && <PhotoViewer />}
          {activeModule === 'components' && <ComponentDatabase />}
          {activeModule === 'mcu' && <McuPinAnalyzer />}
          {activeModule === 'connections' && <ConnectionMapper />}
          {activeModule === 'schematic' && <SchematicEditor />}
          {activeModule === 'layout' && <PcbLayoutWorkspace />}
          {activeModule === 'simulator' && <WashingSimulator />}
          {activeModule === 'kicad' && <KiCadExporter />}
          {activeModule === 'docs' && <DocGenerator />}
        </main>
      </div>
    </div>
  );
}

export function App() {
  return (
    <LabProvider>
      <LabShell />
    </LabProvider>
  );
}

export default App;
