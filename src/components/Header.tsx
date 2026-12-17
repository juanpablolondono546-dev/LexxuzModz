import { Lock, Search, UserCircle2, X } from 'lucide-react';
import { VerificationBadgeType } from '../types';
import { VerificationBadge } from './VerificationBadge';

export type StoreTab = 'inicio' | 'catalogo' | 'actualizaciones';

interface HeaderProps {
  storeName: string;
  badgeType: VerificationBadgeType;
  activeTab: StoreTab;
  onTabChange: (tab: StoreTab) => void;
  globalSearch: string;
  onGlobalSearchChange: (val: string) => void;
  currentUsername?: string | null;
  currentUserEmail: string | null;
  onOpenUserLogin: () => void;
  onOpenAdmin: () => void;
}

export function Header({
  storeName,
  badgeType,
  activeTab,
  onTabChange,
  globalSearch,
  onGlobalSearchChange,
  currentUsername,
  currentUserEmail,
  onOpenUserLogin,
  onOpenAdmin,
}: HeaderProps) {
  const tabs: Array<{ id: StoreTab; label: string }> = [
    { id: 'inicio', label: 'Inicio' },
    { id: 'catalogo', label: 'Catálogo' },
    { id: 'actualizaciones', label: 'Actualizaciones' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#080b11]/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3.5">
        <div className="flex flex-wrap items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Brand Title (LEXXUZ) + Verification Badge */}
          <button
            type="button"
            onClick={() => onTabChange('inicio')}
            className="flex items-center gap-2 text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="font-display">{storeName || 'LEXXUZ'}</span>
            <VerificationBadge type={badgeType} size="md" />
          </button>

          {/* Zone 2: Section Tabs + Top Search Bar */}
          <div className="order-3 lg:order-2 flex w-full lg:w-auto lg:flex-1 flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-5">
            <nav
              aria-label="Apartados principales"
              className="flex items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1 shrink-0"
            >
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onTabChange(tab.id)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-sky-500 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            <div className="relative w-full sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => onGlobalSearchChange(e.target.value)}
                placeholder="Buscar paneles o actualizaciones..."
                aria-label="Barra de búsqueda superior"
                className="w-full rounded-xl border border-white/10 bg-white/[0.05] py-2 pl-9 pr-8 text-sm text-white placeholder:text-slate-400 focus:border-sky-400/60 focus:bg-white/[0.08] focus:outline-none transition-colors"
              />
              {globalSearch && (
                <button
                  type="button"
                  onClick={() => onGlobalSearchChange('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Zone 3: User Account (@username / Google) + Discrete Admin Button */}
          <div className="order-2 lg:order-3 flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenUserLogin}
              title={
                currentUsername
                  ? `Usuario: @${currentUsername}${currentUserEmail ? ` (${currentUserEmail})` : ''}`
                  : currentUserEmail
                    ? `Cuenta: ${currentUserEmail}`
                    : 'Configurar usuario o iniciar sesión'
              }
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs font-medium text-slate-200 hover:border-sky-400/40 hover:bg-white/[0.09] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <UserCircle2 className="h-3.5 w-3.5 text-sky-400 shrink-0" />
              <span className="max-w-[130px] truncate">
                {currentUsername
                  ? `@${currentUsername}`
                  : currentUserEmail
                    ? currentUserEmail.split('@')[0]
                    : 'Tu cuenta'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenAdmin}
              title="Acceder al Panel de Administrador"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-white/20 hover:bg-white/[0.08] hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <Lock className="h-3.5 w-3.5 text-slate-400" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
