import { useCallback, useEffect, useState } from 'react';
import { ArrowDownRight, ArrowRight, Bell, LayoutGrid, ShieldCheck } from 'lucide-react';
import { AdBannerSlot } from './components/AdBannerSlot';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminPasswordModal } from './components/AdminPasswordModal';
import { AnnouncementBanner } from './components/AnnouncementBanner';
import {
  BannedAccountScreen,
  DisplayBanInfo,
  PostBanWarningModal,
  UserGoogleAuthModal,
} from './components/BanAndAuthOverlays';
import { BlurredAdsRenderer } from './components/BlurredAdsRenderer';
import { CatalogSection } from './components/CatalogSection';
import { CheckoutModal } from './components/CheckoutModal';
import { FloatingMenuWidget } from './components/FloatingMenuWidget';
import {
  AdblockOverlay,
  GlobalLockScreen,
  SupportButtonAndToast,
} from './components/GlobalOverlays';
import { Header, StoreTab } from './components/Header';
import { UpdatesSection } from './components/UpdatesSection';
import { VerificationBadge } from './components/VerificationBadge';
import { WelcomeOverlay } from './components/WelcomeOverlay';
import { ADMIN_EMAIL } from './firebase';
import { evaluateBanStatus, useAppState } from './hooks/useAppState';
import { PanelItem } from './types';
import { formatCOP } from './utils/format';

