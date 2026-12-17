import { useEffect, useState } from 'react';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import { AlertTriangle, LogOut, ShieldCheck, X } from 'lucide-react';
import {
  ADMIN_EMAIL,
  auth,
  googleProvider,
  isAuthorizedAdmin,
} from '../firebase';

interface AdminPasswordModalProps {
  currentUser: User | null;
  onSuccess: () => void;
  onClose: () => void;
}

export function AdminPasswordModal({
  currentUser,
  onSuccess,
  onClose,
}: AdminPasswordModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const authorized = isAuthorizedAdmin(currentUser);

  useEffect(() => {
    if (authorized) {
      onSuccess();
    }
  }, [authorized, onSuccess]);

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (isAuthorizedAdmin(result.user)) {
        onSuccess();
      } else {
        setError(
          `Acceso denegado para ${result.user.email || 'esta cuenta'}. Solo ${ADMIN_EMAIL} puede ver y editar el Panel de Administrador.`
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('popup-closed-by-user')) {
        setError('No se pudo completar el inicio de sesión con Google.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchAccount = async () => {
    setError('');
    setLoading(true);
    try {
      await signOut(auth);
      const result = await signInWithPopup(auth, googleProvider);
      if (isAuthorizedAdmin(result.user)) {
        onSuccess();
      } else {
        setError(
          `Acceso denegado para ${result.user.email || 'esta cuenta'}. Solo ${ADMIN_EMAIL} tiene permisos de administrador.`
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('popup-closed-by-user')) {
        setError('Error al cambiar de cuenta de Google.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setError('');
  };

  const wrongAccountSignedIn = Boolean(currentUser && !authorized);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-lg"
      role="dialog"
      aria-modal="true"
    >
      <div className="glass-modal relative w-full max-w-md rounded-2xl p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar acceso de administrador"
          className="absolute right-4 top-4 rounded-xl p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/15 text-sky-400">
          <ShieldCheck className="h-5 w-5" />
        </div>

        <h3 className="mt-4 font-display text-lg font-semibold text-white">
          Acceso Exclusivo de Administrador
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
          Inicia sesión con tu cuenta autorizada de Google para ver y editar el panel de control.
        </p>

        {wrongAccountSignedIn && (
          <div className="mt-4 rounded-xl border border-rose-500/35 bg-rose-500/15 p-3.5 text-xs text-rose-200 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-rose-100">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-300" />
              <span>Cuenta no autorizada</span>
            </div>
            <p className="leading-relaxed">
              Sesión actual:{' '}
              <span className="font-mono-tabular font-semibold text-white">
                {currentUser?.email || 'Sin correo'}
              </span>
              . Solo el propietario verificado tiene acceso al Panel de Admin.
            </p>
          </div>
        )}

        {error && !wrongAccountSignedIn && (
          <p className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
            {error}
          </p>
        )}

        <div className="mt-5 space-y-2.5">
          {!wrongAccountSignedIn ? (
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleLogin}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-slate-100 transition-colors disabled:opacity-50"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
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
              <span>
                {loading ? 'Verificando cuenta...' : 'Continuar con Google'}
              </span>
            </button>
          ) : (
            <div className="flex flex-col gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={handleSwitchAccount}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors disabled:opacity-50"
              >
                <span>
                  {loading ? 'Cambiando cuenta...' : 'Cambiar cuenta de Google'}
                </span>
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/[0.1]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Cerrar sesión actual</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/[0.08]"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
