import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Code2,
  Copy,
  CopyPlus,
  Download,
  FilePlus2,
  GripVertical,
  KeyRound,
  Layers,
  MousePointerClick,
  Plus,
  SlidersHorizontal,
  ToggleLeft,
  Trash2,
  Type,
  User,
} from 'lucide-react';
import {
  AccessCredential,
  BuilderElement,
  BuilderElementType,
  CanvasSheet,
  SavedScript,
  VisualCanvasProject,
} from '../../types';
import { FloatingMenuWidget } from '../FloatingMenuWidget';

interface VisualBuilderTabProps {
  project: VisualCanvasProject;
  accessKeys: AccessCredential[];
  showFloatingMenuOnStore: boolean;
  onUpdateProject: (
    updater: (prev: VisualCanvasProject) => VisualCanvasProject
  ) => void;
  onSaveGeneratedScript: (
    script: Omit<SavedScript, 'id' | 'updatedAt'>
  ) => void;
  onToggleFloatingOnStore: (visible: boolean) => void;
  onNotify: (msg: string) => void;
}

const TOOLBOX_ITEMS: Array<{
  type: BuilderElementType;
  label: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    type: 'text',
    label: 'Texto',
    sub: 'Título o etiqueta',
    icon: Type,
  },
  {
    type: 'access_user',
    label: 'Acceso User',
    sub: 'texto.acceso.user.type',
    icon: User,
  },
  {
    type: 'access_key',
    label: 'Acceso Key',
    sub: 'texto.acceso.key.type',
    icon: KeyRound,
  },
  {
    type: 'button',
    label: 'Botón',
    sub: 'Acción o cambiar hoja',
    icon: MousePointerClick,
  },
  {
    type: 'bar',
    label: 'Barra / Slider',
    sub: 'Control numérico %',
    icon: SlidersHorizontal,
  },
  {
    type: 'input',
    label: 'Ingresar Texto',
    sub: 'Campo editable',
    icon: FilePlus2,
  },
  {
    type: 'switch',
    label: 'Interruptor',
    sub: 'Activar / Desactivar',
    icon: ToggleLeft,
  },
  {
    type: 'apk_button',
    label: 'APK / MediaFire',
    sub: 'Botón de descarga',
    icon: Download,
  },
];

