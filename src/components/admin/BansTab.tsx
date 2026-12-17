import React, { useState } from 'react';
import {
  AlertTriangle,
  AtSign,
  Ban,
  Clock,
  Eye,
  Mail,
  RotateCcw,
  ShieldBan,
  Trash2,
} from 'lucide-react';
import { ADMIN_EMAIL } from '../../firebase';
import { evaluateBanStatus } from '../../hooks/useAppState';
import {
  BanRecord,
  BanType,
  OrderItem,
  UsernameBanRecord,
  VisitorRecord,
} from '../../types';
import { formatDateTime } from '../../utils/format';
import {
  BannedAccountScreen,
  DisplayBanInfo,
  PostBanWarningModal,
} from '../BanAndAuthOverlays';

interface BansTabProps {
  bans: BanRecord[];
  usernameBans: UsernameBanRecord[];
  orders: OrderItem[];
  visitors: VisitorRecord[];
  onBanUser: (input: {
    email: string;
    banType: BanType;
    durationDays: number;
    reason: string;
  }) => void;
  onUpdateBan: (id: string, patch: Partial<BanRecord>) => void;
  onDeleteBan: (id: string) => void;
  onBanUsername: (input: {
    username: string;
    banType: BanType;
    durationDays: number;
    reason: string;
  }) => void;
  onUpdateUsernameBan: (id: string, patch: Partial<UsernameBanRecord>) => void;
  onDeleteUsernameBan: (id: string) => void;
  onNotify: (msg: string) => void;
}

const DAY_PRESETS = [1, 3, 7, 15, 30];

