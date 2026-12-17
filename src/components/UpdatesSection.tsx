import { useState } from 'react';
import { Calendar, Search, Sparkles, X } from 'lucide-react';
import { UpdateItem } from '../types';
import { formatDate } from '../utils/format';

interface UpdatesSectionProps {
  updates: UpdateItem[];
  globalSearch: string;
}

export function UpdatesSection({ updates, globalSearch }: UpdatesSectionProps) {
  const [search, setSearch] = useState('');

  const combinedQuery = (search || globalSearch).trim().toLowerCase();

  const filteredUpdates = updates.filter((u) => {
    if (!combinedQuery) return true;
    return (
      u.title.toLowerCase().includes(combinedQuery) ||
      u.changes.toLowerCase().includes(combinedQuery) ||
      u.version.toLowerCase().includes(combinedQuery) ||
      u.date.toLowerCase().includes(combinedQuery)
    );
  });

  return (
    <section
      id="actualizaciones"
      className="mx-auto max-w-7xl border-t border-white/10 px-4 sm:px-6 py-14"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Actualizaciones y Anuncios
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Historial oficial de mejoras, parches de compatibilidad y novedades publicadas.
          </p>
        </div>

        {/* Dedicated Updates Search */}
        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar actualización o versión..."
            aria-label="Buscar en actualizaciones"
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2.5 pl-9 pr-8 text-sm text-white placeholder:text-slate-400 focus:border-sky-400/60 focus:bg-white/[0.07] focus:outline-none transition-colors"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Limpiar búsqueda de actualizaciones"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {filteredUpdates.length === 0 ? (
        <div className="glass-surface mt-8 rounded-2xl p-10 text-center">
          <p className="text-base font-medium text-white">
            Sin actualizaciones coincidentes
          </p>
          <p className="mt-1 text-sm text-slate-400">
            No hay registros que coincidan con tu búsqueda actual.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredUpdates.map((upd) => (
            <article
              key={upd.id}
              className="glass-surface rounded-2xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="font-mono-tabular font-medium text-sky-300">
                    {upd.version}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span>{formatDate(upd.date)}</span>
                  </span>
                </div>

                <h3 className="mt-2.5 text-lg font-semibold text-white">
                  {upd.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {upd.changes}
                </p>
              </div>

              {upd.buttons.some((b) => b.action === 'url' && b.url) && (
                <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                  {upd.buttons
                    .filter((b) => b.action === 'url' && b.url)
                    .map((btn) => (
                      <a
                        key={btn.id}
                        href={btn.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-sky-300 hover:bg-white/[0.12] transition-colors"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>{btn.label}</span>
                      </a>
                    ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
