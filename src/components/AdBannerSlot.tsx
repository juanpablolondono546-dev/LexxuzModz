import { useState } from 'react';
import { ExternalLink, Server } from 'lucide-react';
import { AdBanner } from '../types';

interface AdBannerSlotProps {
  banner: AdBanner;
  adsEnabled: boolean;
}

export function AdBannerSlot({ banner, adsEnabled }: AdBannerSlotProps) {
  const [imgError, setImgError] = useState(false);

  if (!adsEnabled || !banner.enabled) return null;

  return (
    <section
      aria-label="Espacio publicitario"
      className="mx-auto max-w-7xl px-4 sm:px-6 py-4"
    >
      <div className="glass-surface overflow-hidden rounded-2xl">
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="relative h-40 md:h-auto md:col-span-4 bg-[#0c1018]">
            {banner.imageUrl && !imgError ? (
              <img
                src={banner.imageUrl}
                alt={banner.title}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 to-slate-950">
                <Server className="h-8 w-8 text-sky-400/60" />
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center p-5 sm:p-6 md:col-span-8">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>Publicidad</span>
              <span aria-hidden="true">·</span>
              <span className="text-sky-300 font-medium">{banner.sponsor}</span>
            </div>

            <h3 className="mt-1.5 text-lg font-semibold text-white">
              {banner.title}
            </h3>

            <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">
              {banner.description}
            </p>

            <div className="mt-4">
              <a
                href={banner.ctaUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white hover:border-sky-400/40 hover:bg-white/[0.12] transition-colors whitespace-nowrap"
              >
                <span>{banner.ctaLabel || 'Más información'}</span>
                <ExternalLink className="h-3.5 w-3.5 text-sky-400" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