export function VisualBuilderTab({
  project,
  accessKeys,
  showFloatingMenuOnStore,
  onUpdateProject,
  onSaveGeneratedScript,
  onToggleFloatingOnStore,
  onNotify,
}: VisualBuilderTabProps) {
  const activeSheet =
    project.sheets.find((s) => s.id === project.activeSheetId) ??
    project.sheets[0];

  const [selectedId, setSelectedId] = useState<string | null>(
    activeSheet?.elements[0]?.id ?? null
  );
  const [copiedScript, setCopiedScript] = useState(false);

  const selectedElement =
    activeSheet?.elements.find((e) => e.id === selectedId) ?? null;

  const createElementTemplate = (
    type: BuilderElementType
  ): BuilderElement => {
    const id = `el-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const defaults: Record<BuilderElementType, Omit<BuilderElement, 'id'>> = {
      text: {
        type: 'text',
        label: 'Texto',
        textValue: 'Nuevo bloque de texto',
        bindingPath: 'texto.bloque.personalizado',
      },
      access_user: {
        type: 'access_user',
        label: 'Usuario',
        textValue: '',
        placeholder: 'Ingresa tu usuario...',
        bindingPath: 'texto.acceso.user.type',
      },
      access_key: {
        type: 'access_key',
        label: 'Key de Acceso',
        textValue: '',
        placeholder: 'LEXXUZ-XXXX-XXXX',
        bindingPath: 'texto.acceso.key.type',
      },
      button: {
        type: 'button',
        label: 'Botón',
        textValue: 'Continuar',
        bindingPath: 'boton.accion.ejecutar',
        scriptAction: 'validateAccess',
      },
      bar: {
        type: 'bar',
        label: 'Barra de nivel',
        textValue: '60',
        valueNumber: 60,
        bindingPath: 'barra.progreso.valor',
      },
      input: {
        type: 'input',
        label: 'Campo de texto',
        textValue: '',
        placeholder: 'Escribe aquí...',
        bindingPath: 'texto.campo.entrada',
      },
      switch: {
        type: 'switch',
        label: 'Función flotante',
        textValue: 'Activo',
        valueBoolean: true,
        bindingPath: 'switch.funcion.estado',
      },
      apk_button: {
        type: 'apk_button',
        label: 'Descargar APK',
        textValue: `Descargar ${project.apkName || 'App.apk'}`,
        url:
          project.apkUrl || 'https://www.mediafire.com/file/ejemplo.apk/file',
        bindingPath: 'enlace.apk.mediafire',
      },
    };

    return { id, ...defaults[type] };
  };

  // --- UNLIMITED SHEETS ACTIONS ---
  const handleSelectSheet = (sheetId: string) => {
    const target = project.sheets.find((s) => s.id === sheetId);
    onUpdateProject((prev) => ({
      ...prev,
      activeSheetId: sheetId,
    }));
    setSelectedId(target?.elements[0]?.id ?? null);
  };

  const handleAddSheet = () => {
    const nextNumber = project.sheets.length + 1;
    const newSheet: CanvasSheet = {
      id: `sheet-${Date.now()}`,
      name: `Hoja ${nextNumber}`,
      elements: [],
    };
    onUpdateProject((prev) => ({
      ...prev,
      sheets: [...prev.sheets, newSheet],
      activeSheetId: newSheet.id,
    }));
    setSelectedId(null);
    onNotify(`${newSheet.name} creada en blanco.`);
  };

  const handleDuplicateSheet = () => {
    if (!activeSheet) return;
    const copySheet: CanvasSheet = {
      id: `sheet-${Date.now()}`,
      name: `${activeSheet.name} (copia)`,
      elements: activeSheet.elements.map((el, idx) => ({
        ...el,
        id: `el-${Date.now()}-${idx}`,
      })),
    };
    onUpdateProject((prev) => ({
      ...prev,
      sheets: [...prev.sheets, copySheet],
      activeSheetId: copySheet.id,
    }));
    setSelectedId(copySheet.elements[0]?.id ?? null);
    onNotify(`Hoja duplicada: ${copySheet.name}`);
  };

  const handleRenameSheet = (name: string) => {
    if (!activeSheet) return;
    onUpdateProject((prev) => ({
      ...prev,
      sheets: prev.sheets.map((s) =>
        s.id === activeSheet.id ? { ...s, name } : s
      ),
    }));
  };

  const handleDeleteSheet = (sheetId: string) => {
    if (project.sheets.length <= 1) {
      onNotify('Debe quedar al menos 1 hoja en el proyecto.');
      return;
    }
    const remaining = project.sheets.filter((s) => s.id !== sheetId);
    onUpdateProject((prev) => ({
      ...prev,
      sheets: remaining,
      activeSheetId:
        prev.activeSheetId === sheetId ? remaining[0].id : prev.activeSheetId,
    }));
    setSelectedId(remaining[0]?.elements[0]?.id ?? null);
    onNotify('Hoja eliminada.');
  };

  const updateActiveSheetElements = (
    updater: (elements: BuilderElement[]) => BuilderElement[]
  ) => {
    if (!activeSheet) return;
    onUpdateProject((prev) => ({
      ...prev,
      sheets: prev.sheets.map((s) =>
        s.id === activeSheet.id ? { ...s, elements: updater(s.elements) } : s
      ),
    }));
  };

  // Insert from Drag-and-Drop or Click
  const insertElementAt = (type: BuilderElementType, targetIndex?: number) => {
    const newEl = createElementTemplate(type);
    updateActiveSheetElements((prev) => {
      if (
        typeof targetIndex === 'number' &&
        targetIndex >= 0 &&
        targetIndex <= prev.length
      ) {
        const copy = [...prev];
        copy.splice(targetIndex, 0, newEl);
        return copy;
      }
      return [...prev, newEl];
    });
    setSelectedId(newEl.id);
  };

  const reorderElements = (fromId: string, toIndex: number) => {
    updateActiveSheetElements((prev) => {
      const fromIdx = prev.findIndex((e) => e.id === fromId);
      if (fromIdx < 0) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      const adjustedIdx = fromIdx < toIndex ? Math.max(0, toIndex - 1) : toIndex;
      copy.splice(adjustedIdx, 0, moved);
      return copy;
    });
  };

  const updateSelected = (patch: Partial<BuilderElement>) => {
    if (!selectedId) return;
    updateActiveSheetElements((prev) =>
      prev.map((el) => (el.id === selectedId ? { ...el, ...patch } : el))
    );
  };

  const moveElement = (id: string, dir: -1 | 1) => {
    updateActiveSheetElements((prev) => {
      const idx = prev.findIndex((e) => e.id === id);
      if (idx < 0) return prev;
      const targetIdx = idx + dir;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, item);
      return copy;
    });
  };

  const removeElement = (id: string) => {
    updateActiveSheetElements((prev) => prev.filter((e) => e.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const clearCurrentSheet = () => {
    updateActiveSheetElements(() => []);
    setSelectedId(null);
    onNotify(`${activeSheet?.name || 'Hoja'} limpiada en blanco.`);
  };

  // Auto-generated multi-sheet script without writing code!
  const generatedScript = useMemo(() => {
    const sheetsSchema = project.sheets.map((sheet) => ({
      hoja: sheet.name,
      id: sheet.id,
      componentes: sheet.elements.map((el) => ({
        tipo: el.type,
        etiqueta: el.label,
        ruta: el.bindingPath,
        destinoHoja: el.targetSheetId || null,
        valor:
          el.type === 'bar'
            ? el.valueNumber ?? 50
            : el.type === 'switch'
              ? el.valueBoolean ?? false
              : el.textValue || el.url || '',
      })),
    }));

    return `// Script multi-hoja autogenerado por LEXXUZ
const panelProyecto = {
  titulo: ${JSON.stringify(project.title)},
  modoFlotante: ${project.isFloatingMode},
  apkNombre: ${JSON.stringify(project.apkName)},
  apkMediaFire: ${JSON.stringify(project.apkUrl)},
  totalHojas: ${project.sheets.length},
  hojas: ${JSON.stringify(sheetsSchema, null, 2)}
};

export function abrirHoja(nombreHoja) {
  return panelProyecto.hojas.find((h) => h.hoja === nombreHoja);
}`;
  }, [project]);

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(generatedScript);
    } catch {
      // ignore
    }
    setCopiedScript(true);
    window.setTimeout(() => setCopiedScript(false), 2000);
  };

  const handleSaveToScripts = () => {
    onSaveGeneratedScript({
      name: `${project.title || 'Panel'} (${project.sheets.length} hojas)`,
      language: 'JavaScript',
      apkUrl: project.apkUrl,
      code: generatedScript,
      floatingEnabled: project.isFloatingMode,
    });
    onNotify('Script multi-hoja guardado en tu biblioteca.');
  };

  return (
    <div className="space-y-5">
      {/* Top Project Bar */}
      <div className="glass-surface rounded-2xl p-4 sm:p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={project.title}
            onChange={(e) =>
              onUpdateProject((prev) => ({ ...prev, title: e.target.value }))
            }
            placeholder="Nombre del proyecto..."
            className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm font-semibold text-white focus:border-sky-400/60 focus:outline-none"
          />

          <label className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={project.isFloatingMode}
              onChange={(e) =>
                onUpdateProject((prev) => ({
                  ...prev,
                  isFloatingMode: e.target.checked,
                }))
              }
              className="h-3.5 w-3.5 accent-sky-500"
            />
            <span>Modo Menú Flotante</span>
          </label>

          <label className="inline-flex items-center gap-2 rounded-xl border border-sky-400/25 bg-sky-500/10 px-3 py-2 text-xs text-sky-200 cursor-pointer">
            <input
              type="checkbox"
              checked={showFloatingMenuOnStore}
              onChange={(e) => onToggleFloatingOnStore(e.target.checked)}
              className="h-3.5 w-3.5 accent-sky-500"
            />
            <span>Mostrar flotante en tienda</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDuplicateSheet}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.1]"
          >
            <CopyPlus className="h-3.5 w-3.5" />
            <span>Duplicar hoja</span>
          </button>
          <button
            type="button"
            onClick={clearCurrentSheet}
            className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
          >
            Limpiar hoja actual
          </button>
        </div>
      </div>

      {/* UNLIMITED SHEETS BAR (Hoja 1, Hoja 2, + Nueva Hoja...) */}
      <div className="glass-surface rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {project.sheets.map((sheet) => {
            const active = sheet.id === activeSheet?.id;
            return (
              <div
                key={sheet.id}
                className={`inline-flex items-center rounded-xl border transition-colors ${
                  active
                    ? 'border-sky-400 bg-sky-500 text-slate-950 font-semibold'
                    : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelectSheet(sheet.id)}
                  className="px-3.5 py-1.5 text-xs whitespace-nowrap"
                >
                  {sheet.name} ({sheet.elements.length})
                </button>
                {project.sheets.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleDeleteSheet(sheet.id)}
                    aria-label={`Eliminar ${sheet.name}`}
                    className={`pr-2 text-xs ${
                      active
                        ? 'text-slate-800 hover:text-rose-900'
                        : 'text-slate-500 hover:text-rose-300'
                    }`}
                  >
                    ×
                  </button>
                )}
              </div>
            );
          })}

          <button
            type="button"
            onClick={handleAddSheet}
            className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-sky-400/45 bg-sky-500/10 px-3.5 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/20 transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Nueva Hoja</span>
          </button>
        </div>

        {activeSheet && (
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400 whitespace-nowrap">
              Nombre hoja:
            </span>
            <input
              type="text"
              value={activeSheet.name}
              onChange={(e) => handleRenameSheet(e.target.value)}
              className="w-32 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1 text-xs text-white focus:border-sky-400/60 focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* 3-Column Drag & Drop Studio */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* LEFT: Draggable Options Palette */}
        <div className="glass-surface rounded-2xl p-4 xl:col-span-3 space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Arrastra a la hoja
            </h3>
            <p className="text-xs text-slate-400">
              Arrastra cualquier bloque a tu hoja en blanco (o haz clic para agregar).
            </p>
          </div>

          <div className="grid grid-cols-2 xl:grid-cols-1 gap-2">
            {TOOLBOX_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.type}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData(
                      'application/x-lexxuz-new',
                      item.type
                    );
                    e.dataTransfer.effectAllowed = 'copy';
                  }}
                  onClick={() => insertElementAt(item.type)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      insertElementAt(item.type);
                    }
                  }}
                  className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-left cursor-grab active:cursor-grabbing hover:border-sky-400/45 hover:bg-white/[0.07] transition-colors select-none"
                >
                  <GripVertical className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-xs font-semibold text-white">
                      {item.label}
                    </span>
                    <span className="block font-mono-tabular text-[10px] text-slate-400 truncate">
                      {item.sub}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CENTER: Interactive Blank Sheet Dropzone */}
        <div className="xl:col-span-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5 font-medium">
              <Layers className="h-3.5 w-3.5 text-sky-400" />
              <span>
                {activeSheet?.name || 'Hoja'} · Suelta o reordena aquí
              </span>
            </span>
            <span className="font-mono-tabular">
              {activeSheet?.elements.length ?? 0} elementos
            </span>
          </div>

          <FloatingMenuWidget
            isBuilderMode
            project={project}
            accessKeys={accessKeys}
            activeSheetId={activeSheet?.id}
            onSelectSheet={handleSelectSheet}
            selectedElementId={selectedId}
            onSelectElement={(id) => setSelectedId(id)}
            onUpdateElementValue={(id, patch) => {
              updateActiveSheetElements((prev) =>
                prev.map((e) => (e.id === id ? { ...e, ...patch } : e))
              );
            }}
            onDropNewElement={insertElementAt}
            onReorderElements={reorderElements}
          />
        </div>

        {/* RIGHT: Properties Inspector + Multi-Sheet Auto Script */}
        <div className="xl:col-span-4 space-y-5">
          <div className="glass-surface rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <h3 className="text-sm font-semibold text-white">
                Editar elemento seleccionado
              </h3>
              {selectedElement && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveElement(selectedElement.id, -1)}
                    aria-label="Subir"
                    className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveElement(selectedElement.id, 1)}
                    aria-label="Bajar"
                    className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeElement(selectedElement.id)}
                    aria-label="Eliminar elemento"
                    className="rounded-lg p-1 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {!selectedElement ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                Arrastra o haz clic en un elemento de la hoja para editar sus textos, rutas y navegación.
              </p>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">
                    Etiqueta / Título
                  </label>
                  <input
                    type="text"
                    value={selectedElement.label}
                    onChange={(e) => updateSelected({ label: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-white focus:border-sky-400/60 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">
                    Ruta de script (ej. texto.acceso.user.type)
                  </label>
                  <input
                    type="text"
                    value={selectedElement.bindingPath}
                    onChange={(e) =>
                      updateSelected({ bindingPath: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-mono-tabular text-sky-300 focus:border-sky-400/60 focus:outline-none"
                  />
                </div>

                {(selectedElement.type === 'text' ||
                  selectedElement.type === 'button' ||
                  selectedElement.type === 'apk_button') && (
                  <div>
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">
                      Texto visible
                    </label>
                    <input
                      type="text"
                      value={selectedElement.textValue}
                      onChange={(e) =>
                        updateSelected({ textValue: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-white focus:border-sky-400/60 focus:outline-none"
                    />
                  </div>
                )}

                {(selectedElement.type === 'input' ||
                  selectedElement.type === 'access_user' ||
                  selectedElement.type === 'access_key') && (
                  <div>
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">
                      Texto de ayuda (Placeholder)
                    </label>
                    <input
                      type="text"
                      value={selectedElement.placeholder || ''}
                      onChange={(e) =>
                        updateSelected({ placeholder: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-white focus:border-sky-400/60 focus:outline-none"
                    />
                  </div>
                )}

                {selectedElement.type === 'bar' && (
                  <div>
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">
                      Valor inicial ({selectedElement.valueNumber ?? 50}%)
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={selectedElement.valueNumber ?? 50}
                      onChange={(e) =>
                        updateSelected({
                          valueNumber: Number(e.target.value),
                          textValue: e.target.value,
                        })
                      }
                      className="w-full accent-sky-400"
                    />
                  </div>
                )}

                {selectedElement.type === 'button' && (
                  <>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">
                        Acción del botón
                      </label>
                      <select
                        value={selectedElement.scriptAction || 'custom'}
                        onChange={(e) =>
                          updateSelected({ scriptAction: e.target.value })
                        }
                        className="w-full rounded-xl border border-white/10 bg-[#0d121c] px-3 py-2 text-xs text-white focus:outline-none"
                      >
                        <option value="validateAccess">
                          Validar User/Key y pasar a hoja
                        </option>
                        <option value="go_to_sheet">
                          Ir directamente a otra Hoja
                        </option>
                        <option value="custom">Ejecutar aviso / abrir URL</option>
                      </select>
                    </div>

                    {(selectedElement.scriptAction === 'validateAccess' ||
                      selectedElement.scriptAction === 'go_to_sheet') && (
                      <div>
                        <label className="block text-[11px] font-medium text-slate-400 mb-1">
                          Hoja de destino
                        </label>
                        <select
                          value={selectedElement.targetSheetId || ''}
                          onChange={(e) =>
                            updateSelected({
                              targetSheetId: e.target.value || undefined,
                            })
                          }
                          className="w-full rounded-xl border border-white/10 bg-[#0d121c] px-3 py-2 text-xs text-white focus:outline-none"
                        >
                          <option value="">Permanecer en la hoja actual</option>
                          {project.sheets.map((s) => (
                            <option key={s.id} value={s.id}>
                              Ir a: {s.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </>
                )}

                {(selectedElement.type === 'apk_button' ||
                  (selectedElement.type === 'button' &&
                    selectedElement.scriptAction === 'custom')) && (
                  <div>
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">
                      Enlace APK / MediaFire / URL
                    </label>
                    <input
                      type="url"
                      value={selectedElement.url || ''}
                      onChange={(e) => updateSelected({ url: e.target.value })}
                      placeholder="https://www.mediafire.com/file/..."
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-white focus:border-sky-400/60 focus:outline-none"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Multi-Sheet Auto-Generated Script */}
          <div className="glass-surface rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-white">
                <Code2 className="h-4 w-4 text-sky-400" />
                <span>Script automático ({project.sheets.length} hojas)</span>
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCopyScript}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[11px] text-slate-200 hover:bg-white/[0.1]"
                >
                  {copiedScript ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" />
                      <span className="text-emerald-300">Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleSaveToScripts}
                  className="rounded-lg bg-sky-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950 hover:bg-sky-400"
                >
                  Guardar script
                </button>
              </div>
            </div>

            <pre className="max-h-56 overflow-auto rounded-xl border border-white/10 bg-[#06080d] p-3 font-mono-tabular text-[11px] leading-relaxed text-sky-200">
              {generatedScript}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
