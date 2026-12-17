import { useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  AtSign,
  Ban,
  Check,
  Clock,
  LogOut,
  RefreshCw,
  ShieldAlert,
  UserCheck,
  X,
} from 'lucide-react';
import { BanType } from '../types';
import { formatDateTime } from '../utils/format';

export interface DisplayBanInfo {
  email?: string;
  username?: string;
  banType: BanType;
  durationDays: number;
  reason: string;
  expiresAt: string;
}

function GoogleLogoIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function getRemainingLabel(expiresAt: string): string {
  if (!expiresAt) return '';
  const diffMs = new Date(expiresAt).getTime() - Date.now();
  if (Number.isNaN(diffMs) || diffMs <= 0) return 'Por finalizar';
  const totalHours = Math.ceil(diffMs / (1000 * 60 * 60));
  if (totalHours >= 24) {
    const days = Math.ceil(totalHours / 24);
    return `Faltan ${days} día${days === 1 ? '' : 's'}`;
  }
  return `Faltan ${totalHours} hora${totalHours === 1 ? '' : 's'}`;
}

export function BannedAccountScreen({
  ban,
  onOkToLogin,
  isPreview = false,
  onClosePreview,
}: {
  ban: DisplayBanInfo;
  onOkToLogin: () => void;
  isPreview?: boolean;
  onClosePreview?: () => void;
}) {
  const isPermanent = ban.banType === 'permanent';
  const identityLabel = [
    ban.username ? `@${ban.username}` : '',
    ban.email || '',
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-2xl"
      role="dialog"
      aria-modal="true"
    >
      <div className="glass-modal relative w-full max-w-md rounded-2xl border border-rose-500/35 p-7 text-center shadow-2xl">
        {isPreview && onClosePreview && (
          <button
            type="button"
            onClick={onClosePreview}
            aria-label="Cerrar vista previa"
            className="absolute right-4 top-4 rounded-xl border border-white/10 bg-white/[0.06] p-1.5 text-slate-300 hover:bg-white/[0.12] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-500/40 bg-rose-500/20 text-rose-400">
          <Ban className="h-7 w-7" />
        </div>

        <h2 className="mt-5 font-display text-2xl font-bold tracking-tight text-white">
          SU CUENTA HA SIDO BANEADA
        </h2>

        {identityLabel && (
          <p className="mt-2 font-mono-tabular text-xs text-rose-200/90">
            {identityLabel}
          </p>
        )}

        <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] p-4 text-left space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-slate-400">Estado del baneo</span>
            <span className="font-semibold text-rose-300">
              {isPermanent
                ? 'Baneo permanente'
                : `Temporal (${ban.durationDays} día${ban.durationDays === 1 ? '' : 's'})`}
            </span>
          </div>

          {!isPermanent && ban.expiresAt && (
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Clock className="h-3.5 w-3.5 text-amber-400" />
                <span>Finaliza</span>
              </span>
              <span className="font-mono-tabular text-slate-200">
                {formatDateTime(ban.expiresAt)} · {getRemainingLabel(ban.expiresAt)}
              </span>
            </div>
          )}

          {ban.reason.trim() && (
            <div className="pt-2 border-t border-white/10">
              <span className="block text-[11px] text-slate-400">Motivo</span>
              <p className="mt-0.5 text-xs text-slate-200 leading-relaxed">
                {ban.reason}
              </p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={isPreview ? onClosePreview : onOkToLogin}
          className="mt-6 w-full rounded-xl bg-rose-500 px-5 py-3 text-sm font-semibold text-white hover:bg-rose-400 transition-colors"
        >
          Ok
        </button>

        {!isPreview && (
          <p className="mt-3 text-[11px] text-slate-400">
            Al presionar Ok irás al apartado de inicio de sesión.
          </p>
        )}
      </div>
    </div>
  );
}

export function PostBanWarningModal({
  email,
  accountLabel,
  onAcknowledge,
  isPreview = false,
  onClosePreview,
}: {
  email?: string;
  accountLabel?: string;
  onAcknowledge: () => void;
  isPreview?: boolean;
  onClosePreview?: () => void;
}) {
  const displayLabel = accountLabel || email;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-2xl"
      role="dialog"
      aria-modal="true"
    >
      <div className="glass-modal relative w-full max-w-lg rounded-2xl border border-amber-400/40 p-7 text-center shadow-2xl">
        {isPreview && onClosePreview && (
          <button
            type="button"
            onClick={onClosePreview}
            aria-label="Cerrar vista previa"
            className="absolute right-4 top-4 rounded-xl border border-white/10 bg-white/[0.06] p-1.5 text-slate-300 hover:bg-white/[0.12] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/35 bg-amber-500/20 text-amber-300">
          <AlertTriangle className="h-7 w-7" />
        </div>

        <p className="mt-4 text-xs font-bold uppercase tracking-widest text-amber-300">
          ATENCIÓN · FIN DE BANEO TEMPORAL
        </p>

        {displayLabel && (
          <p className="mt-1 font-mono-tabular text-xs text-slate-400">
            Cuenta: {displayLabel}
          </p>
        )}

        <div className="mt-4 rounded-xl border border-amber-400/25 bg-amber-500/10 p-4">
          <p className="text-sm sm:text-base font-medium leading-relaxed text-amber-100">
            ATENCIÓN recuerda cumplir las normas de seguridad, recuerda que si te
            banean otra vez ya no se te devolverá ni se te quitará el baneo.
          </p>
        </div>

        <button
          type="button"
          onClick={isPreview ? onClosePreview : onAcknowledge}
          className="mt-6 w-full rounded-xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-amber-300 transition-colors"
        >
          Entendido
        </button>
      </div>
    </div>
  );
}

export function UserGoogleAuthModal({
  currentUser,
  currentUsername = '',
  onSaveUsername,
  onSignInGoogle,
  onSwitchGoogle,
  onSignOut,
  onClose,
  noticeMessage,
}: {
  currentUser: User | null;
  currentUsername?: string;
  onSaveUsername?: (name: string) => void;
  onSignInGoogle: () => Promise<unknown>;
  onSwitchGoogle: () => Promise<unknown>;
  onSignOut: () => Promise<void>;
  onClose: () => void;
  noticeMessage?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [draftUsername, setDraftUsername] = useState(currentUsername);
  const [usernameSaved, setUsernameSaved] = useState(false);

  const handleSaveUsername = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draftUsername.trim().replace(/^@+/, '').slice(0, 40);
    if (clean.length < 2) {
      setError('Ingresa un nombre de usuario de al menos 2 caracteres.');
      return;
    }
    setError('');
    onSaveUsername?.(clean);
    setUsernameSaved(true);
    window.setTimeout(() => setUsernameSaved(false), 2000);
  };

  const handleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      await onSignInGoogle();
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('popup-closed-by-user')) {
        setError('No se pudo iniciar sesión con Google. Intenta de nuevo.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSwitch = async () => {
    setError('');
    setLoading(true);
    try {
      await onSwitchGoogle();
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('popup-closed-by-user')) {
        setError('No se pudo cambiar de cuenta de Google.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setError('');
    setLoading(true);
    try {
      await onSignOut();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
    >
      <div className="glass-modal relative w-full max-w-md rounded-2xl p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar cuenta"
          className="absolute right-4 top-4 rounded-xl p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/15 text-sky-400">
          {currentUser || currentUsername ? (
            <UserCheck className="h-5 w-5" />
          ) : (
            <ShieldAlert className="h-5 w-5" />
          )}
        </div>

        <h3 className="mt-4 font-display text-lg font-semibold text-white">
          Tu cuenta e inicio de sesión
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          Configura tu nombre de usuario y conecta o cambia tu cuenta de Google.
        </p>

        {noticeMessage && (
          <div className="mt-4 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
            {noticeMessage}
          </div>
        )}

        {/* Username Section */}
        {onSaveUsername && (
          <form onSubmit={handleSaveUsername} className="mt-4 space-y-2">
            <label
              htmlFor="account-username-input"
              className="block text-xs font-medium text-slate-300"
            >
              Nombre de usuario
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <AtSign className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-sky-400" />
                <input
                  id="account-username-input"
                  type="text"
                  maxLength={40}
                  value={draftUsername}
                  onChange={(e) => {
                    setDraftUsername(e.target.value);
                    setError('');
                  }}
                  placeholder="TuNombreDeUsuario"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.05] py-2 pl-8 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/30 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 transition-colors whitespace-nowrap"
              >
                {usernameSaved ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-300">Guardado</span>
                  </>
                ) : (
                  <span>Guardar</span>
                )}
              </button>
            </div>
          </form>
        )}

        {currentUser && (
          <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
            <p className="text-xs text-slate-400">Sesión Google actual</p>
            <p className="mt-0.5 text-sm font-semibold text-white truncate">
              {currentUser.displayName || 'Usuario Google'}
            </p>
            <p className="font-mono-tabular text-xs text-sky-300 truncate">
              {currentUser.email}
            </p>
          </div>
        )}

        {error && (
          <p className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
            {error}
          </p>
        )}

        <div className="mt-5 space-y-2.5">
          {!currentUser ? (
            <button
              type="button"
              disabled={loading}
              onClick={handleSignIn}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-slate-100 transition-colors disabled:opacity-50"
            >
              <GoogleLogoIcon />
              <span>
                {loading ? 'Conectando...' : 'Iniciar sesión con Google'}
              </span>
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={loading}
                onClick={handleSwitch}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors disabled:opacity-50"
              >
                <RefreshCw className="h-4 w-4" />
                <span>
                  {loading
                    ? 'Cambiando cuenta...'
                    : 'Iniciar sesión con otra cuenta de Google'}
                </span>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={handleSignOut}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-200 hover:bg-rose-500/20 transition-colors disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" />
                <span>Cerrar sesión</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/[0.08]"
          >
            Continuar en la tienda
          </button>
        </div>
      </div>
    </div>
  );
}
