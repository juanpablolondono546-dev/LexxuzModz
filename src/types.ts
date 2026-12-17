export type VerificationBadgeType = 'none' | 'blue' | 'gold';

export type PanelCategory = 'Rendimiento' | 'Seguridad' | 'Control' | 'Utilidad';

export interface PanelItem {
  id: string;
  title: string;
  description: string;
  category: PanelCategory;
  version: string;
  price: number;
  imageUrl: string;
  downloadUrl: string;
  serverActive: boolean;
  featured: boolean;
}

export type AnnouncementButtonAction = 'updates' | 'url' | 'dismiss';

export interface AnnouncementButton {
  id: string;
  label: string;
  action: AnnouncementButtonAction;
  url?: string;
}

export interface UpdateItem {
  id: string;
  title: string;
  version: string;
  date: string;
  changes: string;
  durationSeconds: number;
  barColor?: string;
  buttons: AnnouncementButton[];
}

export interface ActiveAnnouncement {
  id: string;
  title: string;
  version: string;
  message: string;
  durationSeconds: number;
  barColor?: string;
  buttons: AnnouncementButton[];
  triggeredAt: number;
}

export type PaymentMethod = 'Nequi' | 'Tarjeta';
export type OrderStatus = 'Pendiente' | 'Aprobado' | 'Rechazado';

export interface OrderItem {
  id: string;
  panelId: string;
  panelTitle: string;
  amount: number;
  buyerName: string;
  buyerContact: string;
  paymentMethod: PaymentMethod;
  reference: string;
  status: OrderStatus;
  createdAt: string;
}

export interface GlobalModeConfig {
  enabled: boolean;
  message: string;
}

export interface AdBanner {
  id: string;
  enabled: boolean;
  sponsor: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaUrl: string;
  imageUrl: string;
}

export interface StoreSettings {
  storeName: string;
  welcomeEnabled: boolean;
  welcomeTitle: string;
  heroHeadline: string;
  heroSubheadline: string;
  badgeType: VerificationBadgeType;
  adminPassword: string;
  supportWhatsApp: string;
  nequiHolder: string;
  nequiNumber: string;
  globalModes: {
    maintenance: GlobalModeConfig;
    serverDisabled: GlobalModeConfig;
    appDisabled: GlobalModeConfig;
  };
  monetization: {
    adsEnabled: boolean;
    adblockDetectorEnabled: boolean;
    simulateAdblock: boolean;
    banners: AdBanner[];
  };
}

// --- VISUAL BUILDER, SCRIPTS, FLOATING MENUS & ACCESS KEYS ---

export type BuilderElementType =
  | 'text'
  | 'button'
  | 'bar'
  | 'input'
  | 'access_user'
  | 'access_key'
  | 'switch'
  | 'apk_button';

export interface BuilderElement {
  id: string;
  type: BuilderElementType;
  label: string;
  textValue: string;
  placeholder?: string;
  bindingPath: string; // e.g. "texto.acceso.user.type" or "texto.acceso.key.type"
  valueNumber?: number; // for bars/sliders (0-100)
  valueBoolean?: boolean; // for switches
  url?: string; // for buttons / APK MediaFire links
  accentColor?: string;
  scriptAction?: string;
  targetSheetId?: string;
}

export interface CanvasSheet {
  id: string;
  name: string;
  elements: BuilderElement[];
}

export interface VisualCanvasProject {
  title: string;
  isFloatingMode: boolean;
  apkName: string;
  apkUrl: string;
  activeSheetId: string;
  sheets: CanvasSheet[];
}

export interface SavedScript {
  id: string;
  name: string;
  language: 'JavaScript' | 'Lua / Mod' | 'JSON Config';
  apkUrl: string;
  code: string;
  floatingEnabled: boolean;
  updatedAt: string;
}

export interface AccessCredential {
  id: string;
  user: string;
  key: string;
  assignedPanel: string;
  expiresAt: string;
  active: boolean;
  userBinding: string; // editable e.g. texto.acceso.user.type
  keyBinding: string; // editable e.g. texto.acceso.key.type
}

export type BlurredAdBlurLevel = 'sm' | 'md' | 'xl';
export type BlurredAdPlacement = 'inline' | 'modal';

export interface BlurredAdItem {
  id: string;
  enabled: boolean;
  placement: BlurredAdPlacement;
  kicker: string;
  title: string;
  texts: string[];
  blurLevel: BlurredAdBlurLevel;
  accentColor: string;
  imageUrl?: string;
  buttonLabel?: string;
  buttonUrl?: string;
  createdAt: string;
}

export type BanType = 'temporary' | 'permanent';

export interface BanRecord {
  id: string;
  email: string;
  banType: BanType;
  durationDays: number;
  reason: string;
  active: boolean;
  warningDismissed: boolean;
  bannedAt: string;
  expiresAt: string;
  updatedAt: string;
}

export type VisitorEventType = 'visit' | 'google_login';

export interface VisitorRecord {
  id: string;
  userEmail: string;
  userName: string;
  eventType: VisitorEventType;
  deviceLabel: string;
  joinedAt: string;
}

export type SupportTicketStatus = 'Pendiente' | 'Resuelto';

export interface SupportTicket {
  id: string;
  username: string;
  userEmail: string;
  message: string;
  status: SupportTicketStatus;
  createdAt: string;
}

export interface UsernameBanRecord {
  id: string;
  username: string;
  banType: BanType;
  durationDays: number;
  reason: string;
  active: boolean;
  warningDismissed: boolean;
  bannedAt: string;
  expiresAt: string;
  updatedAt: string;
}

export interface AppState {
  settings: StoreSettings;
  panels: PanelItem[];
  updates: UpdateItem[];
  orders: OrderItem[];
  blurredAds: BlurredAdItem[];
  bans: BanRecord[];
  usernameBans: UsernameBanRecord[];
  visitors: VisitorRecord[];
  supportTickets: SupportTicket[];
  activeAnnouncement: ActiveAnnouncement | null;
  builderProject: VisualCanvasProject;
  scripts: SavedScript[];
  accessKeys: AccessCredential[];
  showFloatingMenuOnStore: boolean;
}
