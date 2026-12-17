import { useState } from 'react';
import {
  CheckCircle2,
  Headphones,
  Lock,
  MessageCircle,
  PowerOff,
  RefreshCw,
  ServerOff,
  ShieldAlert,
  Wrench,
  X,
} from 'lucide-react';
import { StoreSettings } from '../types';

interface GlobalLockScreenProps {
  settings: StoreSettings;
  onContactSupport: () => void;
  onOpenAdmin: () => void;
  previewMode?: 'maintenance' | 'serverDisabled' | 'appDisabled' | null;
  onClosePreview?: () => void;
}

export function GlobalLockScreen({
  settings,
  onContactSupport,
  onOpenAdmin,
  previewMode = null,
  onClosePreview,
}: GlobalLockScreenProps) {
  const { maintenance, serverDisabled, appDisabled } = settings.globalModes;

  const activeKey =
    previewMode ??
    (appDisabled.enabled
      ? 'appDisabled'
      : serverDisabled.enabled
        ? 'serverDisabled'
        : maintenance.enabled
          ? 'maintenance'
          : null);

  if (!activeKey) return null;

  const configMap = {
    maintenance: {
      title: 'Modo Mantenimiento',
      subtitle: 'Plataforma en actualización',
      message: maintenance.message,
      icon: Wrench,
      accentClass: 'border-amber-400/25 bg-amber-500/15 text-amber-400',
    },
    serverDisabled: {
      title: 'Modo Servidor Desactivado',
      subtitle: 'Servicios temporalmente fuera de línea',
      message: serverDisabled.message,
      icon: ServerOff,
      accentClass: 'border-rose-400/25 bg-rose-500/15 text-rose-400',
    },
    appDisabled: {
      title: 'Modo App Desactivada',
      subtitle: 'Acceso pausado por administración',
      message: appDisabled.message,
      icon: PowerOff,
      accentClass: 'border-slate-400/25 bg-slate-500/15 text-slate-300',
    },
  };

  const current = configMap[activeKey];
  const Icon = current.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#07090f]/85 p-4 backdrop-blur-2xl">
      <div className="glass-modal relative w-full max-w-md rounded-2xl p-7 text-center shadow-2xl">
        {previewMode && onClosePreview && (
          <button
            type="button"
            onClick={onClosePreview}
            className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.06] px-2.5 py-1 text-xs text-slate-200 hover:bg-white/[0.12]"
          >
            <X className="h-3.5 w-3.5" />
            <span>Cerrar vista previa</span>
          </button>
        )}

        <div
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border ${current.accentClass}`}
        >
          <Icon className="h-7 w-7" />
        </div>

        <p className="mt-4 text-xs font-medium text-slate-400">{current.subtitle}</p>
        <h2 className="mt-1 text-2xl font-semibold text-white">{current.title}</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">{current.message}</p>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={onContactSupport}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap"
          >
            <Headphones className="h-4 w-4" />
            <span>Contactar a soporte</span>
          </button>

          {!previewMode && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/[0.1] hover:text-white transition-colors whitespace-nowrap"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Acceso Admin</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface AdblockOverlayProps {
  onRetry: () => void;
  onOpenAdmin: () => void;
}

export function AdblockOverlay({ onRetry, onOpenAdmin }: AdblockOverlayProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#07090f]/85 p-4 backdrop-blur-2xl">
      <div className="glass-modal w-full max-w-md rounded-2xl p-7 text-center shadow-2xl">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-500/15 text-amber-400">
          <ShieldAlert className="h-7 w-7" />
        </div>

        <h2 className="mt-4 text-2xl font-semibold text-white">
          Bloqueador de anuncios detectado
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          Para continuar navegando y mantener los servidores activos, por favor desactiva tu AdBlocker en este sitio y presiona reintentar.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Ya lo desactivé, reintentar</span>
          </button>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/[0.1] hover:text-white transition-colors whitespace-nowrap"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Admin</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface SupportButtonAndToastProps {
  supportToastVisible: boolean;
  supportWhatsApp: string;
  currentUsername?: string | null;
  currentUserEmail?: string | null;
  onTriggerSupport: () => void;
  onSubmitSupportMessage: (payload: {
    message: string;
    username?: string;
    userEmail?: string;
  }) => void;
  onDismissToast: () => void;
}

export function SupportButtonAndToast({
  supportToastVisible,
  supportWhatsApp,
  currentUsername,
  currentUserEmail,
  onTriggerSupport,
  onSubmitSupportMessage,
  onDismissToast,
}: SupportButtonAndToastProps) {
  const [errorText, setErrorText] = useState('');
  const [contactInput, setContactInput] = useState('');

  const cleanPhone = supportWhatsApp.replace(/\D/g, '');
  const waUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
        errorText.trim()
          ? `Hola, necesito ayuda: ${errorText.trim()}`
          : 'Hola, necesito ayuda con un panel.'
      )}`
    : '#';

  const handleCloseAndSend = () => {
    const trimmed = errorText.trim();
    if (trimmed) {
      onSubmitSupportMessage({
        message: trimmed,
        username: currentUsername?.trim() || 'Invitado',
        userEmail: currentUserEmail || contactInput.trim() || 'Sin Google',
      });
    }
    setErrorText('');
    setContactInput('');
    onDismissToast();
  };

  return (
    <>
      {/* Centered Glassmorphism Support Modal */}
      {supportToastVisible && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          aria-labelledby="support-modal-title"
          onClick={handleCloseAndSend}
        >
          <div
            className="glass-modal relative w-full max-w-md rounded-2xl p-6 sm:p-7 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handleCloseAndSend}
              aria-label="Cerrar pantalla de soporte"
              className="absolute right-4 top-4 rounded-xl p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>

            <h3
              id="support-modal-title"
              className="mt-3 font-display text-2xl font-semibold text-white"
            >
              Soporte contactado
            </h3>

            {currentUsername && (
              <p className="mt-1 font-mono-tabular text-xs text-sky-300">
                Cuenta: @{currentUsername}
              </p>
            )}

            <div className="mt-4 text-left space-y-3">
              <div>
                <label
                  htmlFor="support-error-input"
                  className="block text-xs font-semibold uppercase tracking-wide text-sky-300 mb-1.5"
                >
                  Describe el Error
                </label>
                <textarea
                  id="support-error-input"
                  rows={4}
                  value={errorText}
                  onChange={(e) => setErrorText(e.target.value)}
                  placeholder="Describe el error o problema que estás presentando..."
                  className="w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-sky-400/70 focus:outline-none"
                />
              </div>

              {!currentUserEmail && (
                <div>
                  <label
                    htmlFor="support-contact-input"
                    className="block text-[11px] font-medium text-slate-400 mb-1"
                  >
                    Tu correo o contacto (opcional)
                  </label>
                  <input
                    id="support-contact-input"
                    type="text"
                    value={contactInput}
                    onChange={(e) => setContactInput(e.target.value)}
                    placeholder="tu@correo.com o WhatsApp"
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none"
                  />
                </div>
              )}

              <p className="text-[11px] text-slate-400">
                Al escribir tu mensaje y presionar <strong className="text-slate-200">Cerrar</strong>, llegará directo al Panel de Administrador.
              </p>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-3">
              {cleanPhone && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-2.5 text-sm font-medium text-emerald-300 hover:bg-emerald-500/25 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Ir a WhatsApp</span>
                </a>
              )}

              <button
                type="button"
                onClick={handleCloseAndSend}
                className="inline-flex w-full sm:flex-1 items-center justify-center rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Floating Support Button */}
      <button
        type="button"
        onClick={onTriggerSupport}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#111827]/85 px-4 py-2.5 text-sm font-medium text-white shadow-xl backdrop-blur-xl hover:border-sky-400/40 hover:bg-[#162033]/90 transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
      >
        <Headphones className="h-4 w-4 text-sky-400" />
        <span>Contactar a soporte</span>
      </button>
    </>
  );
}