export function BansTab({
  bans,
  usernameBans,
  orders,
  visitors,
  onBanUser,
  onUpdateBan,
  onDeleteBan,
  onBanUsername,
  onUpdateUsernameBan,
  onDeleteUsernameBan,
  onNotify,
}: BansTabProps) {
  const [targetType, setTargetType] = useState<'username' | 'email'>('username');
  const [usernameInput, setUsernameInput] = useState('');
  const [email, setEmail] = useState('');
  const [banType, setBanType] = useState<BanType>('temporary');
  const [durationDays, setDurationDays] = useState(3);
  const [reason, setReason] = useState(
    'Incumplimiento de normas de seguridad de la plataforma.'
  );
  const [formError, setFormError] = useState('');
  const [previewMode, setPreviewMode] = useState<'none' | 'banned' | 'warning'>(
    'none'
  );

  // Recent usernames from visitors & orders
  const knownUsernames = Array.from(
    new Set(
      [
        ...visitors.map((v) => v.userName.trim()),
        ...orders.map((o) => o.buyerName.trim()),
      ].filter((u) => u && u !== 'Invitado' && u !== 'Usuario')
    )
  ).slice(0, 12);

  // Known Google/buyer emails
  const knownEmails = Array.from(
    new Set(
      [
        ...visitors.map((v) => v.userEmail.trim().toLowerCase()),
        ...orders.map((o) => o.buyerContact.trim().toLowerCase()),
      ].filter(
        (c) =>
          c.includes('@') &&
          c.includes('.') &&
          c !== ADMIN_EMAIL.toLowerCase()
      )
    )
  ).slice(0, 12);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (targetType === 'username') {
      const cleanName = usernameInput.trim().replace(/^@+/, '');
      if (cleanName.length < 2) {
        setFormError('Ingresa un nombre de usuario válido.');
        return;
      }
      onBanUsername({
        username: cleanName,
        banType,
        durationDays: banType === 'temporary' ? Math.max(1, durationDays) : 0,
        reason,
      });
      onNotify(
        banType === 'permanent'
          ? `Usuario @${cleanName} baneado permanentemente.`
          : `Usuario @${cleanName} baneado por ${Math.max(1, durationDays)} día(s).`
      );
      setUsernameInput('');
      return;
    }

    const clean = email.trim().toLowerCase();
    if (!clean || !clean.includes('@') || !clean.includes('.')) {
      setFormError('Ingresa un correo de Google válido.');
      return;
    }
    if (clean === ADMIN_EMAIL.toLowerCase()) {
      setFormError('No puedes banear la cuenta principal de administrador.');
      return;
    }

    onBanUser({
      email: clean,
      banType,
      durationDays: banType === 'temporary' ? Math.max(1, durationDays) : 0,
      reason,
    });
    onNotify(
      banType === 'permanent'
        ? `Correo ${clean} baneado permanentemente.`
        : `Correo ${clean} baneado por ${Math.max(1, durationDays)} día(s).`
    );
    setEmail('');
  };

  const previewBanRecord: DisplayBanInfo = {
    username:
      targetType === 'username'
        ? usernameInput.trim().replace(/^@+/, '') || 'UsuarioEjemplo'
        : undefined,
    email:
      targetType === 'email'
        ? email.trim().toLowerCase() || 'usuario.ejemplo@gmail.com'
        : undefined,
    banType,
    durationDays: banType === 'temporary' ? Math.max(1, durationDays) : 0,
    reason:
      reason.trim() ||
      'Incumplimiento de normas de seguridad de la plataforma.',
    expiresAt:
      banType === 'temporary'
        ? new Date(
            Date.now() + Math.max(1, durationDays) * 24 * 60 * 60 * 1000
          ).toISOString()
        : '',
  };

  const totalBansCount = usernameBans.length + bans.length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Ban Creation Form */}
        <form
          onSubmit={handleSubmit}
          className="glass-surface rounded-2xl p-6 xl:col-span-6 space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/15 text-rose-400">
              <ShieldBan className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">
                Banear Usuarios
              </h2>
              <p className="text-xs text-slate-400">
                Banea por nombre de usuario (@usuario) o por correo de Google.
              </p>
            </div>
          </div>

          {/* Target Type Switch */}
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-1">
            <button
              type="button"
              onClick={() => {
                setTargetType('username');
                setFormError('');
              }}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
                targetType === 'username'
                  ? 'bg-rose-500 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <AtSign className="h-3.5 w-3.5" />
              <span>Por Nombre de Usuario</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTargetType('email');
                setFormError('');
              }}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
                targetType === 'email'
                  ? 'bg-rose-500 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Por Correo Google</span>
            </button>
          </div>

          {targetType === 'username' ? (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Nombre de usuario
              </label>
              <div className="relative">
                <AtSign className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-rose-400" />
                <input
                  type="text"
                  required
                  value={usernameInput}
                  onChange={(e) => {
                    setUsernameInput(e.target.value);
                    setFormError('');
                  }}
                  placeholder="Ej. LexxuzGamer"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500 focus:border-rose-400/60 focus:outline-none"
                />
              </div>
              {knownUsernames.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-400">
                    Usuarios recientes:
                  </span>
                  {knownUsernames.map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setUsernameInput(u)}
                      className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-slate-300 hover:border-rose-400/40 hover:text-white"
                    >
                      @{u}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Correo de Google del usuario
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setFormError('');
                }}
                placeholder="ejemplo@gmail.com"
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-rose-400/60 focus:outline-none"
              />
              {knownEmails.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-400">
                    Correos registrados:
                  </span>
                  {knownEmails.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setEmail(c)}
                      className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-slate-300 hover:border-rose-400/40 hover:text-white"
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Tipo de baneo
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setBanType('temporary')}
                className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 px-3 text-xs font-semibold transition-colors ${
                  banType === 'temporary'
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                }`}
              >
                <Clock className="h-4 w-4" />
                <span>Temporal (por días)</span>
              </button>
              <button
                type="button"
                onClick={() => setBanType('permanent')}
                className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 px-3 text-xs font-semibold transition-colors ${
                  banType === 'permanent'
                    ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                    : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                }`}
              >
                <Ban className="h-4 w-4" />
                <span>Baneo Permanente</span>
              </button>
            </div>
          </div>

          {banType === 'temporary' && (
            <div className="rounded-xl border border-amber-400/20 bg-amber-500/5 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-amber-200">
                  Duración del baneo (días)
                </label>
                <span className="font-mono-tabular text-xs font-semibold text-white">
                  {durationDays} día{durationDays === 1 ? '' : 's'}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {DAY_PRESETS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDurationDays(d)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                      durationDays === d
                        ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                        : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                    }`}
                  >
                    {d}d
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={1}
                max={3650}
                value={durationDays}
                onChange={(e) =>
                  setDurationDays(Math.max(1, Number(e.target.value) || 1))
                }
                className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-sm font-mono-tabular text-white focus:border-amber-400/60 focus:outline-none"
              />
              <p className="text-[11px] text-slate-400">
                Al terminar este plazo, el usuario verá el anuncio exclusivo de advertencia de seguridad.
              </p>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Motivo del baneo
            </label>
            <textarea
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Motivo visible para el usuario..."
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-rose-400/60 focus:outline-none"
            />
          </div>

          {formError && (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              {formError}
            </p>
          )}

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-400 transition-colors"
          >
            <Ban className="h-4 w-4" />
            <span>Aplicar Baneo</span>
          </button>
        </form>

        {/* Live Previews Column */}
        <div className="xl:col-span-6 space-y-5">
          {/* Preview 1: Ban Screen */}
          <div className="glass-surface rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                <Eye className="h-3.5 w-3.5 text-rose-400" />
                <span>Vista previa: Pantalla de cuenta baneada</span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewMode('banned')}
                className="rounded-lg border border-rose-400/30 bg-rose-500/15 px-2.5 py-1 text-[11px] font-medium text-rose-200 hover:bg-rose-500/25"
              >
                Probar pantalla completa
              </button>
            </div>

            <div className="rounded-xl border border-rose-500/30 bg-[#070a11]/90 p-5 text-center backdrop-blur-xl">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-rose-500/35 bg-rose-500/20 text-rose-400">
                <Ban className="h-5 w-5" />
              </div>
              <h3 className="mt-3 font-display text-lg font-bold text-white">
                SU CUENTA HA SIDO BANEADA
              </h3>
              <p className="mt-1 font-mono-tabular text-[11px] text-rose-200">
                {previewBanRecord.username
                  ? `@${previewBanRecord.username}`
                  : previewBanRecord.email}
              </p>
              <p className="mt-2 text-xs text-slate-300">
                {banType === 'permanent'
                  ? 'Baneo permanente'
                  : `Baneo temporal · ${previewBanRecord.durationDays} día(s)`}
              </p>
              <div className="mt-3 rounded-lg bg-rose-500 px-4 py-2 text-xs font-semibold text-white">
                Ok (redirige al apartado de login)
              </div>
            </div>
          </div>

          {/* Preview 2: Post-Ban Temporary Expired Warning */}
          <div className="glass-surface rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                <span>Vista previa: Aviso al terminar baneo temporal</span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewMode('warning')}
                className="rounded-lg border border-amber-400/30 bg-amber-500/15 px-2.5 py-1 text-[11px] font-medium text-amber-200 hover:bg-amber-500/25"
              >
                Probar aviso en pantalla completa
              </button>
            </div>

            <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 p-4 text-center backdrop-blur-xl">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                ATENCIÓN · SOLO PARA EL USUARIO DESBANEADO
              </p>
              <p className="mt-2 text-xs leading-relaxed text-amber-100">
                ATENCIÓN recuerda cumplir las normas de seguridad, recuerda que si
                te banean otra vez ya no se te devolverá ni se te quitará el baneo.
              </p>
              <div className="mt-3 inline-block rounded-lg bg-amber-400 px-4 py-1.5 text-xs font-semibold text-slate-950">
                Entendido
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Combined Banned Accounts List (Usernames + Google Emails) */}
      <div className="glass-surface rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">
            Historial y Estado de Baneos ({totalBansCount})
          </h3>
        </div>

        {totalBansCount === 0 ? (
          <p className="text-sm text-slate-400">
            No hay usuarios ni cuentas baneadas registradas todavía.
          </p>
        ) : (
          <div className="divide-y divide-white/10">
            {usernameBans.map((ub) => {
              const effective = evaluateBanStatus(ub);
              return (
                <div
                  key={ub.id}
                  className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 py-3.5"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tabular text-sm font-semibold text-white">
                        @{ub.username}
                      </span>
                      <span className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[10px] text-slate-300">
                        Usuario
                      </span>
                      {effective === 'banned' && (
                        <span className="text-xs font-semibold text-rose-300">
                          ·{' '}
                          {ub.banType === 'permanent'
                            ? 'Permanente activo'
                            : `Temporal (${ub.durationDays}d) hasta ${formatDateTime(ub.expiresAt)}`}
                        </span>
                      )}
                      {effective === 'expired_warning' && (
                        <span className="text-xs font-semibold text-amber-300">
                          · Plazo terminado (esperando que vea ATENCIÓN)
                        </span>
                      )}
                      {effective === 'none' && (
                        <span className="text-xs text-emerald-300">
                          · {ub.active ? 'Finalizado' : 'Baneo levantado'}
                        </span>
                      )}
                    </div>
                    {ub.reason && (
                      <p className="text-xs text-slate-400">{ub.reason}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {ub.banType === 'temporary' && effective === 'banned' && (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateUsernameBan(ub.id, {
                            expiresAt: new Date(
                              Date.now() - 60_000
                            ).toISOString(),
                            warningDismissed: false,
                          });
                          onNotify(
                            `Baneo temporal de @${ub.username} finalizado para mostrar ATENCIÓN.`
                          );
                        }}
                        className="rounded-xl border border-amber-400/30 bg-amber-500/15 px-3 py-1.5 text-xs font-medium text-amber-200 hover:bg-amber-500/25"
                      >
                        Simular fin ahora
                      </button>
                    )}

                    {ub.banType === 'temporary' && (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateUsernameBan(ub.id, {
                            banType: 'permanent',
                            durationDays: 0,
                            expiresAt: '',
                            active: true,
                          });
                          onNotify(`@${ub.username} pasado a baneo permanente.`);
                        }}
                        className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/20"
                      >
                        Hacer permanente
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        onUpdateUsernameBan(ub.id, { active: !ub.active });
                        onNotify(
                          ub.active
                            ? `Baneo quitado para @${ub.username}.`
                            : `Baneo reactivado para @${ub.username}.`
                        );
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.1]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{ub.active ? 'Quitar baneo' : 'Reactivar'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onDeleteUsernameBan(ub.id);
                        onNotify(`Registro de @${ub.username} eliminado.`);
                      }}
                      aria-label={`Eliminar baneo de ${ub.username}`}
                      className="rounded-xl border border-white/10 bg-white/[0.04] p-1.5 text-slate-400 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}

            {bans.map((b) => {
              const effective = evaluateBanStatus(b);
              return (
                <div
                  key={b.id}
                  className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 py-3.5"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tabular text-sm font-semibold text-white">
                        {b.email}
                      </span>
                      <span className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[10px] text-slate-300">
                        Google
                      </span>
                      {effective === 'banned' && (
                        <span className="text-xs font-semibold text-rose-300">
                          ·{' '}
                          {b.banType === 'permanent'
                            ? 'Permanente activo'
                            : `Temporal (${b.durationDays}d) hasta ${formatDateTime(b.expiresAt)}`}
                        </span>
                      )}
                      {effective === 'expired_warning' && (
                        <span className="text-xs font-semibold text-amber-300">
                          · Plazo terminado (esperando que vea ATENCIÓN)
                        </span>
                      )}
                      {effective === 'none' && (
                        <span className="text-xs text-emerald-300">
                          · {b.active ? 'Finalizado y advertido' : 'Baneo levantado'}
                        </span>
                      )}
                    </div>
                    {b.reason && (
                      <p className="text-xs text-slate-400">{b.reason}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {b.banType === 'temporary' && effective === 'banned' && (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateBan(b.id, {
                            expiresAt: new Date(
                              Date.now() - 60_000
                            ).toISOString(),
                            warningDismissed: false,
                          });
                          onNotify(
                            `Baneo temporal de ${b.email} finalizado para mostrar ATENCIÓN.`
                          );
                        }}
                        className="rounded-xl border border-amber-400/30 bg-amber-500/15 px-3 py-1.5 text-xs font-medium text-amber-200 hover:bg-amber-500/25"
                      >
                        Simular fin ahora
                      </button>
                    )}

                    {b.banType === 'temporary' && (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateBan(b.id, {
                            banType: 'permanent',
                            durationDays: 0,
                            expiresAt: '',
                            active: true,
                          });
                          onNotify(`${b.email} pasado a baneo permanente.`);
                        }}
                        className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/20"
                      >
                        Hacer permanente
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        onUpdateBan(b.id, { active: !b.active });
                        onNotify(
                          b.active
                            ? `Baneo desactivado para ${b.email}.`
                            : `Baneo reactivado para ${b.email}.`
                        );
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.1]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{b.active ? 'Quitar baneo' : 'Reactivar'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onDeleteBan(b.id);
                        onNotify(`Registro de ${b.email} eliminado.`);
                      }}
                      aria-label={`Eliminar baneo de ${b.email}`}
                      className="rounded-xl border border-white/10 bg-white/[0.04] p-1.5 text-slate-400 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Full-Screen Admin Previews */}
      {previewMode === 'banned' && (
        <BannedAccountScreen
          ban={previewBanRecord}
          isPreview
          onOkToLogin={() => setPreviewMode('none')}
          onClosePreview={() => setPreviewMode('none')}
        />
      )}

      {previewMode === 'warning' && (
        <PostBanWarningModal
          accountLabel={
            previewBanRecord.username
              ? `@${previewBanRecord.username}`
              : previewBanRecord.email
          }
          isPreview
          onAcknowledge={() => setPreviewMode('none')}
          onClosePreview={() => setPreviewMode('none')}
        />
      )}
    </div>
  );
}
