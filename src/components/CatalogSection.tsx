import { useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Search,
  ServerOff,
  ShoppingBag,
  X,
} from 'lucide-react';
import { PanelCategory, PanelItem } from '../types';
import { formatCOP } from '../utils/format';

interface CatalogSectionProps {
  panels: PanelItem[];
  globalSearch: string;
  onBuyPanel: (panel: PanelItem) => void;
}

const CATEGORIES: Array<'Todos' | PanelCategory> = [
  'Todos',
  'Rendimiento',
  'Seguridad',
  'Control',
  'Utilidad',
];

export function CatalogSection({
  panels,
  globalSearch,
  onBuyPanel,
}: CatalogSectionProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Todos' | PanelCategory>('Todos');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const combinedQuery = (search || globalSearch).trim().toLowerCase();

  const filteredPanels = panels.filter((panel) => {
    const matchesCategory =
      selectedCategory === 'Todos' || panel.category === selectedCategory;
    if (!matchesCategory) return false;
    if (!combinedQuery) return true;
    return (
      panel.title.toLowerCase().includes(combinedQuery) ||
      panel.description.toLowerCase().includes(combinedQuery) ||
      panel.version.toLowerCase().includes(combinedQuery) ||
      panel.category.toLowerCase().includes(combinedQuery)
    );
  });

  return (
    <section id="catalogo" className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Catálogo de Paneles
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Licencias digitales con activación directa y estado de servidor en tiempo real.
          </p>
        </div>

        {/* Dedicated Catalog Search + Category Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative min-w-[240px]">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar en catálogo..."
              aria-label="Buscar en catálogo de paneles"
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2.5 pl-9 pr-8 text-sm text-white placeholder:text-slate-400 focus:border-sky-400/60 focus:bg-white/[0.07] focus:outline-none transition-colors"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Limpiar búsqueda de catálogo"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div
            className="flex items-center gap-1 overflow-x-auto rounded-xl border border-white/10 bg-white/[0.03] p-1"
            role="tablist"
            aria-label="Filtrar por categoría"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredPanels.length === 0 ? (
        <div className="glass-surface mt-8 rounded-2xl p-10 text-center">
          <p className="text-base font-medium text-white">
            No se encontraron paneles para esa búsqueda
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Prueba limpiando los filtros o cambiando el término de búsqueda.
          </p>
          {(search || selectedCategory !== 'Todos') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('Todos');
              }}
              className="mt-4 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2 text-xs font-medium text-white hover:bg-white/[0.12] transition-colors"
            >
              Restablecer filtros
            </button>
          )}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPanels.map((panel) => {
            const imgBroken = failedImages[panel.id];
            return (
              <article
                key={panel.id}
                className="glass-surface group flex flex-col overflow-hidden rounded-2xl transition-transform duration-200 hover:-translate-y-0.5"
              >
                {/* 4:3 Media Frame */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0c1018]">
                  {panel.imageUrl && !imgBroken ? (
                    <img
                      src={panel.imageUrl}
                      alt={panel.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [panel.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-[#101827] to-[#0b0f17] p-6 text-center">
                      <Cpu className="h-10 w-10 text-sky-400/70" />
                      <span className="mt-2 text-xs font-medium text-slate-400">
                        {panel.title}
                      </span>
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d121c] via-transparent to-transparent opacity-70" />
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-5">
                  {/* Unboxed Metadata Line (Zero-Pill Rule) */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span>{panel.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular text-slate-300">
                      {panel.version}
                    </span>
                    <span aria-hidden="true">·</span>
                    {panel.serverActive ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Servidor activo</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-400 font-medium">
                        <ServerOff className="h-3.5 w-3.5" />
                        <span>Servidor desactivado</span>
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 text-lg font-semibold text-white">
                    {panel.title}
                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-300 line-clamp-3">
                    {panel.description}
                  </p>

                  {/* Price & Action Footer */}
                  <div className="mt-5 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
                    <div>
                      <span className="block text-xs text-slate-400">Licencia</span>
                      <span className="font-mono-tabular text-lg font-semibold text-white">
                        {formatCOP(panel.price)}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={!panel.serverActive}
                      onClick={() => onBuyPanel(panel)}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        panel.serverActive
                          ? 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                          : 'cursor-not-allowed border border-white/10 bg-white/[0.04] text-slate-500'
                      }`}
                    >
                      <ShoppingBag className="h-4 w-4" />
                      <span>{panel.serverActive ? 'Comprar' : 'No disponible'}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