export default function App() {
  const {
    state,
    authUser,
    isAdmin,
    currentUsername,
    setCurrentUsername,
    myBanRecord,
    myUsernameBanRecord,
    signInGoogleUser,
    switchGoogleUser,
    signOutUser,
    signOutAdmin,
    updateSettings,
    addPanel,
    updatePanel,
    deletePanel,
    addUpdate,
    editUpdate,
    deleteUpdate,
    launchAnnouncement,
    dismissAnnouncement,
    addBlurredAd,
    updateBlurredAd,
    deleteBlurredAd,
    banUser,
    updateBan,
    deleteBan,
    banUsername,
    updateUsernameBan,
    deleteUsernameBan,
    dismissMyBanWarning,
    createSupportTicket,
    updateSupportTicketStatus,
    deleteSupportTicket,
    deleteVisitor,
    createOrder,
    updateOrderStatus,
    deleteOrder,
    updateBanner,
    updateBuilderProject,
    addScript,
    updateScript,
    deleteScript,
    addAccessKey,
    updateAccessKey,
    deleteAccessKey,
    setShowFloatingMenuOnStore,
    resetAllData,
  } = useAppState();

  const [activeTab, setActiveTab] = useState<StoreTab>('inicio');
  const [globalSearch, setGlobalSearch] = useState('');
  const [selectedPanelForCheckout, setSelectedPanelForCheckout] =
    useState<PanelItem | null>(null);

  // Admin navigation & auth
  const [isAdminView, setIsAdminView] = useState(false);
  const [showAdminAuth, setShowAdminAuth] = useState(false);

  // Regular Google user auth modal + ban clock
  const [showUserLogin, setShowUserLogin] = useState(false);
  const [loginNotice, setLoginNotice] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  // Support centered glass modal
  const [supportModalVisible, setSupportModalVisible] = useState(false);

  // Welcome entry overlay state
  const [hasEnteredApp, setHasEnteredApp] = useState(false);

  // Hero image fallback
  const [heroImgBroken, setHeroImgBroken] = useState(false);

  // Real AdBlock detection + Admin simulation
  const [adblockDetected, setAdblockDetected] = useState(false);

  const checkAdBlocker = useCallback(() => {
    if (!state.settings.monetization.adblockDetectorEnabled) {
      setAdblockDetected(false);
      return;
    }
    if (state.settings.monetization.simulateAdblock) {
      setAdblockDetected(true);
      return;
    }

    try {
      const bait = document.createElement('div');
      bait.className = 'adsbox ad-banner pub_300x250 textAd';
      bait.style.position = 'absolute';
      bait.style.left = '-9999px';
      bait.style.top = '-9999px';
      bait.style.width = '1px';
      bait.style.height = '1px';
      bait.innerHTML = '&nbsp;';
      document.body.appendChild(bait);

      const computed = window.getComputedStyle(bait);
      const blocked =
        bait.offsetHeight === 0 ||
        computed.display === 'none' ||
        computed.visibility === 'hidden';

      document.body.removeChild(bait);
      setAdblockDetected(blocked);
    } catch {
      setAdblockDetected(false);
    }
  }, [
    state.settings.monetization.adblockDetectorEnabled,
    state.settings.monetization.simulateAdblock,
  ]);

  useEffect(() => {
    const timer = window.setTimeout(checkAdBlocker, 400);
    return () => window.clearTimeout(timer);
  }, [checkAdBlocker]);

  const handleTriggerSupport = () => {
    setSupportModalVisible(true);
  };

  const handleGoToTab = (tab: StoreTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetryAdblock = () => {
    if (state.settings.monetization.simulateAdblock) {
      updateSettings((prev) => ({
        ...prev,
        monetization: {
          ...prev.monetization,
          simulateAdblock: false,
        },
      }));
      setAdblockDetected(false);
      return;
    }
    checkAdBlocker();
  };

  const handleOpenAdmin = () => {
    if (isAdmin) {
      setHasEnteredApp(true);
      setIsAdminView(true);
    } else {
      setShowAdminAuth(true);
    }
  };

  // --- ADMIN VIEW (Strictly gated to juanyitopro@gmail.com) ---
  if (isAdminView && isAdmin) {
    return (
      <AdminDashboard
        state={state}
        adminEmail={authUser?.email || ADMIN_EMAIL}
        onExitAdmin={() => setIsAdminView(false)}
        onSignOutAdmin={async () => {
          await signOutAdmin();
          setIsAdminView(false);
        }}
        onUpdateSettings={updateSettings}
        onAddPanel={addPanel}
        onUpdatePanel={updatePanel}
        onDeletePanel={deletePanel}
        onAddUpdate={addUpdate}
        onEditUpdate={editUpdate}
        onDeleteUpdate={deleteUpdate}
        onLaunchAnnouncement={launchAnnouncement}
        onAddBlurredAd={addBlurredAd}
        onUpdateBlurredAd={updateBlurredAd}
        onDeleteBlurredAd={deleteBlurredAd}
        onBanUser={banUser}
        onUpdateBan={updateBan}
        onDeleteBan={deleteBan}
        onBanUsername={banUsername}
        onUpdateUsernameBan={updateUsernameBan}
        onDeleteUsernameBan={deleteUsernameBan}
        onUpdateSupportTicketStatus={updateSupportTicketStatus}
        onDeleteSupportTicket={deleteSupportTicket}
        onDeleteVisitor={deleteVisitor}
        onUpdateOrderStatus={updateOrderStatus}
        onDeleteOrder={deleteOrder}
        onUpdateBanner={updateBanner}
        onUpdateBuilderProject={updateBuilderProject}
        onAddScript={addScript}
        onUpdateScript={updateScript}
        onDeleteScript={deleteScript}
        onAddAccessKey={addAccessKey}
        onUpdateAccessKey={updateAccessKey}
        onDeleteAccessKey={deleteAccessKey}
        onToggleFloatingOnStore={setShowFloatingMenuOnStore}
        onResetAllData={resetAllData}
      />
    );
  }

  const emailBanStatus = isAdmin ? 'none' : evaluateBanStatus(myBanRecord, nowMs);
  const usernameBanStatus = isAdmin
    ? 'none'
    : evaluateBanStatus(myUsernameBanRecord, nowMs);

  const activeBanScreenRecord: DisplayBanInfo | null =
    emailBanStatus === 'banned' && myBanRecord
      ? myBanRecord
      : usernameBanStatus === 'banned' && myUsernameBanRecord
        ? myUsernameBanRecord
        : null;

  const activeWarningLabel: string | null =
    !activeBanScreenRecord &&
    emailBanStatus === 'expired_warning' &&
    myBanRecord
      ? myBanRecord.email
      : !activeBanScreenRecord &&
          usernameBanStatus === 'expired_warning' &&
          myUsernameBanRecord
        ? `@${myUsernameBanRecord.username}`
        : null;

  const { settings } = state;
  const anyGlobalModeActive =
    settings.globalModes.appDisabled.enabled ||
    settings.globalModes.serverDisabled.enabled ||
    settings.globalModes.maintenance.enabled;

  const mainBanner = settings.monetization.banners[0];

  const trimmedGlobal = globalSearch.trim().toLowerCase();
  const matchingPanels = trimmedGlobal
    ? state.panels.filter(
        (p) =>
          p.title.toLowerCase().includes(trimmedGlobal) ||
          p.description.toLowerCase().includes(trimmedGlobal) ||
          p.category.toLowerCase().includes(trimmedGlobal) ||
          p.version.toLowerCase().includes(trimmedGlobal)
      )
    : [];
  const matchingUpdates = trimmedGlobal
    ? state.updates.filter(
        (u) =>
          u.title.toLowerCase().includes(trimmedGlobal) ||
          u.changes.toLowerCase().includes(trimmedGlobal) ||
          u.version.toLowerCase().includes(trimmedGlobal)
      )
    : [];

  return (
    <div id="inicio" className="min-h-screen flex flex-col bg-[#080b11] text-slate-100 relative">
      {/* Subtle Ambient Background Gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/4 h-[460px] w-[460px] rounded-full bg-sky-500/10 blur-[140px]" />
        <div className="absolute bottom-0 right-1/5 h-[380px] w-[380px] rounded-full bg-slate-500/10 blur-[130px]" />
      </div>

      {/* Top Header with Section Tabs + Top Search Bar */}
      <Header
        storeName={settings.storeName}
        badgeType={settings.badgeType}
        activeTab={activeTab}
        onTabChange={handleGoToTab}
        globalSearch={globalSearch}
        onGlobalSearchChange={setGlobalSearch}
        currentUsername={currentUsername || null}
        currentUserEmail={authUser?.email || null}
        onOpenUserLogin={() => {
          setLoginNotice('');
          setShowUserLogin(true);
        }}
        onOpenAdmin={handleOpenAdmin}
      />

      {/* Live Update Screen with Blurred App Background */}
      {state.activeAnnouncement &&
        !anyGlobalModeActive &&
        (hasEnteredApp || !settings.welcomeEnabled) && (
        <AnnouncementBanner
          announcement={state.activeAnnouncement}
          onDismiss={dismissAnnouncement}
          onScrollToUpdates={() => handleGoToTab('actualizaciones')}
        />
      )}

      {/* Main Content By Apartados */}
      <main className="relative z-10 flex-1">
        {/* Global Top Search Quick Results when browsing Inicio */}
        {activeTab === 'inicio' && trimmedGlobal && (
          <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-8 pb-4 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">
                Resultados para &ldquo;{globalSearch.trim()}&rdquo;
              </h2>
              <button
                type="button"
                onClick={() => setGlobalSearch('')}
                className="text-xs text-sky-400 hover:text-sky-300"
              >
                Limpiar búsqueda
              </button>
            </div>

            {matchingPanels.length === 0 && matchingUpdates.length === 0 ? (
              <div className="glass-surface rounded-2xl p-8 text-center text-sm text-slate-400">
                No se encontraron paneles ni actualizaciones que coincidan con tu búsqueda.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {matchingPanels.length > 0 && (
                  <div className="glass-surface rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-sky-300">
                        Paneles encontrados ({matchingPanels.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => handleGoToTab('catalogo')}
                        className="text-xs text-slate-300 hover:text-white"
                      >
                        Ir al Catálogo
                      </button>
                    </div>
                    <div className="divide-y divide-white/10">
                      {matchingPanels.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between gap-3 py-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-white truncate">
                              {p.title}
                            </p>
                            <p className="text-xs text-slate-400">
                              {p.category} · {p.version} · {formatCOP(p.price)}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={!p.serverActive}
                            onClick={() => setSelectedPanelForCheckout(p)}
                            className="rounded-xl bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-40 shrink-0"
                          >
                            {p.serverActive ? 'Comprar' : 'Inactivo'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {matchingUpdates.length > 0 && (
                  <div className="glass-surface rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-sky-300">
                        Actualizaciones encontradas ({matchingUpdates.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => handleGoToTab('actualizaciones')}
                        className="text-xs text-slate-300 hover:text-white"
                      >
                        Ir a Actualizaciones
                      </button>
                    </div>
                    <div className="divide-y divide-white/10">
                      {matchingUpdates.map((u) => (
                        <div key={u.id} className="py-3">
                          <p className="text-sm font-semibold text-white">
                            {u.title}
                          </p>
                          <p className="mt-1 text-xs text-slate-400 line-clamp-2">
                            {u.version} · {u.changes}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* APARTADO 1: INICIO */}
        {activeTab === 'inicio' && (
          <>
            <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-10 pb-8 lg:pt-14 lg:pb-12">
              <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
                <div className="glass-surface flex flex-col justify-between rounded-2xl p-7 sm:p-10 lg:col-span-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                      <span>{settings.storeName}</span>
                      <VerificationBadge type={settings.badgeType} size="sm" />
                      <span aria-hidden="true">·</span>
                      <span className="text-sky-300">Tienda oficial verificada</span>
                    </div>

                    <h1 className="mt-4 font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold leading-[1.12] tracking-tight text-white [text-wrap:balance]">
                      {settings.heroHeadline}
                    </h1>

                    <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
                      {settings.heroSubheadline}
                    </p>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center gap-4 pt-6 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => handleGoToTab('catalogo')}
                      className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap"
                    >
                      <span>Ir al Catálogo</span>
                      <ArrowDownRight className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleGoToTab('actualizaciones')}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-medium text-slate-200 hover:bg-white/[0.09] hover:text-white transition-colors whitespace-nowrap"
                    >
                      <span>Ver Actualizaciones</span>
                    </button>

                    <div className="ml-auto hidden sm:flex items-center gap-2 text-xs text-slate-400">
                      <ShieldCheck className="h-4 w-4 text-emerald-400" />
                      <span>Nequi y Tarjeta</span>
                    </div>
                  </div>
                </div>

                <div className="glass-surface overflow-hidden rounded-2xl lg:col-span-6 min-h-[260px] lg:min-h-[380px]">
                  {!heroImgBroken ? (
                    <img
                      src="/src/assets/images/hero_panel_showcase_1797462083151.jpg"
                      alt="Hardware y panel digital de control"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgBroken(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 to-[#0a0f18] p-10 text-center">
                      <p className="font-display text-xl font-semibold text-slate-300">
                        {settings.storeName}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Quick Section Cards */}
            <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-8">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleGoToTab('catalogo')}
                  className="glass-surface group flex items-center justify-between rounded-2xl p-6 text-left hover:border-sky-400/35 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/15 text-sky-400">
                      <LayoutGrid className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-white">
                        Catálogo de Paneles
                      </h2>
                      <p className="mt-1 text-sm text-slate-400">
                        {state.panels.length} paneles disponibles con filtro por categoría y estado de servidor.
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-slate-400 group-hover:text-sky-400 transition-colors shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => handleGoToTab('actualizaciones')}
                  className="glass-surface group flex items-center justify-between rounded-2xl p-6 text-left hover:border-sky-400/35 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-slate-200">
                      <Bell className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-white">
                        Actualizaciones y Novedades
                      </h2>
                      <p className="mt-1 text-sm text-slate-400">
                        {state.updates.length} notas de versión publicadas con detalle técnico de cambios.
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-slate-400 group-hover:text-sky-400 transition-colors shrink-0" />
                </button>
              </div>
            </section>

            {mainBanner && (
              <AdBannerSlot
                banner={mainBanner}
                adsEnabled={settings.monetization.adsEnabled}
              />
            )}
          </>
        )}

        {/* Custom Blurred Announcements created by Admin (Inline on Inicio + Centered Modal) */}
        <BlurredAdsRenderer
          ads={state.blurredAds}
          onNavigateTab={handleGoToTab}
          showInline={activeTab === 'inicio'}
          showModal={
            !anyGlobalModeActive &&
            (hasEnteredApp || !settings.welcomeEnabled) &&
            !state.activeAnnouncement
          }
        />

        {/* APARTADO 2: CATÁLOGO */}
        {activeTab === 'catalogo' && (
          <>
            <CatalogSection
              panels={state.panels}
              globalSearch={globalSearch}
              onBuyPanel={(panel) => setSelectedPanelForCheckout(panel)}
            />
            {mainBanner && (
              <AdBannerSlot
                banner={mainBanner}
                adsEnabled={settings.monetization.adsEnabled}
              />
            )}
          </>
        )}

        {/* APARTADO 3: ACTUALIZACIONES */}
        {activeTab === 'actualizaciones' && (
          <UpdatesSection
            updates={state.updates}
            globalSearch={globalSearch}
          />
        )}
      </main>

      {/* Clean Footer */}
      <footer className="relative z-10 border-t border-white/10 py-8 mt-8">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-200">{settings.storeName}</span>
            <VerificationBadge type={settings.badgeType} size="sm" />
            <span aria-hidden="true">·</span>
            <span>Todos los derechos reservados</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleGoToTab('inicio')}
              className="hover:text-white transition-colors"
            >
              Inicio
            </button>
            <button
              type="button"
              onClick={() => handleGoToTab('catalogo')}
              className="hover:text-white transition-colors"
            >
              Catálogo
            </button>
            <button
              type="button"
              onClick={() => handleGoToTab('actualizaciones')}
              className="hover:text-white transition-colors"
            >
              Actualizaciones
            </button>
            <button
              type="button"
              onClick={handleOpenAdmin}
              className="hover:text-white transition-colors"
            >
              Administración
            </button>
          </div>
        </div>
      </footer>

      {/* Checkout Modal (Warning -> Nequi / Card -> Order Registered) */}
      {selectedPanelForCheckout && (
        <CheckoutModal
          panel={selectedPanelForCheckout}
          nequiHolder={settings.nequiHolder}
          nequiNumber={settings.nequiNumber}
          defaultUsername={currentUsername}
          defaultEmail={authUser?.email || ''}
          onClose={() => setSelectedPanelForCheckout(null)}
          onConfirmOrder={createOrder}
        />
      )}

      {/* Global Lock Screen (Maintenance / Server Disabled / App Disabled) */}
      {anyGlobalModeActive && (
        <GlobalLockScreen
          settings={settings}
          onContactSupport={handleTriggerSupport}
          onOpenAdmin={handleOpenAdmin}
        />
      )}

      {/* Anti-Adblock Overlay */}
      {!anyGlobalModeActive &&
        settings.monetization.adblockDetectorEnabled &&
        adblockDetected && (
          <AdblockOverlay
            onRetry={handleRetryAdblock}
            onOpenAdmin={handleOpenAdmin}
          />
        )}

      {/* Welcome Entry Overlay: Bienvenidos a LexxuzModzs✓ + Username + Accesar */}
      {!hasEnteredApp && settings.welcomeEnabled && !anyGlobalModeActive && (
        <WelcomeOverlay
          title={settings.welcomeTitle}
          badgeType={settings.badgeType}
          initialUsername={currentUsername}
          onEnter={(enteredName) => {
            setCurrentUsername(enteredName);
            setHasEnteredApp(true);
          }}
        />
      )}

      {/* Exclusive Google Admin Auth Modal */}
      {showAdminAuth && (
        <AdminPasswordModal
          currentUser={authUser}
          onClose={() => setShowAdminAuth(false)}
          onSuccess={() => {
            setShowAdminAuth(false);
            setHasEnteredApp(true);
            setIsAdminView(true);
          }}
        />
      )}

      {/* Optional Live Floating Menu Widget configured from Admin */}
      {state.showFloatingMenuOnStore && !anyGlobalModeActive && (
        <FloatingMenuWidget
          project={state.builderProject}
          accessKeys={state.accessKeys}
          isStoreOverlay
          onCloseOverlay={() => setShowFloatingMenuOnStore(false)}
        />
      )}

      {/* Global Support Button + Centered Blurred "Soporte contactado" Screen */}
      <SupportButtonAndToast
        supportToastVisible={supportModalVisible}
        supportWhatsApp={settings.supportWhatsApp}
        currentUsername={currentUsername || null}
        currentUserEmail={authUser?.email || null}
        onTriggerSupport={handleTriggerSupport}
        onSubmitSupportMessage={createSupportTicket}
        onDismissToast={() => setSupportModalVisible(false)}
      />

      {/* User Account (Username + Google Login / Logout / Switch Account) Modal */}
      {showUserLogin && (
        <UserGoogleAuthModal
          currentUser={authUser}
          currentUsername={currentUsername}
          onSaveUsername={(uname) => setCurrentUsername(uname)}
          noticeMessage={loginNotice}
          onSignInGoogle={signInGoogleUser}
          onSwitchGoogle={switchGoogleUser}
          onSignOut={signOutUser}
          onClose={() => {
            setShowUserLogin(false);
            setLoginNotice('');
          }}
        />
      )}

      {/* Banned User Lock Screen -> "Ok" clears session/logs out and opens Login Modal */}
      {activeBanScreenRecord && (
        <BannedAccountScreen
          ban={activeBanScreenRecord}
          onOkToLogin={() => {
            void (async () => {
              await signOutUser();
              setCurrentUsername('');
              setLoginNotice(
                'Tu cuenta anterior está baneada. Puedes ingresar otro nombre de usuario o iniciar sesión con otra cuenta de Google.'
              );
              setShowUserLogin(true);
            })();
          }}
        />
      )}

      {/* Post-Temporary-Ban Exclusive Warning Modal */}
      {activeWarningLabel && (
        <PostBanWarningModal
          accountLabel={activeWarningLabel}
          onAcknowledge={() => {
            void dismissMyBanWarning();
          }}
        />
      )}
    </div>
  );
}
