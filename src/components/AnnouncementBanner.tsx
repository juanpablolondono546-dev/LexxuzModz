import { useEffect, useState } from 'react';
import { Bell, CheckCircle2, Download, RefreshCw } from 'lucide-react';
import { ActiveAnnouncement } from '../types';

interface AnnouncementBannerProps {
  announcement: ActiveAnnouncement;
  onDismiss: () => void;
  onScrollToUpdates?: () => void;
  isPreview?: boolean;
}

type UpdatePhase = 'idle' | 'downloading' | 'complete';

export function AnnouncementBanner({
  announcement,
  onDismiss,
  isPreview = false,
}: AnnouncementBannerProps) {
  const totalMs = Math.max(2, announcement.durationSeconds) * 1000;
  const [phase, setPhase] = useState<UpdatePhase>('idle');
  const [progress, setProgress] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(announcement.durationSeconds);

  useEffect(() => {
    setPhase('idle');
    setProgress(0);
    setSecondsLeft(announcement.durationSeconds);
  }, [announcement.id, announcement.triggeredAt, announcement.durationSeconds]);

  // Starts downloading ONLY when the user clicks "Descargar"
  useEffect(() => {
    if (phase !== 'downloading') return;

    const startTime = Date.now();
    const interval = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, (elapsed / totalMs) * 100);
      const remaining = Math.max(0, Math.ceil((totalMs - elapsed) / 1000));

      setProgress(pct);
      setSecondsLeft(remaining);

      if (elapsed >= totalMs) {
        window.clearInterval(interval);
        setProgress(100);
        setSecondsLeft(0);
        setPhase('complete');

        if (!isPreview) {
          onDismiss();
          window.setTimeout(() => {
            window.location.reload();
          }, 550);
        }
      }
    }, 40);

    return () => window.clearInterval(interval);
  }, [phase, totalMs, isPreview, onDismiss]);

  const barColor = announcement.barColor || '#38bdf8';

  const handleDownloadClick = () => {
    if (phase === 'idle') {
      setProgress(0);
      setSecondsLeft(announcement.durationSeconds);
      setPhase('downloading');
    } else if (phase === 'complete' && isPreview) {
      setPhase('idle');
      setProgress(0);
      setSecondsLeft(announcement.durationSeconds);
    }
  };

  const card = (
    <div className="glass-modal w-full max-w-lg rounded-2xl p-6 shadow-2xl shadow-black/70">
      <div className="flex items-start gap-3.5">
        <div
          className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06]"
          style={{ color: barColor }}
        >
          <Bell className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="font-semibold" style={{ color: barColor }}>
              Actualización disponible
            </span>
            {announcement.version && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular text-slate-200">
                  {announcement.version}
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular text-slate-300">
              {announcement.durationSeconds}s
            </span>
          </div>
          <h3 className="mt-1.5 font-display text-xl font-semibold text-white">
            {announcement.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            {announcement.message}
          </p>
        </div>
      </div>

      {/* Raised Progress Bar + Single "Descargar" Button */}
      <div className="mt-5 rounded-2xl border border-white/15 bg-[#090d16]/85 p-4 shadow-lg shadow-black/40">
        <div className="flex items-center justify-between text-xs mb-2.5">
          <span className="font-medium text-slate-200">
            {phase === 'idle' && 'Lista para descargar'}
            {phase === 'downloading' && `Descargando... (${secondsLeft}s)`}
            {phase === 'complete' &&
              (isPreview
                ? 'Descarga completada (en la app se recargará)'
                : 'Descarga completada — Recargando...')}
          </span>
          <span
            className="font-mono-tabular font-semibold"
            style={{ color: barColor }}
          >
            {Math.round(progress)}%
          </span>
        </div>

        <div className="h-4 w-full rounded-full border border-white/15 bg-black/60 p-0.5 shadow-inner">
          <div
            className="h-full rounded-full transition-[width] duration-75 ease-linear"
            style={{
              width: `${progress}%`,
              backgroundColor: barColor,
              boxShadow: `0 0 14px ${barColor}80`,
            }}
          />
        </div>

        {/* Sole button: "Descargar" */}
        <button
          type="button"
          onClick={handleDownloadClick}
          disabled={phase === 'downloading'}
          style={phase === 'idle' ? { backgroundColor: barColor } : undefined}
          className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
            phase === 'idle'
              ? 'text-slate-950 hover:opacity-90 shadow-md'
              : phase === 'downloading'
                ? 'cursor-wait border border-white/15 bg-white/[0.08] text-slate-200'
                : 'border border-emerald-400/35 bg-emerald-500/20 text-emerald-300'
          }`}
        >
          {phase === 'idle' && (
            <>
              <Download className="h-4 w-4" />
              <span>Descargar</span>
            </>
          )}
          {phase === 'downloading' && (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              <span>Descargando... {Math.round(progress)}%</span>
            </>
          )}
          {phase === 'complete' && (
            <>
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {isPreview
                  ? 'Completado (clic para reiniciar)'
                  : 'Recargando app...'}
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  if (isPreview) {
    return (
      <div className="relative flex items-center justify-center rounded-2xl border border-white/10 bg-[#060911]/55 p-5 backdrop-blur-2xl">
        {card}
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060911]/50 p-4 backdrop-blur-2xl"
      role="dialog"
      aria-modal="true"
      aria-live="polite"
    >
      {card}
    </div>
  );
}
