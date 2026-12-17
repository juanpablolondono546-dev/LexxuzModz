import React, { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Bell,
  Check,
  CheckCircle2,
  Code2,
  Cpu,
  Eye,
  KeyRound,
  Layers,
  LayoutGrid,
  LogOut,
  Megaphone,
  Plus,
  Power,
  RotateCcw,
  Save,
  Server,
  ServerOff,
  ShieldAlert,
  ShieldBan,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { PRESET_IMAGES } from '../data/defaultData';
import {
  AccessCredential,
  ActiveAnnouncement,
  AdBanner,
  AnnouncementButton,
  AnnouncementButtonAction,
  AppState,
  BanRecord,
  BanType,
  BlurredAdItem,
  OrderStatus,
  PanelCategory,
  PanelItem,
  SavedScript,
  StoreSettings,
  SupportTicketStatus,
  UpdateItem,
  UsernameBanRecord,
  VerificationBadgeType,
  VisualCanvasProject,
} from '../types';
import { formatCOP, formatDate, formatDateTime } from '../utils/format';
import { AdBannerSlot } from './AdBannerSlot';
import { AnnouncementBanner } from './AnnouncementBanner';
import { GlobalLockScreen } from './GlobalOverlays';
import { VerificationBadge } from './VerificationBadge';
import { AccessKeysTab } from './admin/AccessKeysTab';
import { ActivitySupportTab } from './admin/ActivitySupportTab';
import { BansTab } from './admin/BansTab';
import { BlurredAdsTab } from './admin/BlurredAdsTab';
import { ScriptsTab } from './admin/ScriptsTab';
import { VisualBuilderTab } from './admin/VisualBuilderTab';

interface AdminDashboardProps {
  state: AppState;
  adminEmail: string;
  onExitAdmin: () => void;
  onSignOutAdmin: () => void;
  onUpdateSettings: (updater: (prev: StoreSettings) => StoreSettings) => void;
  onAddPanel: (panel: Omit<PanelItem, 'id'>) => void;
  onUpdatePanel: (id: string, patch: Partial<PanelItem>) => void;
  onDeletePanel: (id: string) => void;
  onAddUpdate: (update: Omit<UpdateItem, 'id'>, launchAnnouncement: boolean) => void;
  onEditUpdate: (
    id: string,
    patch: Partial<UpdateItem>,
    launchAnnouncement?: boolean
  ) => void;
  onDeleteUpdate: (id: string) => void;
  onLaunchAnnouncement: (
    announcement: Omit<ActiveAnnouncement, 'id' | 'triggeredAt'>
  ) => void;
  onAddBlurredAd: (ad: Omit<BlurredAdItem, 'id' | 'createdAt'>) => void;
  onUpdateBlurredAd: (id: string, patch: Partial<BlurredAdItem>) => void;
  onDeleteBlurredAd: (id: string) => void;
  onBanUser: (input: {
    email: string;
    banType: BanType;
    durationDays: number;
    reason: string;
  }) => void;
  onUpdateBan: (id: string, patch: Partial<BanRecord>) => void;
  onDeleteBan: (id: string) => void;
  onBanUsername: (input: {
    username: string;
    banType: BanType;
    durationDays: number;
    reason: string;
  }) => void;
  onUpdateUsernameBan: (id: string, patch: Partial<UsernameBanRecord>) => void;
  onDeleteUsernameBan: (id: string) => void;
  onUpdateSupportTicketStatus: (id: string, status: SupportTicketStatus) => void;
  onDeleteSupportTicket: (id: string) => void;
  onDeleteVisitor: (id: string) => void;
  onUpdateOrderStatus: (id: string, status: OrderStatus) => void;
  onDeleteOrder: (id: string) => void;
  onUpdateBanner: (id: string, patch: Partial<AdBanner>) => void;
  onUpdateBuilderProject: (
    updater: (prev: VisualCanvasProject) => VisualCanvasProject
  ) => void;
  onAddScript: (script: Omit<SavedScript, 'id' | 'updatedAt'>) => void;
  onUpdateScript: (id: string, patch: Partial<SavedScript>) => void;
  onDeleteScript: (id: string) => void;
  onAddAccessKey: (cred: Omit<AccessCredential, 'id'>) => void;
  onUpdateAccessKey: (id: string, patch: Partial<AccessCredential>) => void;
  onDeleteAccessKey: (id: string) => void;
  onToggleFloatingOnStore: (visible: boolean) => void;
  onResetAllData: () => void;
}

type AdminTab =
  | 'orders'
  | 'activity'
  | 'bans'
  | 'blurredAds'
  | 'builder'
  | 'scripts'
  | 'keys'
  | 'panels'
  | 'identity'
  | 'updates'
  | 'modes'
  | 'monetization';

const CATEGORIES: PanelCategory[] = [
  'Rendimiento',
  'Seguridad',
  'Control',
  'Utilidad',
];

export function AdminDashboard({
  state,
  adminEmail,
  onExitAdmin,
  onSignOutAdmin,
  onUpdateSettings,
  onAddPanel,
  onUpdatePanel,
  onDeletePanel,
  onAddUpdate,
  onEditUpdate,
  onDeleteUpdate,
  onLaunchAnnouncement,
  onAddBlurredAd,
  onUpdateBlurredAd,
  onDeleteBlurredAd,
  onBanUser,
  onUpdateBan,
  onDeleteBan,
  onBanUsername,
  onUpdateUsernameBan,
  onDeleteUsernameBan,
  onUpdateSupportTicketStatus,
  onDeleteSupportTicket,
  onDeleteVisitor,
  onUpdateOrderStatus,
  onDeleteOrder,
  onUpdateBanner,
  onUpdateBuilderProject,
  onAddScript,
  onUpdateScript,
  onDeleteScript,
  onAddAccessKey,
  onUpdateAccessKey,
  onDeleteAccessKey,
  onToggleFloatingOnStore,
  onResetAllData,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [saveNotice, setSaveNotice] = useState('');

  const showSaved = (msg: string) => {
    setSaveNotice(msg);
    window.setTimeout(() => setSaveNotice(''), 2500);
  };

  // --- TAB: PANELS FORM STATE ---
  const [editingPanelId, setEditingPanelId] = useState<string | null>(null);
  const [panelTitle, setPanelTitle] = useState('');
  const [panelDesc, setPanelDesc] = useState('');
  const [panelCategory, setPanelCategory] = useState<PanelCategory>('Control');
  const [panelVersion, setPanelVersion] = useState('v1.0');
  const [panelPrice, setPanelPrice] = useState('50000');
  const [panelDownloadUrl, setPanelDownloadUrl] = useState('https://example.com/download');
  const [panelImageUrl, setPanelImageUrl] = useState(PRESET_IMAGES[0].url);
  const [panelServerActive, setPanelServerActive] = useState(true);

  const startEditPanel = (p: PanelItem) => {
    setEditingPanelId(p.id);
    setPanelTitle(p.title);
    setPanelDesc(p.description);
    setPanelCategory(p.category);
    setPanelVersion(p.version);
    setPanelPrice(String(p.price));
    setPanelDownloadUrl(p.downloadUrl);
    setPanelImageUrl(p.imageUrl);
    setPanelServerActive(p.serverActive);
  };

  const resetPanelForm = () => {
    setEditingPanelId(null);
    setPanelTitle('');
    setPanelDesc('');
    setPanelCategory('Control');
    setPanelVersion('v1.0');
    setPanelPrice('50000');
    setPanelDownloadUrl('https://example.com/download');
    setPanelImageUrl(PRESET_IMAGES[0].url);
    setPanelServerActive(true);
  };

  const handleSavePanel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!panelTitle.trim()) return;
    const numericPrice = Math.max(0, Number(panelPrice) || 0);

    if (editingPanelId) {
      onUpdatePanel(editingPanelId, {
        title: panelTitle.trim(),
        description: panelDesc.trim(),
        category: panelCategory,
        version: panelVersion.trim() || 'v1.0',
        price: numericPrice,
        downloadUrl: panelDownloadUrl.trim(),
        imageUrl: panelImageUrl.trim() || PRESET_IMAGES[0].url,
        serverActive: panelServerActive,
      });
      showSaved('Panel actualizado en tiempo real.');
      resetPanelForm();
    } else {
      onAddPanel({
        title: panelTitle.trim(),
        description:
          panelDesc.trim() || 'Panel digital optimizado con soporte técnico.',
        category: panelCategory,
        version: panelVersion.trim() || 'v1.0',
        price: numericPrice,
        downloadUrl: panelDownloadUrl.trim(),
        imageUrl: panelImageUrl.trim() || PRESET_IMAGES[0].url,
        serverActive: panelServerActive,
        featured: false,
      });
      showSaved('Nuevo panel publicado en el catálogo.');
      resetPanelForm();
    }
  };

  // --- TAB: IDENTITY FORM STATE ---
  const [draftStoreName, setDraftStoreName] = useState(state.settings.storeName);
  const [draftWelcomeEnabled, setDraftWelcomeEnabled] = useState(
    state.settings.welcomeEnabled
  );
  const [draftWelcomeTitle, setDraftWelcomeTitle] = useState(
    state.settings.welcomeTitle
  );
  const [draftHeroHeadline, setDraftHeroHeadline] = useState(
    state.settings.heroHeadline
  );
  const [draftHeroSub, setDraftHeroSub] = useState(state.settings.heroSubheadline);
  const [draftBadge, setDraftBadge] = useState<VerificationBadgeType>(
    state.settings.badgeType
  );
  const [draftWhatsApp, setDraftWhatsApp] = useState(state.settings.supportWhatsApp);
  const [draftNequiHolder, setDraftNequiHolder] = useState(
    state.settings.nequiHolder
  );
  const [draftNequiNumber, setDraftNequiNumber] = useState(
    state.settings.nequiNumber
  );

  const handleSaveIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings((prev) => ({
      ...prev,
      storeName: draftStoreName.trim() || 'LEXXUZ',
      welcomeEnabled: draftWelcomeEnabled,
      welcomeTitle: draftWelcomeTitle.trim() || 'Bienvenidos a LexxuzModzs',
      heroHeadline: draftHeroHeadline.trim() || prev.heroHeadline,
      heroSubheadline: draftHeroSub.trim() || prev.heroSubheadline,
      badgeType: draftBadge,
      supportWhatsApp: draftWhatsApp.trim(),
      nequiHolder: draftNequiHolder.trim() || 'Juan Londoño',
      nequiNumber: draftNequiNumber.trim() || '302 724 0958',
    }));
    showSaved('Identidad y configuración guardadas.');
  };

  // --- TAB: UPDATES & ANNOUNCEMENT CREATOR ---
  const [editingUpdateId, setEditingUpdateId] = useState<string | null>(null);
  const [updTitle, setUpdTitle] = useState('');
  const [updVersion, setUpdVersion] = useState('v4.3.0');
  const [updDate, setUpdDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [updChanges, setUpdChanges] = useState('');
  const [updDuration, setUpdDuration] = useState(10);
  const [updBarColor, setUpdBarColor] = useState('#38bdf8');
  const [updLaunchPopup, setUpdLaunchPopup] = useState(true);
  const [updButtons, setUpdButtons] = useState<AnnouncementButton[]>([
    { id: 'prev-1', label: 'Ver cambios', action: 'updates' },
    { id: 'prev-2', label: 'Entendido', action: 'dismiss' },
  ]);
  const [newBtnLabel, setNewBtnLabel] = useState('');
  const [newBtnAction, setNewBtnAction] =
    useState<AnnouncementButtonAction>('dismiss');
  const [newBtnUrl, setNewBtnUrl] = useState('');
  const [previewTriggerKey, setPreviewTriggerKey] = useState(Date.now());
  const [fullScreenUpdatePreview, setFullScreenUpdatePreview] = useState(false);

  const handleAddCustomButton = () => {
    if (!newBtnLabel.trim()) return;
    setUpdButtons((prev) => [
      ...prev,
      {
        id: `btn-${Date.now()}`,
        label: newBtnLabel.trim(),
        action: newBtnAction,
        url: newBtnAction === 'url' ? newBtnUrl.trim() : undefined,
      },
    ]);
    setNewBtnLabel('');
    setNewBtnUrl('');
    setPreviewTriggerKey(Date.now());
  };

  const resetUpdateForm = () => {
    setEditingUpdateId(null);
    setUpdTitle('');
    setUpdChanges('');
    setUpdVersion('v4.3.0');
    setUpdDuration(10);
    setUpdBarColor('#38bdf8');
  };

  const startEditUpdate = (u: UpdateItem) => {
    setEditingUpdateId(u.id);
    setUpdTitle(u.title);
    setUpdVersion(u.version);
    setUpdDate(u.date);
    setUpdChanges(u.changes);
    setUpdDuration(u.durationSeconds);
    setUpdBarColor(u.barColor || '#38bdf8');
    setUpdButtons(u.buttons);
    setPreviewTriggerKey(Date.now());
  };

  const handlePublishUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!updTitle.trim() || !updChanges.trim()) return;
    const payload = {
      title: updTitle.trim(),
      version: updVersion.trim() || 'v1.0',
      date: updDate,
      changes: updChanges.trim(),
      durationSeconds: Math.max(2, Number(updDuration) || 10),
      barColor: updBarColor,
      buttons: updButtons,
    };

    if (editingUpdateId) {
      onEditUpdate(editingUpdateId, payload, updLaunchPopup);
      showSaved(
        updLaunchPopup
          ? 'Actualización editada y mostrada en pantalla difuminada.'
          : 'Actualización editada.'
      );
      resetUpdateForm();
    } else {
      onAddUpdate(payload, updLaunchPopup);
      showSaved(
        updLaunchPopup
          ? 'Actualización publicada y activada en el centro de la pantalla.'
          : 'Actualización guardada en el historial.'
      );
      setUpdTitle('');
      setUpdChanges('');
    }
  };

  // --- TAB: GLOBAL MODES PREVIEW ---
  const [previewLockMode, setPreviewLockMode] = useState<
    'maintenance' | 'serverDisabled' | 'appDisabled' | null
  >(null);

  // --- REVENUE & METRICS ---
  const approvedRevenue = state.orders
    .filter((o) => o.status === 'Aprobado')
    .reduce((acc, o) => acc + o.amount, 0);
  const totalRegisteredRevenue = state.orders
    .filter((o) => o.status !== 'Rechazado')
    .reduce((acc, o) => acc + o.amount, 0);
  const pendingOrdersCount = state.orders.filter(
    (o) => o.status === 'Pendiente'
  ).length;

  const mainBanner = state.settings.monetization.banners[0];

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'orders', label: 'Pedidos y Ventas', icon: ShoppingBag },
    { id: 'activity', label: 'Cuentas y Soporte', icon: Users },
    { id: 'bans', label: 'Baneos y Seguridad', icon: ShieldBan },
    { id: 'blurredAds', label: 'Anuncios Difuminados', icon: Sparkles },
    { id: 'builder', label: 'Hoja en Blanco (Visual)', icon: Layers },
    { id: 'scripts', label: 'Scripts y Menús APK', icon: Code2 },
    { id: 'keys', label: 'Users y Keys', icon: KeyRound },
    { id: 'panels', label: 'Paneles y Servidores', icon: LayoutGrid },
    { id: 'identity', label: 'Identidad y Verificación', icon: BadgeCheck },
    { id: 'updates', label: 'Updates y Anuncios', icon: Bell },
    { id: 'modes', label: 'Estados Globales', icon: Power },
    { id: 'monetization', label: 'Publicidad y Anti-AdBlock', icon: Megaphone },
  ];

  return (
    <div className="min-h-screen bg-[#080b11] text-slate-100">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#080b11]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.1] transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Volver a la tienda</span>
            </button>

            <div className="hidden sm:flex items-center gap-2 min-w-0">
              <span className="font-display text-base font-semibold text-white truncate">
                Panel de Administrador
              </span>
              <span className="text-xs text-slate-500">·</span>
              <span className="text-xs text-slate-400 truncate">
                {state.settings.storeName}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {saveNotice && (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/25 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-300">
                <Check className="h-3.5 w-3.5" />
                <span>{saveNotice}</span>
              </span>
            )}
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span className="font-mono-tabular">{adminEmail}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                onResetAllData();
                showSaved('Datos restablecidos.');
              }}
              title="Restablecer datos iniciales"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/[0.1] hover:text-white transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Restablecer demo</span>
            </button>
            <button
              type="button"
              onClick={onSignOutAdmin}
              title="Cerrar sesión de Google Admin"
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/20 transition-colors whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cerrar sesión</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3">
            <nav className="glass-surface rounded-2xl p-2 flex lg:flex-col gap-1 overflow-x-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 text-left ${
                      active
                        ? 'bg-sky-500 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Admin Workspace */}
          <main className="lg:col-span-9 space-y-6">
            {/* ==================== TAB 1: ORDERS & REVENUE ==================== */}
            {activeTab === 'orders' && (
              <div className="space-y-6">
                {/* Summary KPI Strip */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="glass-surface rounded-2xl p-5">
                    <span className="text-xs text-slate-400">
                      Ingresos aprobados
                    </span>
                    <p className="mt-2 font-mono-tabular text-2xl font-semibold text-emerald-400">
                      {formatCOP(approvedRevenue)}
                    </p>
                  </div>
                  <div className="glass-surface rounded-2xl p-5">
                    <span className="text-xs text-slate-400">
                      Total acumulado (incl. pendientes)
                    </span>
                    <p className="mt-2 font-mono-tabular text-2xl font-semibold text-white">
                      {formatCOP(totalRegisteredRevenue)}
                    </p>
                  </div>
                  <div className="glass-surface rounded-2xl p-5">
                    <span className="text-xs text-slate-400">
                      Pedidos por aprobar
                    </span>
                    <p className="mt-2 font-mono-tabular text-2xl font-semibold text-amber-400">
                      {pendingOrdersCount}
                    </p>
                  </div>
                </div>

                {/* Orders Table */}
                <div className="glass-surface rounded-2xl overflow-hidden">
                  <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                    <div>
                      <h2 className="text-lg font-semibold text-white">
                        Pedidos y Ventas Registradas
                      </h2>
                      <p className="text-xs text-slate-400">
                        Gestiona pagos recibidos por Nequi o Tarjeta.
                      </p>
                    </div>
                    <span className="font-mono-tabular text-xs text-slate-400">
                      {state.orders.length} registros
                    </span>
                  </div>

                  {state.orders.length === 0 ? (
                    <div className="p-8 text-center text-sm text-slate-400">
                      Aún no hay pedidos registrados. Realiza una compra de prueba en la tienda.
                    </div>
                  ) : (
                    <div className="divide-y divide-white/10">
                      {state.orders.map((order) => (
                        <div
                          key={order.id}
                          className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between hover:bg-white/[0.02]"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                              <span className="font-mono-tabular font-semibold text-white">
                                {order.id}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{order.paymentMethod}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-tabular">
                                {formatDateTime(order.createdAt)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={
                                  order.status === 'Aprobado'
                                    ? 'text-emerald-400 font-medium'
                                    : order.status === 'Rechazado'
                                      ? 'text-rose-400 font-medium'
                                      : 'text-amber-400 font-medium'
                                }
                              >
                                {order.status}
                              </span>
                            </div>

                            <p className="text-sm font-semibold text-white">
                              {order.buyerName}{' '}
                              <span className="font-normal text-slate-400">
                                ({order.buyerContact})
                              </span>
                            </p>

                            <p className="text-xs text-slate-300">
                              Panel: <span className="font-medium">{order.panelTitle}</span>{' '}
                              <span className="text-slate-500">·</span> Ref:{' '}
                              <span className="font-mono-tabular text-sky-300">
                                {order.reference}
                              </span>
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <span className="mr-2 font-mono-tabular text-sm font-semibold text-white">
                              {formatCOP(order.amount)}
                            </span>

                            {order.status !== 'Aprobado' && (
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateOrderStatus(order.id, 'Aprobado');
                                  showSaved(`Pedido ${order.id} aprobado.`);
                                }}
                                className="rounded-lg bg-emerald-500/20 border border-emerald-400/30 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/30 transition-colors"
                              >
                                Aprobar
                              </button>
                            )}

                            {order.status !== 'Rechazado' && (
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateOrderStatus(order.id, 'Rechazado');
                                  showSaved(`Pedido ${order.id} rechazado.`);
                                }}
                                className="rounded-lg bg-rose-500/15 border border-rose-400/30 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/25 transition-colors"
                              >
                                Rechazar
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => onDeleteOrder(order.id)}
                              aria-label={`Eliminar pedido ${order.id}`}
                              className="rounded-lg border border-white/10 bg-white/[0.04] p-1.5 text-slate-400 hover:bg-white/[0.1] hover:text-rose-300 transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ==================== TAB 2: PANELS & SERVERS ==================== */}
            {activeTab === 'panels' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                  {/* Editor Form */}
                  <form
                    onSubmit={handleSavePanel}
                    className="glass-surface rounded-2xl p-6 xl:col-span-7 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-semibold text-white">
                        {editingPanelId ? 'Editar panel' : 'Crear nuevo panel'}
                      </h2>
                      {editingPanelId && (
                        <button
                          type="button"
                          onClick={resetPanelForm}
                          className="text-xs text-slate-400 hover:text-white"
                        >
                          Cancelar edición
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          Nombre del panel
                        </label>
                        <input
                          type="text"
                          required
                          value={panelTitle}
                          onChange={(e) => setPanelTitle(e.target.value)}
                          placeholder="Ej. Quantum Aim Pro"
                          className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-sky-400/60 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          Categoría
                        </label>
                        <select
                          value={panelCategory}
                          onChange={(e) =>
                            setPanelCategory(e.target.value as PanelCategory)
                          }
                          className="w-full rounded-xl border border-white/10 bg-[#0d121c] px-3.5 py-2 text-sm text-white focus:border-sky-400/60 focus:outline-none"
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          Versión
                        </label>
                        <input
                          type="text"
                          value={panelVersion}
                          onChange={(e) => setPanelVersion(e.target.value)}
                          placeholder="v1.0"
                          className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm font-mono-tabular text-white focus:border-sky-400/60 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          Precio (COP)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={panelPrice}
                          onChange={(e) => setPanelPrice(e.target.value)}
                          className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm font-mono-tabular text-white focus:border-sky-400/60 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Descripción
                      </label>
                      <textarea
                        rows={3}
                        value={panelDesc}
                        onChange={(e) => setPanelDesc(e.target.value)}
                        placeholder="Describe las funciones principales del panel..."
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-sky-400/60 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Enlace de descarga
                      </label>
                      <input
                        type="url"
                        value={panelDownloadUrl}
                        onChange={(e) => setPanelDownloadUrl(e.target.value)}
                        placeholder="https://..."
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-sky-400/60 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Imagen del panel (galería rápida o URL)
                      </label>
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {PRESET_IMAGES.slice(0, 4).map((preset) => (
                          <button
                            key={preset.url}
                            type="button"
                            onClick={() => setPanelImageUrl(preset.url)}
                            className={`rounded-lg border px-2.5 py-1 text-xs transition-colors ${
                              panelImageUrl === preset.url
                                ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                                : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                      <input
                        type="text"
                        value={panelImageUrl}
                        onChange={(e) => setPanelImageUrl(e.target.value)}
                        placeholder="/src/assets/images/..."
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs text-slate-300 focus:border-sky-400/60 focus:outline-none"
                      />
                    </div>

                    <label className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 cursor-pointer">
                      <span className="text-sm text-slate-200">
                        Servidor del panel activo
                      </span>
                      <input
                        type="checkbox"
                        checked={panelServerActive}
                        onChange={(e) => setPanelServerActive(e.target.checked)}
                        className="h-4 w-4 accent-sky-500"
                      />
                    </label>

                    <button
                      type="submit"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors"
                    >
                      <Save className="h-4 w-4" />
                      <span>
                        {editingPanelId ? 'Guardar cambios' : 'Publicar panel'}
                      </span>
                    </button>
                  </form>

                  {/* Real-time Card Preview */}
                  <div className="xl:col-span-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                      <Eye className="h-3.5 w-3.5 text-sky-400" />
                      <span>Vista previa en tiempo real</span>
                    </div>

                    <article className="glass-surface overflow-hidden rounded-2xl">
                      <div className="relative aspect-[4/3] w-full bg-[#0c1018]">
                        {panelImageUrl ? (
                          <img
                            src={panelImageUrl}
                            alt="Vista previa"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <Cpu className="h-8 w-8 text-sky-400/60" />
                          </div>
                        )}
                      </div>
                      <div className="p-5">
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <span>{panelCategory}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">
                            {panelVersion || 'v1.0'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              panelServerActive
                                ? 'text-emerald-400'
                                : 'text-rose-400'
                            }
                          >
                            {panelServerActive
                              ? 'Servidor activo'
                              : 'Servidor desactivado'}
                          </span>
                        </div>
                        <h3 className="mt-2 text-lg font-semibold text-white">
                          {panelTitle || 'Nombre del panel'}
                        </h3>
                        <p className="mt-2 text-sm text-slate-300 line-clamp-3">
                          {panelDesc ||
                            'Aquí aparecerá la descripción completa del panel que estás editando.'}
                        </p>
                        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                          <span className="font-mono-tabular text-lg font-semibold text-white">
                            {formatCOP(Number(panelPrice) || 0)}
                          </span>
                          <span className="rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950">
                            {panelServerActive ? 'Comprar' : 'No disponible'}
                          </span>
                        </div>
                      </div>
                    </article>
                  </div>
                </div>

                {/* Existing Panels + Individual Server Toggles */}
                <div className="glass-surface rounded-2xl overflow-hidden">
                  <div className="border-b border-white/10 px-5 py-4">
                    <h3 className="text-base font-semibold text-white">
                      Control de Paneles y Servidores Individuales
                    </h3>
                    <p className="text-xs text-slate-400">
                      Activa o desactiva el servidor de cada panel al instante o edita sus datos.
                    </p>
                  </div>

                  <div className="divide-y divide-white/10">
                    {state.panels.map((p) => (
                      <div
                        key={p.id}
                        className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={p.imageUrl}
                            alt={p.title}
                            className="h-12 w-16 rounded-lg object-cover bg-slate-900 shrink-0"
                          />
                          <div className="min-w-0">
                            <h4 className="text-sm font-semibold text-white truncate">
                              {p.title}
                            </h4>
                            <div className="flex items-center gap-2 text-xs text-slate-400">
                              <span>{p.category}</span>
                              <span>·</span>
                              <span className="font-mono-tabular">{p.version}</span>
                              <span>·</span>
                              <span className="font-mono-tabular text-slate-200">
                                {formatCOP(p.price)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              onUpdatePanel(p.id, {
                                serverActive: !p.serverActive,
                              });
                              showSaved(
                                `Servidor de ${p.title} ${
                                  !p.serverActive ? 'activado' : 'desactivado'
                                }.`
                              );
                            }}
                            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                              p.serverActive
                                ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                                : 'border-rose-400/30 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
                            }`}
                          >
                            {p.serverActive ? (
                              <>
                                <Server className="h-3.5 w-3.5" />
                                <span>Servidor ON</span>
                              </>
                            ) : (
                              <>
                                <ServerOff className="h-3.5 w-3.5" />
                                <span>Servidor OFF</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => startEditPanel(p)}
                            className="rounded-xl border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.1]"
                          >
                            Editar
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onDeletePanel(p.id);
                              showSaved('Panel eliminado.');
                            }}
                            aria-label={`Eliminar ${p.title}`}
                            className="rounded-xl border border-white/10 bg-white/[0.04] p-1.5 text-slate-400 hover:text-rose-300"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ==================== TAB 3: IDENTITY & BADGE ==================== */}
            {activeTab === 'identity' && (
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                <form
                  onSubmit={handleSaveIdentity}
                  className="glass-surface rounded-2xl p-6 xl:col-span-7 space-y-4"
                >
                  <h2 className="text-lg font-semibold text-white">
                    Identidad, Insignia y Pagos
                  </h2>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Nombre de la tienda / app
                    </label>
                    <input
                      type="text"
                      value={draftStoreName}
                      onChange={(e) => setDraftStoreName(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white focus:border-sky-400/60 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Insignia de verificación (estilo TikTok / Instagram)
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'none', label: 'Desactivada' },
                          { id: 'blue', label: 'Insignia Azul' },
                          { id: 'gold', label: 'Insignia Dorada' },
                        ] as Array<{ id: VerificationBadgeType; label: string }>
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setDraftBadge(opt.id)}
                          className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 px-3 text-xs font-medium transition-colors ${
                            draftBadge === opt.id
                              ? 'border-sky-400 bg-sky-500/20 text-white'
                              : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                          }`}
                        >
                          {opt.id !== 'none' && (
                            <VerificationBadge type={opt.id} size="sm" />
                          )}
                          <span>{opt.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                    <label className="flex items-center justify-between cursor-pointer">
                      <span className="text-xs font-medium text-slate-200">
                        Pantalla de bienvenida al entrar (fondo difuminado + Accesar)
                      </span>
                      <input
                        type="checkbox"
                        checked={draftWelcomeEnabled}
                        onChange={(e) => setDraftWelcomeEnabled(e.target.checked)}
                        className="h-4 w-4 accent-sky-500"
                      />
                    </label>
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">
                        Mensaje de bienvenida
                      </label>
                      <input
                        type="text"
                        value={draftWelcomeTitle}
                        onChange={(e) => setDraftWelcomeTitle(e.target.value)}
                        placeholder="Bienvenidos a LexxuzModzs"
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-sky-400/60 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Titular principal (Hero)
                    </label>
                    <input
                      type="text"
                      value={draftHeroHeadline}
                      onChange={(e) => setDraftHeroHeadline(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white focus:border-sky-400/60 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Subtítulo principal
                    </label>
                    <textarea
                      rows={2}
                      value={draftHeroSub}
                      onChange={(e) => setDraftHeroSub(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-sky-400/60 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/10">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Titular Nequi
                      </label>
                      <input
                        type="text"
                        value={draftNequiHolder}
                        onChange={(e) => setDraftNequiHolder(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-sky-400/60 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Número Nequi
                      </label>
                      <input
                        type="text"
                        value={draftNequiNumber}
                        onChange={(e) => setDraftNequiNumber(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm font-mono-tabular text-white focus:border-sky-400/60 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        WhatsApp de soporte (código país + número)
                      </label>
                      <input
                        type="text"
                        value={draftWhatsApp}
                        onChange={(e) => setDraftWhatsApp(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm font-mono-tabular text-white focus:border-sky-400/60 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Acceso exclusivo con Google
                      </label>
                      <div className="flex items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-2 text-xs font-mono-tabular text-emerald-200">
                        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                        <span className="truncate">{adminEmail}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors"
                  >
                    <Save className="h-4 w-4" />
                    <span>Guardar identidad y configuración</span>
                  </button>
                </form>

                {/* Live Identity Preview */}
                <div className="xl:col-span-5 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                    <Eye className="h-3.5 w-3.5 text-sky-400" />
                    <span>Vista previa de cabecera en tiempo real</span>
                  </div>

                  <div className="glass-surface rounded-2xl p-5 space-y-4">
                    <div className="rounded-xl border border-white/10 bg-[#080b11] px-4 py-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-base font-semibold text-white">
                          {draftStoreName || 'LEXXUZ'}
                        </span>
                        <VerificationBadge type={draftBadge} size="md" />
                      </div>
                      <span className="text-xs text-slate-400">Buscador · Admin</span>
                    </div>

                    <div className="border-t border-white/10 pt-4">
                      <h3 className="font-display text-xl font-semibold text-white">
                        {draftHeroHeadline || 'Titular de la tienda'}
                      </h3>
                      <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                        {draftHeroSub || 'Subtítulo descriptivo.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== TAB 4: UPDATES & ANNOUNCEMENTS ==================== */}
            {activeTab === 'updates' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                  {/* Creator Form */}
                  <form
                    onSubmit={handlePublishUpdate}
                    className="glass-surface rounded-2xl p-6 xl:col-span-7 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-semibold text-white">
                        {editingUpdateId
                          ? 'Editar actualización y barra'
                          : 'Creador de Updates y Anuncios'}
                      </h2>
                      {editingUpdateId && (
                        <button
                          type="button"
                          onClick={resetUpdateForm}
                          className="text-xs text-slate-400 hover:text-white"
                        >
                          Cancelar edición
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          Título de la update o anuncio
                        </label>
                        <input
                          type="text"
                          required
                          value={updTitle}
                          onChange={(e) => setUpdTitle(e.target.value)}
                          placeholder="Ej. Nueva versión v4.3 disponible"
                          className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-sky-400/60 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          Versión
                        </label>
                        <input
                          type="text"
                          value={updVersion}
                          onChange={(e) => setUpdVersion(e.target.value)}
                          className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm font-mono-tabular text-white focus:border-sky-400/60 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          Fecha de publicación
                        </label>
                        <input
                          type="date"
                          value={updDate}
                          onChange={(e) => setUpdDate(e.target.value)}
                          className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm font-mono-tabular text-white focus:border-sky-400/60 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          Color de la barra y botones
                        </label>
                        <div className="flex items-center gap-2 pt-1">
                          {[
                            '#38bdf8',
                            '#10b981',
                            '#f59e0b',
                            '#f43f5e',
                            '#a855f7',
                            '#e2e8f0',
                          ].map((color) => (
                            <button
                              key={color}
                              type="button"
                              onClick={() => {
                                setUpdBarColor(color);
                                setPreviewTriggerKey(Date.now());
                              }}
                              aria-label={`Color ${color}`}
                              className={`h-7 w-7 rounded-lg border transition-transform ${
                                updBarColor === color
                                  ? 'scale-110 border-white ring-2 ring-white/40'
                                  : 'border-white/15 opacity-75 hover:opacity-100'
                              }`}
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Editable Duration Slider + Numeric Seconds */}
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium text-slate-300">
                          Duración de la barra ({updDuration} segundos)
                        </label>
                        <input
                          type="number"
                          min={2}
                          max={120}
                          value={updDuration}
                          onChange={(e) => {
                            setUpdDuration(Math.max(2, Number(e.target.value) || 2));
                            setPreviewTriggerKey(Date.now());
                          }}
                          className="w-20 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1 text-center text-xs font-mono-tabular text-white focus:outline-none"
                        />
                      </div>
                      <input
                        type="range"
                        min={2}
                        max={60}
                        value={Math.min(60, updDuration)}
                        onChange={(e) => {
                          setUpdDuration(Number(e.target.value));
                          setPreviewTriggerKey(Date.now());
                        }}
                        className="w-full cursor-pointer accent-sky-400"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        ¿Qué se actualizó? (Descripción)
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={updChanges}
                        onChange={(e) => setUpdChanges(e.target.value)}
                        placeholder="Detalla los cambios, correcciones o mejoras..."
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-sky-400/60 focus:outline-none"
                      />
                    </div>

                    {/* Custom Buttons Builder */}
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                      <span className="block text-xs font-medium text-slate-300">
                        Botones personalizados del anuncio
                      </span>

                      <div className="flex flex-wrap gap-2">
                        {updButtons.map((b) => (
                          <span
                            key={b.id}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.06] px-2.5 py-1 text-xs text-slate-200"
                          >
                            <span>{b.label}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setUpdButtons((prev) =>
                                  prev.filter((item) => item.id !== b.id)
                                )
                              }
                              className="text-slate-400 hover:text-rose-300"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={newBtnLabel}
                          onChange={(e) => setNewBtnLabel(e.target.value)}
                          placeholder="Texto del botón"
                          className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white focus:outline-none"
                        />
                        <select
                          value={newBtnAction}
                          onChange={(e) =>
                            setNewBtnAction(
                              e.target.value as AnnouncementButtonAction
                            )
                          }
                          className="rounded-lg border border-white/10 bg-[#0d121c] px-3 py-1.5 text-xs text-white focus:outline-none"
                        >
                          <option value="dismiss">Cerrar aviso</option>
                          <option value="updates">Ir a Updates</option>
                          <option value="url">Abrir enlace</option>
                        </select>
                        <button
                          type="button"
                          onClick={handleAddCustomButton}
                          className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/[0.08] px-3 py-1.5 text-xs font-medium text-white hover:bg-white/[0.15]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Añadir botón</span>
                        </button>
                      </div>

                      {newBtnAction === 'url' && (
                        <input
                          type="url"
                          value={newBtnUrl}
                          onChange={(e) => setNewBtnUrl(e.target.value)}
                          placeholder="https://enlace-de-descarga.com"
                          className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white focus:outline-none"
                        />
                      )}
                    </div>

                    <label className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 cursor-pointer">
                      <span className="text-sm text-slate-200">
                        Mostrar apenas se publique (centro de pantalla difuminado)
                      </span>
                      <input
                        type="checkbox"
                        checked={updLaunchPopup}
                        onChange={(e) => setUpdLaunchPopup(e.target.checked)}
                        className="h-4 w-4 accent-sky-500"
                      />
                    </label>

                    <button
                      type="submit"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors"
                    >
                      <Bell className="h-4 w-4" />
                      <span>
                        {editingUpdateId
                          ? 'Guardar cambios y lanzar'
                          : 'Publicar update ahora'}
                      </span>
                    </button>
                  </form>

                  {/* Real-time Announcement Banner Preview */}
                  <div className="xl:col-span-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-xs font-medium text-slate-400">
                        <Eye className="h-3.5 w-3.5 text-sky-400" />
                        <span>Vista previa ({updDuration}s)</span>
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setPreviewTriggerKey(Date.now())}
                          className="text-xs text-sky-400 hover:text-sky-300"
                        >
                          Reiniciar barra
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewTriggerKey(Date.now());
                            setFullScreenUpdatePreview(true);
                          }}
                          className="rounded-lg border border-white/10 bg-white/[0.06] px-2.5 py-1 text-xs text-white hover:bg-white/[0.12]"
                        >
                          Probar pantalla completa
                        </button>
                      </div>
                    </div>

                    <AnnouncementBanner
                      isPreview
                      announcement={{
                        id: 'preview-ann',
                        title: updTitle || 'Título de la actualización',
                        version: updVersion || 'v4.3.0',
                        message:
                          updChanges ||
                          'Aquí verán los usuarios el detalle de lo que se actualizó en el centro de la pantalla con fondo difuminado.',
                        durationSeconds: updDuration,
                        barColor: updBarColor,
                        buttons: updButtons,
                        triggeredAt: previewTriggerKey,
                      }}
                      onDismiss={() => {}}
                    />
                  </div>
                </div>

                {/* Published Updates History */}
                <div className="glass-surface rounded-2xl overflow-hidden">
                  <div className="border-b border-white/10 px-5 py-4">
                    <h3 className="text-base font-semibold text-white">
                      Historial de Updates Publicadas
                    </h3>
                  </div>

                  <div className="divide-y divide-white/10">
                    {state.updates.map((u) => (
                      <div
                        key={u.id}
                        className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <span className="font-mono-tabular text-sky-300">
                              {u.version}
                            </span>
                            <span>·</span>
                            <span>{formatDate(u.date)}</span>
                            <span>·</span>
                            <span className="font-mono-tabular">
                              {u.durationSeconds}s
                            </span>
                          </div>
                          <h4 className="mt-1 text-sm font-semibold text-white">
                            {u.title}
                          </h4>
                          <p className="mt-0.5 text-xs text-slate-300 line-clamp-2">
                            {u.changes}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              onLaunchAnnouncement({
                                title: u.title,
                                version: u.version,
                                message: u.changes,
                                durationSeconds: u.durationSeconds,
                                barColor: u.barColor,
                                buttons: u.buttons,
                              });
                              showSaved('Actualización lanzada en el centro de la pantalla.');
                            }}
                            className="rounded-xl border border-sky-400/30 bg-sky-500/15 px-3 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/25"
                          >
                            Lanzar ahora
                          </button>

                          <button
                            type="button"
                            onClick={() => startEditUpdate(u)}
                            className="rounded-xl border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.1]"
                          >
                            Editar
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteUpdate(u.id)}
                            aria-label="Eliminar actualización"
                            className="rounded-xl border border-white/10 bg-white/[0.04] p-1.5 text-slate-400 hover:text-rose-300"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ==================== TAB 5: GLOBAL MODES (3 MODES) ==================== */}
            {activeTab === 'modes' && (
              <div className="space-y-4">
                <div className="glass-surface rounded-2xl p-5">
                  <h2 className="text-lg font-semibold text-white">
                    Control de Estados Globales
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Activa pantallas difuminadas de bloqueo global en tiempo real y personaliza el mensaje de cada modo.
                  </p>
                </div>

                {(
                  [
                    {
                      key: 'maintenance',
                      title: 'MODO MANTENIMIENTO',
                      desc: 'Bloquea la tienda temporalmente mostrando aviso de mantenimiento y botón de soporte.',
                      icon: Wrench,
                      color: 'text-amber-400',
                    },
                    {
                      key: 'serverDisabled',
                      title: 'MODO SERVIDOR DESACTIVADO',
                      desc: 'Informa a los usuarios que los servidores están apagados temporalmente.',
                      icon: ServerOff,
                      color: 'text-rose-400',
                    },
                    {
                      key: 'appDisabled',
                      title: 'MODO APP DESACTIVADA',
                      desc: 'Cierra por completo el acceso público de la aplicación.',
                      icon: Power,
                      color: 'text-slate-300',
                    },
                  ] as const
                ).map((mode) => {
                  const cfg = state.settings.globalModes[mode.key];
                  const Icon = mode.icon;
                  return (
                    <div
                      key={mode.key}
                      className="glass-surface rounded-2xl p-5 space-y-4"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                            <Icon className={`h-5 w-5 ${mode.color}`} />
                          </div>
                          <div>
                            <h3 className="text-sm font-semibold text-white">
                              {mode.title}
                            </h3>
                            <p className="text-xs text-slate-400">{mode.desc}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setPreviewLockMode(mode.key)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.1]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Vista previa</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onUpdateSettings((prev) => ({
                                ...prev,
                                globalModes: {
                                  ...prev.globalModes,
                                  [mode.key]: {
                                    ...prev.globalModes[mode.key],
                                    enabled: !cfg.enabled,
                                  },
                                },
                              }));
                              showSaved(
                                `${mode.title} ${
                                  !cfg.enabled ? 'ACTIVADO' : 'DESACTIVADO'
                                }.`
                              );
                            }}
                            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                              cfg.enabled
                                ? 'bg-rose-500 text-white hover:bg-rose-400'
                                : 'border border-white/10 bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]'
                            }`}
                          >
                            {cfg.enabled ? 'Activado (ON)' : 'Desactivado (OFF)'}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5">
                          Mensaje personalizado para el usuario
                        </label>
                        <textarea
                          rows={2}
                          value={cfg.message}
                          onChange={(e) =>
                            onUpdateSettings((prev) => ({
                              ...prev,
                              globalModes: {
                                ...prev.globalModes,
                                [mode.key]: {
                                  ...prev.globalModes[mode.key],
                                  message: e.target.value,
                                },
                              },
                            }))
                          }
                          className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-sky-400/60 focus:outline-none"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* ==================== TAB 6: MONETIZATION & ANTI-ADBLOCK ==================== */}
            {activeTab === 'monetization' && (
              <div className="space-y-6">
                {/* Anti-Adblock & Global Ads Switches */}
                <div className="glass-surface rounded-2xl p-6 space-y-4">
                  <h2 className="text-lg font-semibold text-white">
                    Monetización y Detector de AdBlocker
                  </h2>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <label className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 cursor-pointer">
                      <span className="text-sm text-slate-200">
                        Mostrar publicidad
                      </span>
                      <input
                        type="checkbox"
                        checked={state.settings.monetization.adsEnabled}
                        onChange={(e) =>
                          onUpdateSettings((prev) => ({
                            ...prev,
                            monetization: {
                              ...prev.monetization,
                              adsEnabled: e.target.checked,
                            },
                          }))
                        }
                        className="h-4 w-4 accent-sky-500"
                      />
                    </label>

                    <label className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 cursor-pointer">
                      <span className="text-sm text-slate-200">
                        Detector Anti-AdBlock
                      </span>
                      <input
                        type="checkbox"
                        checked={
                          state.settings.monetization.adblockDetectorEnabled
                        }
                        onChange={(e) =>
                          onUpdateSettings((prev) => ({
                            ...prev,
                            monetization: {
                              ...prev.monetization,
                              adblockDetectorEnabled: e.target.checked,
                            },
                          }))
                        }
                        className="h-4 w-4 accent-sky-500"
                      />
                    </label>

                    <label className="flex items-center justify-between rounded-xl border border-amber-400/20 bg-amber-500/10 px-4 py-3 cursor-pointer">
                      <span className="flex items-center gap-2 text-xs font-medium text-amber-200">
                        <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0" />
                        <span>Simular AdBlock</span>
                      </span>
                      <input
                        type="checkbox"
                        checked={state.settings.monetization.simulateAdblock}
                        onChange={(e) =>
                          onUpdateSettings((prev) => ({
                            ...prev,
                            monetization: {
                              ...prev.monetization,
                              simulateAdblock: e.target.checked,
                            },
                          }))
                        }
                        className="h-4 w-4 accent-amber-500"
                      />
                    </label>
                  </div>
                </div>

                {/* Banner Editor + Preview */}
                {mainBanner && (
                  <div className="glass-surface rounded-2xl p-6 space-y-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-semibold text-white">
                        Configurar Banner Publicitario
                      </h3>
                      <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={mainBanner.enabled}
                          onChange={(e) =>
                            onUpdateBanner(mainBanner.id, {
                              enabled: e.target.checked,
                            })
                          }
                          className="h-4 w-4 accent-sky-500"
                        />
                        <span>Banner activo</span>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          Patrocinador
                        </label>
                        <input
                          type="text"
                          value={mainBanner.sponsor}
                          onChange={(e) =>
                            onUpdateBanner(mainBanner.id, {
                              sponsor: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                          Texto del botón CTA
                        </label>
                        <input
                          type="text"
                          value={mainBanner.ctaLabel}
                          onChange={(e) =>
                            onUpdateBanner(mainBanner.id, {
                              ctaLabel: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Título del anuncio
                      </label>
                      <input
                        type="text"
                        value={mainBanner.title}
                        onChange={(e) =>
                          onUpdateBanner(mainBanner.id, {
                            title: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Descripción
                      </label>
                      <textarea
                        rows={2}
                        value={mainBanner.description}
                        onChange={(e) =>
                          onUpdateBanner(mainBanner.id, {
                            description: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        URL destino
                      </label>
                      <input
                        type="url"
                        value={mainBanner.ctaUrl}
                        onChange={(e) =>
                          onUpdateBanner(mainBanner.id, {
                            ctaUrl: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:outline-none"
                      />
                    </div>

                    <div className="pt-2 border-t border-white/10">
                      <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                        <Eye className="h-3.5 w-3.5 text-sky-400" />
                        <span>Vista previa del anuncio</span>
                      </div>
                      <AdBannerSlot
                        banner={mainBanner}
                        adsEnabled={true}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ==================== TAB: VISUAL BUILDER (HOJA EN BLANCO) ==================== */}
            {activeTab === 'builder' && (
              <VisualBuilderTab
                project={state.builderProject}
                accessKeys={state.accessKeys}
                showFloatingMenuOnStore={state.showFloatingMenuOnStore}
                onUpdateProject={onUpdateBuilderProject}
                onSaveGeneratedScript={onAddScript}
                onToggleFloatingOnStore={onToggleFloatingOnStore}
                onNotify={showSaved}
              />
            )}

            {/* ==================== TAB: SCRIPTS & FLOATING APK MENUS ==================== */}
            {activeTab === 'scripts' && (
              <ScriptsTab
                scripts={state.scripts}
                builderProject={state.builderProject}
                showFloatingMenuOnStore={state.showFloatingMenuOnStore}
                onUpdateBuilderProject={onUpdateBuilderProject}
                onAddScript={onAddScript}
                onUpdateScript={onUpdateScript}
                onDeleteScript={onDeleteScript}
                onToggleFloatingOnStore={onToggleFloatingOnStore}
                onNotify={showSaved}
              />
            )}

            {/* ==================== TAB: USER ACCOUNTS, VISITORS & SUPPORT ==================== */}
            {activeTab === 'activity' && (
              <ActivitySupportTab
                visitors={state.visitors}
                orders={state.orders}
                supportTickets={state.supportTickets}
                bans={state.bans}
                usernameBans={state.usernameBans}
                onUpdateTicketStatus={onUpdateSupportTicketStatus}
                onDeleteTicket={onDeleteSupportTicket}
                onDeleteVisitor={onDeleteVisitor}
                onUpdateOrderStatus={onUpdateOrderStatus}
                onBanUser={onBanUser}
                onBanUsername={onBanUsername}
                onUpdateBan={onUpdateBan}
                onUpdateUsernameBan={onUpdateUsernameBan}
                onNotify={showSaved}
              />
            )}

            {/* ==================== TAB: BANS & SECURITY ==================== */}
            {activeTab === 'bans' && (
              <BansTab
                bans={state.bans}
                usernameBans={state.usernameBans}
                orders={state.orders}
                visitors={state.visitors}
                onBanUser={onBanUser}
                onUpdateBan={onUpdateBan}
                onDeleteBan={onDeleteBan}
                onBanUsername={onBanUsername}
                onUpdateUsernameBan={onUpdateUsernameBan}
                onDeleteUsernameBan={onDeleteUsernameBan}
                onNotify={showSaved}
              />
            )}

            {/* ==================== TAB: BLURRED ADS & CUSTOM TEXTS ==================== */}
            {activeTab === 'blurredAds' && (
              <BlurredAdsTab
                blurredAds={state.blurredAds}
                onAddBlurredAd={onAddBlurredAd}
                onUpdateBlurredAd={onUpdateBlurredAd}
                onDeleteBlurredAd={onDeleteBlurredAd}
                onNotify={showSaved}
              />
            )}

            {/* ==================== TAB: USERS & KEYS ==================== */}
            {activeTab === 'keys' && (
              <AccessKeysTab
                accessKeys={state.accessKeys}
                panels={state.panels}
                onAddKey={onAddAccessKey}
                onUpdateKey={onUpdateAccessKey}
                onDeleteKey={onDeleteAccessKey}
                onNotify={showSaved}
              />
            )}
          </main>
        </div>
      </div>

      {/* Full-Screen Centered Blurred Update Preview */}
      {fullScreenUpdatePreview && (
        <AnnouncementBanner
          announcement={{
            id: 'fullscreen-preview-ann',
            title: updTitle || 'Nueva actualización disponible',
            version: updVersion || 'v4.3.0',
            message:
              updChanges ||
              'Aquí verán los usuarios el detalle de lo que se actualizó en la mitad de la pantalla con fondo completamente difuminado.',
            durationSeconds: updDuration,
            barColor: updBarColor,
            buttons: updButtons,
            triggeredAt: previewTriggerKey,
          }}
          onDismiss={() => setFullScreenUpdatePreview(false)}
          onScrollToUpdates={() => setFullScreenUpdatePreview(false)}
        />
      )}

      {/* Preview Modal for Global Blocking Modes */}
      {previewLockMode && (
        <GlobalLockScreen
          settings={state.settings}
          previewMode={previewLockMode}
          onClosePreview={() => setPreviewLockMode(null)}
          onContactSupport={() => setPreviewLockMode(null)}
          onOpenAdmin={() => setPreviewLockMode(null)}
        />
      )}
    </div>
  );
}
