import { useState } from 'react';
import { ArrowUpRight, Megaphone, X } from 'lucide-react';
import { BlurredAdBlurLevel, BlurredAdItem } from '../types';
import { StoreTab } from './Header';

interface BlurredAdsRendererProps {
  ads: BlurredAdItem[];
  onNavigateTab?: (tab: StoreTab) => void;
  showInline?: boolean;
  showModal?: boolean;
}

function getBlurClasses(level: BlurredAdBlurLevel): string {
  switch (level) {
    case 'sm':
      return 'backdrop-blur-md bg-[#0d1320]/70';
    case 'md':
      return 'backdrop-blur-xl bg-[#0b101b]/75';
    case 'xl':
    default:
      return 'backdrop-blur-2xl bg-[#090d16]/80';
  }
}

function getBackdropModalBlur(level: BlurredAdBlurLevel): string {
  switch (level) {
    case 'sm':
      return 'backdrop-blur-md bg-black/55';
    case 'md':
      return 'backdrop-blur-xl bg-black/65';
    case 'xl':
    default:
      return 'backdrop-blur-2xl bg-black/75';
  }
}

export function BlurredAdCard({
  ad,
  onNavigateTab,
  onDismissModal,
  isModal = false,
}: {
  ad: BlurredAdItem;
  onNavigateTab?: (tab: StoreTab) => void;
  onDismissModal?: () => void;
  isModal?: boolean;
}) {
  const [imgBroken, setImgBroken] = useState(false);

  const handleAction = () => {
    const url = (ad.buttonUrl || '').trim();
    if (url === '#catalogo') {
      onNavigateTab?.('catalogo');
      onDismissModal?.();
      return;
    }
    if (url === '#actualizaciones') {
      onNavigateTab?.('actualizaciones');
      onDismissModal?.();
      return;
    }
    if (url === '#inicio') {
      onNavigateTab?.('inicio');
      onDismissModal?.();
      return;
    }
    if (!url) {
      onDismissModal?.();
    }
  };

  const isExternalLink =
    Boolean(ad.buttonUrl?.trim()) &&
    !ad.buttonUrl?.trim().startsWith('#');

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-white/15 shadow-2xl ${
        isModal ? 'w-full max-w-lg' : 'w-full'
      }`}
    >
      {/* Optional Blurred Image Layer */}
      {ad.imageUrl && !imgBroken && (
        <img
          src={ad.imageUrl}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setImgBroken(true)}
          className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-md"
        />
      )}

      {/* Subtle Accent Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full opacity-25 blur-3xl"
        style={{ backgroundColor: ad.accentColor || '#38bdf8' }}
      />

      {/* Frosted Glass Layer */}
      <div
        className={`relative z-10 p-6 sm:p-8 ${getBlurClasses(ad.blurLevel)}`}
      >
        <div
          className="mb-4 h-1 w-14 rounded-full"
          style={{ backgroundColor: ad.accentColor || '#38bdf8' }}
        />

        {isModal && onDismissModal && (
          <button
            type="button"
            onClick={onDismissModal}
            aria-label="Cerrar anuncio"
            className="absolute right-4 top-4 rounded-xl border border-white/10 bg-white/[0.06] p-2 text-slate-300 hover:bg-white/[0.14] hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {ad.kicker.trim() && (
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
            <Megaphone
              className="h-3.5 w-3.5 shrink-0"
              style={{ color: ad.accentColor || '#38bdf8' }}
            />
            <span>{ad.kicker}</span>
          </div>
        )}

        <h3 className="mt-2 font-display text-xl sm:text-2xl font-semibold text-white [text-wrap:balance]">
          {ad.title || 'Anuncio'}
        </h3>

        {ad.texts.length > 0 && (
          <div className="mt-3 space-y-2.5 text-sm sm:text-[15px] leading-relaxed text-slate-200">
            {ad.texts
              .filter((t) => t.trim().length > 0)
              .map((text, idx) => (
                <p key={idx} className="whitespace-pre-line">
                  {text}
                </p>
              ))}
          </div>
        )}

        {(ad.buttonLabel?.trim() || isModal) && (
          <div className="mt-6 flex flex-wrap items-center gap-3 pt-4 border-t border-white/10">
            {ad.buttonLabel?.trim() &&
              (isExternalLink ? (
                <a
                  href={ad.buttonUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-950 transition-opacity hover:opacity-90"
                  style={{ backgroundColor: ad.accentColor || '#38bdf8' }}
                >
                  <span>{ad.buttonLabel}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleAction}
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-950 transition-opacity hover:opacity-90"
                  style={{ backgroundColor: ad.accentColor || '#38bdf8' }}
                >
                  <span>{ad.buttonLabel}</span>
                </button>
              ))}

            {isModal && onDismissModal && (
              <button
                type="button"
                onClick={onDismissModal}
                className="rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/[0.12]"
              >
                Cerrar
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function BlurredAdsRenderer({
  ads,
  onNavigateTab,
  showInline = true,
  showModal = true,
}: BlurredAdsRendererProps) {
  const [dismissedModalIds, setDismissedModalIds] = useState<string[]>([]);

  const enabledAds = ads.filter((a) => a.enabled);
  const inlineAds = showInline
    ? enabledAds.filter((a) => a.placement === 'inline')
    : [];
  const modalAds = showModal
    ? enabledAds.filter(
        (a) => a.placement === 'modal' && !dismissedModalIds.includes(a.id)
      )
    : [];

  const activeModal = modalAds[0];

  return (
    <>
      {inlineAds.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-8 space-y-5">
          {inlineAds.map((ad) => (
            <BlurredAdCard
              key={ad.id}
              ad={ad}
              onNavigateTab={onNavigateTab}
            />
          ))}
        </section>
      )}

      {activeModal && (
        <div
          className={`fixed inset-0 z-40 flex items-center justify-center p-4 ${getBackdropModalBlur(
            activeModal.blurLevel
          )}`}
          role="dialog"
          aria-modal="true"
        >
          <BlurredAdCard
            ad={activeModal}
            isModal
            onNavigateTab={onNavigateTab}
            onDismissModal={() =>
              setDismissedModalIds((prev) => [...prev, activeModal.id])
            }
          />
        </div>
      )}
    </>
  );
}
