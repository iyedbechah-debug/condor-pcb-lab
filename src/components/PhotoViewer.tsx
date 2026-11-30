import React, { useRef, useState } from 'react';
import { Crosshair, Plus, RotateCw, Trash2, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import { PCB_PHOTOS } from '../data/photos';
import { useLab } from '../context/LabContext';
import { StatusBadge, STATUS_META } from './StatusBadge';
import type { PhotoAnnotation, VerificationStatus } from '../types/pcb';

export const PhotoViewer: React.FC = () => {
  const { state, addAnnotation, deleteAnnotation } = useLab();
  const [selectedPhotoId, setSelectedPhotoId] = useState(PCB_PHOTOS[0].id);
  const selectedPhoto = PCB_PHOTOS.find((p) => p.id === selectedPhotoId) ?? PCB_PHOTOS[0];

  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState<0 | 90 | 180 | 270>(selectedPhoto.defaultRotation);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragOrigin = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  const [statusFilter, setStatusFilter] = useState<VerificationStatus | 'all'>('all');
  const [showPins, setShowPins] = useState(true);
  const [selectedAnnotationId, setSelectedAnnotationId] = useState<string | null>(null);
  const [addMode, setAddMode] = useState(false);
  const [draftCoord, setDraftCoord] = useState<{ x: number; y: number } | null>(null);
  const [draftForm, setDraftForm] = useState<{
    label: string;
    category: PhotoAnnotation['category'];
    status: VerificationStatus;
    details: string;
    source: string;
  }>({
    label: '',
    category: 'testpoint',
    status: 'confirmed',
    details: '',
    source: 'Inspection utilisateur',
  });

  const imgBoxRef = useRef<HTMLDivElement | null>(null);

  const handleSelectPhoto = (photoId: string) => {
    const next = PCB_PHOTOS.find((p) => p.id === photoId) ?? PCB_PHOTOS[0];
    setSelectedPhotoId(photoId);
    setRotation(next.defaultRotation);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setSelectedAnnotationId(null);
    setDraftCoord(null);
  };

  const photoAnnotations = state.annotations.filter(
    (a) => a.photoId === selectedPhoto.id && (statusFilter === 'all' || a.status === statusFilter),
  );

  const selectedAnnotation =
    state.annotations.find((a) => a.id === selectedAnnotationId) ?? photoAnnotations[0] ?? null;

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.2 : -0.2;
    setZoom((z) => Math.min(6, Math.max(0.4, Number((z + delta).toFixed(2)))));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (addMode) return;
    setDragging(true);
    dragOrigin.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragging) return;
    setPan({
      x: dragOrigin.current.panX + (e.clientX - dragOrigin.current.x),
      y: dragOrigin.current.panY + (e.clientY - dragOrigin.current.y),
    });
  };

  const handleMouseUp = () => setDragging(false);

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!addMode || !imgBoxRef.current) return;
    const rect = imgBoxRef.current.getBoundingClientRect();
    const rawX = ((e.clientX - rect.left) / rect.width) * 100;
    const rawY = ((e.clientY - rect.top) / rect.height) * 100;
    const clamp = (v: number) => Math.max(0, Math.min(100, Number(v.toFixed(1))));
    setDraftCoord({ x: clamp(rawX), y: clamp(rawY) });
  };

  const handleSaveDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftCoord || !draftForm.label.trim()) return;
    addAnnotation({
      photoId: selectedPhoto.id,
      xPercent: draftCoord.x,
      yPercent: draftCoord.y,
      label: draftForm.label.trim(),
      category: draftForm.category,
      status: draftForm.status,
      details: draftForm.details.trim() || 'Annotation ajoutée manuellement.',
      source: draftForm.source.trim() || 'Inspection utilisateur',
    });
    setDraftCoord(null);
    setAddMode(false);
    setDraftForm({
      label: '',
      category: 'testpoint',
      status: 'confirmed',
      details: '',
      source: 'Inspection utilisateur',
    });
  };

  return (
    <div className="space-y-4">
      {/* Photo Selector Bar */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {PCB_PHOTOS.map((photo) => {
          const active = photo.id === selectedPhoto.id;
          return (
            <button
              key={photo.id}
              type="button"
              onClick={() => handleSelectPhoto(photo.id)}
              className={`group overflow-hidden rounded-xl border text-left transition ${
                active
                  ? 'border-sky-500 bg-sky-500/10 ring-1 ring-sky-500/50'
                  : 'border-slate-800 bg-slate-900/70 hover:border-slate-700'
              }`}
            >
              <div className="aspect-video w-full overflow-hidden bg-slate-950">
                <img
                  src={photo.filename}
                  alt={photo.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-2">
                <p className="line-clamp-2 text-[11px] font-medium text-slate-200">{photo.title}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Viewer + Inspector */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 xl:col-span-2">
          {/* Toolbar */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(6, Number((z + 0.25).toFixed(2))))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
                title="Zoom avant"
              >
                <ZoomIn className="h-3.5 w-3.5" />
                +
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.25).toFixed(2))))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
                title="Zoom arrière"
              >
                <ZoomOut className="h-3.5 w-3.5" />
                -
              </button>
              <span className="rounded-md bg-slate-950 px-2 py-1 font-mono text-xs text-sky-300">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                Ajuster
              </button>
              <button
                type="button"
                onClick={() => setRotation((r) => (((r + 90) % 360) as 0 | 90 | 180 | 270))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
              >
                <RotateCw className="h-3.5 w-3.5" />
                Pivoter ({rotation}°)
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as VerificationStatus | 'all')}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-slate-200"
              >
                <option value="all">Toutes annotations</option>
                <option value="confirmed">Confirmées</option>
                <option value="inferred">Déduites</option>
                <option value="unknown">Inconnues</option>
              </select>
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={showPins}
                  onChange={(e) => setShowPins(e.target.checked)}
                  className="rounded border-slate-600"
                />
                Repères
              </label>
              <button
                type="button"
                onClick={() => {
                  setAddMode((v) => !v);
                  setDraftCoord(null);
                }}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  addMode
                    ? 'bg-amber-500 text-slate-950'
                    : 'border border-sky-500/40 bg-sky-500/15 text-sky-300 hover:bg-sky-500/25'
                }`}
              >
                {addMode ? <Crosshair className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                {addMode ? 'Cliquez sur la photo…' : 'Annoter'}
              </button>
            </div>
          </div>

          {/* Viewport */}
          <div
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className={`relative flex h-[480px] items-center justify-center overflow-hidden rounded-lg border border-slate-800 bg-slate-950 select-none ${
              addMode ? 'cursor-crosshair' : dragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            <div
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom}) rotate(${rotation}deg)`,
                transformOrigin: 'center center',
              }}
              className="relative transition-transform duration-75"
            >
              <div ref={imgBoxRef} onClick={handleImageClick} className="relative inline-block">
                <img
                  src={selectedPhoto.filename}
                  alt={selectedPhoto.title}
                  draggable={false}
                  className="max-h-[440px] max-w-full rounded object-contain"
                />

                {showPins &&
                  photoAnnotations.map((ann, idx) => {
                    const meta = STATUS_META[ann.status];
                    const isSelected = selectedAnnotation?.id === ann.id;
                    return (
                      <button
                        key={ann.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedAnnotationId(ann.id);
                        }}
                        style={{
                          left: `${ann.xPercent}%`,
                          top: `${ann.yPercent}%`,
                          transform: `translate(-50%, -50%) rotate(${-rotation}deg)`,
                        }}
                        title={ann.label}
                        className={`absolute flex h-6 w-6 items-center justify-center rounded-full border-2 text-[10px] font-bold shadow-lg transition ${
                          isSelected
                            ? 'scale-125 border-white bg-sky-500 text-white ring-2 ring-sky-300'
                            : `border-slate-950 ${meta.dotClass} text-slate-950 hover:scale-110`
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}

                {draftCoord && (
                  <div
                    style={{
                      left: `${draftCoord.x}%`,
                      top: `${draftCoord.y}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className="absolute h-5 w-5 animate-pulse rounded-full border-2 border-white bg-amber-400"
                  />
                )}
              </div>
            </div>
          </div>

          <p className="mt-2 text-xs text-slate-400">{selectedPhoto.description}</p>
        </div>

        {/* Right Panel: Annotations & Add Form */}
        <div className="space-y-4">
          {draftCoord && (
            <form
              onSubmit={handleSaveDraft}
              className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-3"
            >
              <p className="text-xs font-semibold text-amber-300">
                Nouvelle annotation à ({draftCoord.x}%, {draftCoord.y}%)
              </p>
              <input
                required
                placeholder="Titre / Repère (ex: T44 ou C28)"
                value={draftForm.label}
                onChange={(e) => setDraftForm((f) => ({ ...f, label: e.target.value }))}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={draftForm.status}
                  onChange={(e) =>
                    setDraftForm((f) => ({ ...f, status: e.target.value as VerificationStatus }))
                  }
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-slate-100"
                >
                  <option value="confirmed">Confirmé</option>
                  <option value="inferred">Déduit / Hypothèse</option>
                  <option value="unknown">Inconnu</option>
                </select>
                <select
                  value={draftForm.category}
                  onChange={(e) =>
                    setDraftForm((f) => ({
                      ...f,
                      category: e.target.value as PhotoAnnotation['category'],
                    }))
                  }
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-slate-100"
                >
                  <option value="testpoint">Point test</option>
                  <option value="mcu">MCU</option>
                  <option value="ic">Circuit intégré</option>
                  <option value="connector">Connecteur</option>
                  <option value="power">Puissance</option>
                  <option value="ui">Interface UI</option>
                  <option value="passive">Passif</option>
                  <option value="silkscreen">Sérigraphie</option>
                </select>
              </div>
              <textarea
                rows={2}
                placeholder="Détails techniques / mesure multimètre..."
                value={draftForm.details}
                onChange={(e) => setDraftForm((f) => ({ ...f, details: e.target.value }))}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400"
                >
                  Ajouter
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftCoord(null);
                    setAddMode(false);
                  }}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-300"
                >
                  Annuler
                </button>
              </div>
            </form>
          )}

          {/* Selected Annotation Detail */}
          {selectedAnnotation && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-100">{selectedAnnotation.label}</h3>
                <StatusBadge status={selectedAnnotation.status} compact />
              </div>
              <p className="text-xs text-slate-300">{selectedAnnotation.details}</p>
              <p className="text-[11px] text-slate-500">Source : {selectedAnnotation.source}</p>
              {selectedAnnotation.userCreated && (
                <button
                  type="button"
                  onClick={() => deleteAnnotation(selectedAnnotation.id)}
                  className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Supprimer cette annotation
                </button>
              )}
            </div>
          )}

          {/* List of Annotations for current photo */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
            <h3 className="text-sm font-semibold text-slate-200">
              Repères sur cette vue ({photoAnnotations.length})
            </h3>
            <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
              {photoAnnotations.map((ann, idx) => {
                const active = selectedAnnotation?.id === ann.id;
                return (
                  <button
                    key={ann.id}
                    type="button"
                    onClick={() => setSelectedAnnotationId(ann.id)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                      active
                        ? 'border-sky-500/60 bg-sky-500/10 text-slate-100'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span className="truncate">
                      <strong className="mr-1.5 text-sky-400">#{idx + 1}</strong>
                      {ann.label}
                    </span>
                    <StatusBadge status={ann.status} compact />
                  </button>
                );
              })}
              {photoAnnotations.length === 0 && (
                <p className="text-xs text-slate-500">Aucune annotation correspondant au filtre.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
