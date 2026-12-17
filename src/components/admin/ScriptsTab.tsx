import React, { useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Layers,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { SavedScript, VisualCanvasProject } from '../../types';

interface ScriptsTabProps {
  scripts: SavedScript[];
  builderProject: VisualCanvasProject;
  showFloatingMenuOnStore: boolean;
  onUpdateBuilderProject: (
    updater: (prev: VisualCanvasProject) => VisualCanvasProject
  ) => void;
  onAddScript: (script: Omit<SavedScript, 'id' | 'updatedAt'>) => void;
  onUpdateScript: (id: string, patch: Partial<SavedScript>) => void;
  onDeleteScript: (id: string) => void;
  onToggleFloatingOnStore: (visible: boolean) => void;
  onNotify: (msg: string) => void;
}

export function ScriptsTab({
  scripts,
  builderProject,
  showFloatingMenuOnStore,
  onUpdateBuilderProject,
  onAddScript,
  onUpdateScript,
  onDeleteScript,
  onToggleFloatingOnStore,
  onNotify,
}: ScriptsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [language, setLanguage] =
    useState<SavedScript['language']>('JavaScript');
  const [apkUrl, setApkUrl] = useState(
    builderProject.apkUrl || 'https://www.mediafire.com/file/'
  );
  const [code, setCode] = useState('');
  const [floatingEnabled, setFloatingEnabled] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setLanguage('JavaScript');
    setApkUrl(builderProject.apkUrl || 'https://www.mediafire.com/file/');
    setCode('');
    setFloatingEnabled(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) return;

    if (editingId) {
      onUpdateScript(editingId, {
        name: name.trim(),
        language,
        apkUrl: apkUrl.trim(),
        code,
        floatingEnabled,
      });
      onNotify('Script actualizado.');
    } else {
      onAddScript({
        name: name.trim(),
        language,
        apkUrl: apkUrl.trim(),
        code,
        floatingEnabled,
      });
      onNotify('Script guardado para menús flotantes.');
    }
    resetForm();
  };

  const handleEdit = (s: SavedScript) => {
    setEditingId(s.id);
    setName(s.name);
    setLanguage(s.language);
    setApkUrl(s.apkUrl);
    setCode(s.code);
    setFloatingEnabled(s.floatingEnabled);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6">
      {/* APK / MediaFire Global Floating Menu Config */}
      <div className="glass-surface rounded-2xl p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Menús Flotantes y Enlaces APK (MediaFire)
            </h2>
            <p className="text-xs text-slate-400">
              Configura la APK vinculada al menú flotante y activa su vista previa en la tienda.
            </p>
          </div>

          <label className="inline-flex items-center gap-2 rounded-xl border border-sky-400/25 bg-sky-500/15 px-4 py-2 text-xs font-semibold text-sky-200 cursor-pointer">
            <input
              type="checkbox"
              checked={showFloatingMenuOnStore}
              onChange={(e) => {
                onToggleFloatingOnStore(e.target.checked);
                onNotify(
                  e.target.checked
                    ? 'Menú flotante activado en la tienda.'
                    : 'Menú flotante ocultado de la tienda.'
                );
              }}
              className="h-4 w-4 accent-sky-500"
            />
            <span>Activar Menú Flotante en Tienda</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Nombre del archivo APK
            </label>
            <input
              type="text"
              value={builderProject.apkName}
              onChange={(e) =>
                onUpdateBuilderProject((prev) => ({
                  ...prev,
                  apkName: e.target.value,
                }))
              }
              placeholder="Ej. LEXXUZ_Menu_v4.apk"
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-sky-400/60 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Enlace directo de MediaFire / Descarga APK
            </label>
            <input
              type="url"
              value={builderProject.apkUrl}
              onChange={(e) =>
                onUpdateBuilderProject((prev) => ({
                  ...prev,
                  apkUrl: e.target.value,
                }))
              }
              placeholder="https://www.mediafire.com/file/..."
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-sky-400/60 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Add / Edit Custom Script */}
      <form
        onSubmit={handleSave}
        className="glass-surface rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">
            {editingId ? 'Editar script guardado' : 'Poner / Crear nuevo script'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-slate-400 hover:text-white"
            >
              Cancelar edición
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Nombre del script o menú
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Script Menú Flotante Free / VIP"
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-sky-400/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Lenguaje / Formato
            </label>
            <select
              value={language}
              onChange={(e) =>
                setLanguage(e.target.value as SavedScript['language'])
              }
              className="w-full rounded-xl border border-white/10 bg-[#0d121c] px-3.5 py-2 text-sm text-white focus:outline-none"
            >
              <option value="JavaScript">JavaScript</option>
              <option value="Lua / Mod">Lua / Mod</option>
              <option value="JSON Config">JSON Config</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Enlace APK / MediaFire asociado (opcional)
          </label>
          <input
            type="url"
            value={apkUrl}
            onChange={(e) => setApkUrl(e.target.value)}
            placeholder="https://www.mediafire.com/file/..."
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Código del script
          </label>
          <textarea
            rows={7}
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Pega o escribe aquí tu script para menús flotantes, barras, botones o validación..."
            className="w-full rounded-xl border border-white/10 bg-[#06080d] p-3.5 font-mono-tabular text-xs text-sky-200 focus:border-sky-400/60 focus:outline-none"
          />
        </div>

        <label className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 cursor-pointer">
          <span className="text-sm text-slate-200">
            Habilitado para menú flotante APK
          </span>
          <input
            type="checkbox"
            checked={floatingEnabled}
            onChange={(e) => setFloatingEnabled(e.target.checked)}
            className="h-4 w-4 accent-sky-500"
          />
        </label>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors"
        >
          {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>{editingId ? 'Guardar cambios' : 'Guardar script'}</span>
        </button>
      </form>

      {/* Saved Scripts Library */}
      <div className="glass-surface rounded-2xl overflow-hidden">
        <div className="border-b border-white/10 px-5 py-4 flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">
            Scripts Guardados ({scripts.length})
          </h3>
        </div>

        <div className="divide-y divide-white/10">
          {scripts.map((s) => (
            <div key={s.id} className="p-5 space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1 text-sky-300 font-medium">
                      <Code2 className="h-3.5 w-3.5" />
                      <span>{s.language}</span>
                    </span>
                    <span>·</span>
                    <span>{s.updatedAt}</span>
                    {s.floatingEnabled && (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 text-emerald-400">
                          <Layers className="h-3.5 w-3.5" />
                          <span>Menú flotante</span>
                        </span>
                      </>
                    )}
                  </div>
                  <h4 className="mt-1 text-sm font-semibold text-white">
                    {s.name}
                  </h4>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {s.apkUrl && (
                    <a
                      href={s.apkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/25"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>APK MediaFire</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleCopy(s.id, s.code)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs text-slate-200 hover:bg-white/[0.1]"
                  >
                    {copiedId === s.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-emerald-300">Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEdit(s)}
                    className="rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs text-slate-200 hover:bg-white/[0.1]"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteScript(s.id);
                      onNotify('Script eliminado.');
                    }}
                    aria-label={`Eliminar ${s.name}`}
                    className="rounded-lg border border-white/10 bg-white/[0.04] p-1.5 text-slate-400 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <pre className="max-h-36 overflow-auto rounded-xl border border-white/10 bg-[#06080d] p-3 font-mono-tabular text-[11px] text-slate-300">
                {s.code}
              </pre>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
