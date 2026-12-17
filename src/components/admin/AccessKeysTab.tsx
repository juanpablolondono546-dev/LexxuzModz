import React, { useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Plus,
  RefreshCw,
  Save,
  ShieldOff,
  Trash2,
  User,
} from 'lucide-react';
import { AccessCredential, PanelItem } from '../../types';

interface AccessKeysTabProps {
  accessKeys: AccessCredential[];
  panels: PanelItem[];
  onAddKey: (cred: Omit<AccessCredential, 'id'>) => void;
  onUpdateKey: (id: string, patch: Partial<AccessCredential>) => void;
  onDeleteKey: (id: string) => void;
  onNotify: (msg: string) => void;
}

function generateRandomKey(): string {
  const part1 = Math.random().toString(36).substring(2, 6).toUpperCase();
  const part2 = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `LEXXUZ-${part1}-${part2}`;
}

export function AccessKeysTab({
  accessKeys,
  panels,
  onAddKey,
  onUpdateKey,
  onDeleteKey,
  onNotify,
}: AccessKeysTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [user, setUser] = useState('');
  const [keyCode, setKeyCode] = useState(generateRandomKey());
  const [assignedPanel, setAssignedPanel] = useState(
    panels[0]?.title || 'Core Precision X'
  );
  const [expiresAt, setExpiresAt] = useState('2027-06-30');
  const [active, setActive] = useState(true);
  const [userBinding, setUserBinding] = useState('texto.acceso.user.type');
  const [keyBinding, setKeyBinding] = useState('texto.acceso.key.type');

  const resetForm = () => {
    setEditingId(null);
    setUser('');
    setKeyCode(generateRandomKey());
    setAssignedPanel(panels[0]?.title || 'Core Precision X');
    setExpiresAt('2027-06-30');
    setActive(true);
    setUserBinding('texto.acceso.user.type');
    setKeyBinding('texto.acceso.key.type');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user.trim() || !keyCode.trim()) return;

    if (editingId) {
      onUpdateKey(editingId, {
        user: user.trim(),
        key: keyCode.trim(),
        assignedPanel: assignedPanel.trim(),
        expiresAt,
        active,
        userBinding: userBinding.trim() || 'texto.acceso.user.type',
        keyBinding: keyBinding.trim() || 'texto.acceso.key.type',
      });
      onNotify('User y Key actualizados.');
    } else {
      onAddKey({
        user: user.trim(),
        key: keyCode.trim(),
        assignedPanel: assignedPanel.trim(),
        expiresAt,
        active,
        userBinding: userBinding.trim() || 'texto.acceso.user.type',
        keyBinding: keyBinding.trim() || 'texto.acceso.key.type',
      });
      onNotify('Nueva credencial User + Key creada.');
    }
    resetForm();
  };

  const startEdit = (cred: AccessCredential) => {
    setEditingId(cred.id);
    setUser(cred.user);
    setKeyCode(cred.key);
    setAssignedPanel(cred.assignedPanel);
    setExpiresAt(cred.expiresAt);
    setActive(cred.active);
    setUserBinding(cred.userBinding);
    setKeyBinding(cred.keyBinding);
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="glass-surface rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {editingId ? 'Editar User y Key' : 'Configurar Users y Keys'}
            </h2>
            <p className="text-xs text-slate-400">
              Administra usuarios, llaves de acceso y sus rutas editables (ej.{' '}
              <span className="font-mono-tabular text-sky-300">
                texto.acceso.user.type
              </span>{' '}
              y{' '}
              <span className="font-mono-tabular text-sky-300">
                texto.acceso.key.type
              </span>
              ).
            </p>
          </div>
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Usuario (User)
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                value={user}
                onChange={(e) => setUser(e.target.value)}
                placeholder="Ej. vip_juan"
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2 pl-9 pr-3 text-sm text-white focus:border-sky-400/60 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Llave de acceso (Key)
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  value={keyCode}
                  onChange={(e) => setKeyCode(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2 pl-9 pr-3 text-sm font-mono-tabular text-sky-200 focus:border-sky-400/60 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => setKeyCode(generateRandomKey())}
                title="Generar Key aleatoria"
                className="rounded-xl border border-white/10 bg-white/[0.05] px-3 text-slate-200 hover:bg-white/[0.1]"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Ruta de script para User
            </label>
            <input
              type="text"
              value={userBinding}
              onChange={(e) => setUserBinding(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-mono-tabular text-sky-300 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Ruta de script para Key
            </label>
            <input
              type="text"
              value={keyBinding}
              onChange={(e) => setKeyBinding(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-mono-tabular text-sky-300 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Panel o APK asignada
            </label>
            <input
              type="text"
              value={assignedPanel}
              onChange={(e) => setAssignedPanel(e.target.value)}
              placeholder="Ej. Core Precision X o LEXXUZ_Menu.apk"
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Fecha de vencimiento
            </label>
            <input
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm font-mono-tabular text-white focus:outline-none"
            />
          </div>
        </div>

        <label className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 cursor-pointer">
          <span className="text-sm text-slate-200">Credencial activa</span>
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="h-4 w-4 accent-sky-500"
          />
        </label>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors"
        >
          {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>{editingId ? 'Actualizar User y Key' : 'Crear User y Key'}</span>
        </button>
      </form>

      {/* Access Keys List */}
      <div className="glass-surface rounded-2xl overflow-hidden">
        <div className="border-b border-white/10 px-5 py-4 flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">
            Users y Keys Configuradas ({accessKeys.length})
          </h3>
        </div>

        <div className="divide-y divide-white/10">
          {accessKeys.map((cred) => (
            <div
              key={cred.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="font-semibold text-white">{cred.user}</span>
                  <span>·</span>
                  <span className="font-mono-tabular text-sky-300">
                    {cred.key}
                  </span>
                  <span>·</span>
                  <span>{cred.assignedPanel}</span>
                  <span>·</span>
                  <span className="font-mono-tabular">Vence: {cred.expiresAt}</span>
                </div>
                <p className="font-mono-tabular text-[11px] text-slate-500">
                  {cred.userBinding} | {cred.keyBinding}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateKey(cred.id, { active: !cred.active });
                    onNotify(
                      `Acceso de ${cred.user} ${
                        !cred.active ? 'activado' : 'suspendido'
                      }.`
                    );
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium ${
                    cred.active
                      ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                      : 'border-rose-400/30 bg-rose-500/15 text-rose-300'
                  }`}
                >
                  {cred.active ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Activa</span>
                    </>
                  ) : (
                    <>
                      <ShieldOff className="h-3.5 w-3.5" />
                      <span>Suspendida</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => startEdit(cred)}
                  className="rounded-xl border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs text-slate-200 hover:bg-white/[0.1]"
                >
                  Editar
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onDeleteKey(cred.id);
                    onNotify('Credencial eliminada.');
                  }}
                  aria-label={`Eliminar ${cred.user}`}
                  className="rounded-xl border border-white/10 bg-white/[0.04] p-1.5 text-slate-400 hover:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
