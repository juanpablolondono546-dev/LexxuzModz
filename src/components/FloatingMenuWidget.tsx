import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  GripVertical,
  KeyRound,
  Layers,
  Minimize2,
  ShieldAlert,
  User,
  X,
} from 'lucide-react';
import {
  AccessCredential,
  BuilderElement,
  BuilderElementType,
  VisualCanvasProject,
} from '../types';

interface FloatingMenuWidgetProps {
  project: VisualCanvasProject;
  accessKeys: AccessCredential[];
  isStoreOverlay?: boolean;
  onCloseOverlay?: () => void;
  // Builder / Drag-and-drop mode props
  isBuilderMode?: boolean;
  activeSheetId?: string;
  onSelectSheet?: (sheetId: string) => void;
  selectedElementId?: string | null;
  onSelectElement?: (id: string) => void;
  onUpdateElementValue?: (id: string, patch: Partial<BuilderElement>) => void;
  onDropNewElement?: (type: BuilderElementType, targetIndex?: number) => void;
  onReorderElements?: (fromId: string, toIndex: number) => void;
}

export function FloatingMenuWidget({
  project,
  accessKeys,
  isStoreOverlay = false,
  onCloseOverlay,
  isBuilderMode = false,
  activeSheetId,
  onSelectSheet,
  selectedElementId = null,
  onSelectElement,
  onUpdateElementValue,
  onDropNewElement,
  onReorderElements,
}: FloatingMenuWidgetProps) {
  const [minimized, setMinimized] = useState(false);
  const [internalSheetId, setInternalSheetId] = useState(
    project.activeSheetId || project.sheets[0]?.id || 'sheet-1'
  );
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [barValues, setBarValues] = useState<Record<string, number>>({});
  const [switchValues, setSwitchValues] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const [isDraggingOverCanvas, setIsDraggingOverCanvas] = useState(false);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const currentSheetId = isBuilderMode
    ? activeSheetId || project.activeSheetId || project.sheets[0]?.id
    : internalSheetId;

  const currentSheet =
    project.sheets.find((s) => s.id === currentSheetId) ?? project.sheets[0];

  const switchToSheet = (sheetId: string) => {
    if (isBuilderMode && onSelectSheet) {
      onSelectSheet(sheetId);
    } else {
      setInternalSheetId(sheetId);
    }
    setFeedback(null);
  };

  const handleValidateAccess = (targetSheetId?: string) => {
    const allElements = project.sheets.flatMap((s) => s.elements);
    const userEl =
      currentSheet?.elements.find((e) => e.type === 'access_user') ??
      allElements.find((e) => e.type === 'access_user');
    const keyEl =
      currentSheet?.elements.find((e) => e.type === 'access_key') ??
      allElements.find((e) => e.type === 'access_key');

    const typedUser = (
      userEl ? fieldValues[userEl.id] ?? userEl.textValue : ''
    ).trim();
    const typedKey = (
      keyEl ? fieldValues[keyEl.id] ?? keyEl.textValue : ''
    ).trim();

    if (!typedUser || !typedKey) {
      setFeedback({
        ok: false,
        message: 'Ingresa tu User y Key para validar el acceso.',
      });
      return;
    }

    const matched = accessKeys.find(
      (cred) =>
        cred.active &&
        cred.user.toLowerCase() === typedUser.toLowerCase() &&
        cred.key === typedKey
    );

    if (matched) {
      setFeedback({
        ok: true,
        message: `Acceso concedido para ${matched.user} (${matched.assignedPanel})`,
      });
      if (targetSheetId && project.sheets.some((s) => s.id === targetSheetId)) {
        window.setTimeout(() => switchToSheet(targetSheetId), 650);
      }
    } else {
      setFeedback({
        ok: false,
        message: 'User o Key inválidos o suspendidos.',
      });
    }
  };

  // Drag-and-drop handlers for the builder canvas
  const handleCanvasDragOver = (e: React.DragEvent) => {
    if (!isBuilderMode) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    if (!isDraggingOverCanvas) setIsDraggingOverCanvas(true);
  };

  const handleCanvasDragLeave = (e: React.DragEvent) => {
    if (!isBuilderMode) return;
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDraggingOverCanvas(false);
      setDragOverIndex(null);
    }
  };

  const handleDropAt = (e: React.DragEvent, targetIndex?: number) => {
    if (!isBuilderMode) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOverCanvas(false);
    setDragOverIndex(null);

    const newType = e.dataTransfer.getData('application/x-lexxuz-new') as BuilderElementType | '';
    const existingId = e.dataTransfer.getData('application/x-lexxuz-move');

    if (newType && onDropNewElement) {
      onDropNewElement(newType, targetIndex);
    } else if (existingId && onReorderElements && typeof targetIndex === 'number') {
      onReorderElements(existingId, targetIndex);
    } else if (existingId && onReorderElements && currentSheet) {
      onReorderElements(existingId, currentSheet.elements.length);
    }
  };

  if (isStoreOverlay && minimized) {
    return (
      <button
        type="button"
        onClick={() => setMinimized(false)}
        className="fixed bottom-20 left-4 z-40 inline-flex items-center gap-2 rounded-xl border border-sky-400/35 bg-[#0e1522]/90 px-4 py-2.5 text-xs font-semibold text-sky-300 shadow-2xl backdrop-blur-xl hover:bg-[#131d2f]"
      >
        <Layers className="h-4 w-4" />
        <span>{project.title || 'Menú Flotante'}</span>
      </button>
    );
  }

  const wrapperClass = isStoreOverlay
    ? 'fixed bottom-20 left-4 z-40 w-[calc(100%-2rem)] max-w-sm'
    : 'w-full';

  const elements = currentSheet?.elements ?? [];

  return (
    <div className={wrapperClass}>
      <div
        className={`glass-modal overflow-hidden rounded-2xl shadow-2xl transition-colors ${
          isDraggingOverCanvas
            ? 'border-2 border-dashed border-sky-400 ring-4 ring-sky-400/15'
            : project.isFloatingMode
              ? 'border border-sky-400/25'
              : ''
        }`}
        onDragOver={handleCanvasDragOver}
        onDragLeave={handleCanvasDragLeave}
        onDrop={(e) => handleDropAt(e, elements.length)}
      >
        {/* Window Top Bar */}
        <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-4 py-3">
          <div className="flex items-center gap-2 min-w-0">
            <Layers className="h-4 w-4 text-sky-400 shrink-0" />
            <span className="text-xs font-semibold text-white truncate">
              {project.title || 'Panel Personalizado'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isStoreOverlay && (
              <button
                type="button"
                onClick={() => setMinimized(true)}
                aria-label="Minimizar menú flotante"
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <Minimize2 className="h-3.5 w-3.5" />
              </button>
            )}
            {isStoreOverlay && onCloseOverlay && (
              <button
                type="button"
                onClick={onCloseOverlay}
                aria-label="Cerrar menú flotante"
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Multi-Sheet Navigation Tabs inside the Panel */}
        {project.sheets.length > 1 && (
          <div className="flex items-center gap-1 overflow-x-auto border-b border-white/10 bg-white/[0.02] px-3 py-2">
            {project.sheets.map((sheet) => {
              const active = sheet.id === currentSheet?.id;
              return (
                <button
                  key={sheet.id}
                  type="button"
                  onClick={() => switchToSheet(sheet.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  {sheet.name}
                </button>
              );
            })}
          </div>
        )}

        {/* Canvas Body */}
        <div className="p-4 sm:p-5 space-y-3 min-h-[260px]">
          {elements.length === 0 ? (
            <div
              className={`rounded-xl border border-dashed py-14 px-6 text-center transition-colors ${
                isDraggingOverCanvas
                  ? 'border-sky-400 bg-sky-500/10'
                  : 'border-white/15 bg-white/[0.01]'
              }`}
            >
              <p className="text-sm font-medium text-slate-200">
                {currentSheet?.name || 'Hoja en blanco'} está vacía
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {isBuilderMode
                  ? 'Arrastra y suelta aquí textos, botones, barras, User o Key desde las opciones de la izquierda.'
                  : 'No hay elementos configurados en esta hoja.'}
              </p>
            </div>
          ) : (
            elements.map((el, index) => {
              const isSelected = selectedElementId === el.id;
              const isDropTarget = dragOverIndex === index;

              const rowWrapperProps = isBuilderMode
                ? {
                    draggable: true,
                    onDragStart: (e: React.DragEvent) => {
                      e.stopPropagation();
                      e.dataTransfer.setData('application/x-lexxuz-move', el.id);
                      e.dataTransfer.effectAllowed = 'move';
                    },
                    onDragOver: (e: React.DragEvent) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setDragOverIndex(index);
                    },
                    onDrop: (e: React.DragEvent) => handleDropAt(e, index),
                    onClick: (e: React.MouseEvent) => {
                      e.stopPropagation();
                      onSelectElement?.(el.id);
                    },
                  }
                : {};

              const ringClass = isBuilderMode
                ? `relative group rounded-xl p-2 -mx-2 transition-all cursor-grab active:cursor-grabbing ${
                    isDropTarget ? 'border-t-2 border-sky-400 pt-3' : ''
                  } ${
                    isSelected
                      ? 'ring-2 ring-sky-400 bg-sky-500/[0.07]'
                      : 'hover:bg-white/[0.03]'
                  }`
                : '';

              return (
                <div key={el.id} {...rowWrapperProps} className={ringClass}>
                  <div className="flex items-start gap-2">
                    {isBuilderMode && (
                      <span
                        title="Arrastrar para reordenar"
                        className="mt-1 text-slate-500 group-hover:text-sky-400 shrink-0"
                      >
                        <GripVertical className="h-4 w-4" />
                      </span>
                    )}

                    <div className="flex-1 min-w-0">
                      {el.type === 'text' && (
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {el.textValue || el.label}
                          </p>
                          <p className="text-[11px] font-mono-tabular text-slate-500">
                            {el.bindingPath}
                          </p>
                        </div>
                      )}

                      {(el.type === 'access_user' ||
                        el.type === 'access_key' ||
                        el.type === 'input') && (
                        <div>
                          <div className="flex items-center justify-between mb-1 gap-2">
                            <label className="text-xs font-medium text-slate-300 truncate">
                              {el.label}
                            </label>
                            <span className="font-mono-tabular text-[11px] text-sky-400 truncate">
                              {el.bindingPath}
                            </span>
                          </div>
                          <div className="relative">
                            {el.type === 'access_user' && (
                              <User className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                            )}
                            {el.type === 'access_key' && (
                              <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                            )}
                            <input
                              type="text"
                              value={fieldValues[el.id] ?? el.textValue ?? ''}
                              onChange={(e) => {
                                setFieldValues((prev) => ({
                                  ...prev,
                                  [el.id]: e.target.value,
                                }));
                                setFeedback(null);
                              }}
                              placeholder={el.placeholder || 'Escribir aquí...'}
                              className={`w-full rounded-xl border border-white/10 bg-white/[0.05] py-2 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none ${
                                el.type === 'access_user' ||
                                el.type === 'access_key'
                                  ? 'pl-8'
                                  : 'pl-3'
                              }`}
                            />
                          </div>
                        </div>
                      )}

                      {el.type === 'bar' && (
                        <div>
                          <div className="flex items-center justify-between text-xs mb-1.5">
                            <span className="font-medium text-slate-200">
                              {el.label}
                            </span>
                            <span className="font-mono-tabular text-sky-300">
                              {barValues[el.id] ?? el.valueNumber ?? 50}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={barValues[el.id] ?? el.valueNumber ?? 50}
                            onChange={(e) => {
                              const next = Number(e.target.value);
                              setBarValues((prev) => ({
                                ...prev,
                                [el.id]: next,
                              }));
                              onUpdateElementValue?.(el.id, {
                                valueNumber: next,
                                textValue: String(next),
                              });
                            }}
                            className="w-full accent-sky-400 cursor-pointer"
                          />
                          <p className="text-[10px] font-mono-tabular text-slate-500">
                            {el.bindingPath}
                          </p>
                        </div>
                      )}

                      {el.type === 'switch' && (
                        <label className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 cursor-pointer">
                          <div>
                            <span className="block text-xs font-medium text-slate-200">
                              {el.label}
                            </span>
                            <span className="block font-mono-tabular text-[10px] text-slate-500">
                              {el.bindingPath}
                            </span>
                          </div>
                          <input
                            type="checkbox"
                            checked={
                              switchValues[el.id] ?? el.valueBoolean ?? false
                            }
                            onChange={(e) => {
                              const next = e.target.checked;
                              setSwitchValues((prev) => ({
                                ...prev,
                                [el.id]: next,
                              }));
                              onUpdateElementValue?.(el.id, {
                                valueBoolean: next,
                              });
                            }}
                            className="h-4 w-4 accent-sky-500"
                          />
                        </label>
                      )}

                      {el.type === 'apk_button' && (
                        <a
                          href={el.url || project.apkUrl || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => {
                            if (isBuilderMode) e.preventDefault();
                          }}
                          className="flex w-full items-center justify-between rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition-colors"
                        >
                          <span className="flex items-center gap-2 truncate">
                            <Download className="h-4 w-4 shrink-0" />
                            <span className="truncate">
                              {el.textValue || el.label}
                            </span>
                          </span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        </a>
                      )}

                      {el.type === 'button' && (
                        <button
                          type="button"
                          onClick={() => {
                            if (el.scriptAction === 'validateAccess') {
                              handleValidateAccess(el.targetSheetId);
                            } else if (
                              el.scriptAction === 'go_to_sheet' &&
                              el.targetSheetId
                            ) {
                              switchToSheet(el.targetSheetId);
                            } else if (el.url) {
                              window.open(
                                el.url,
                                '_blank',
                                'noopener,noreferrer'
                              );
                            } else {
                              setFeedback({
                                ok: true,
                                message: `Acción ejecutada: ${
                                  el.textValue || el.label
                                }`,
                              });
                            }
                          }}
                          className="w-full rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition-colors"
                        >
                          {el.textValue || el.label}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {isBuilderMode && isDraggingOverCanvas && elements.length > 0 && (
            <div className="rounded-xl border border-dashed border-sky-400/70 bg-sky-500/10 py-3 text-center text-xs font-medium text-sky-300">
              Suelta aquí para colocar en {currentSheet?.name}
            </div>
          )}

          {feedback && (
            <div
              className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                feedback.ok
                  ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200'
                  : 'border-rose-400/30 bg-rose-500/15 text-rose-200'
              }`}
            >
              {feedback.ok ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              ) : (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
