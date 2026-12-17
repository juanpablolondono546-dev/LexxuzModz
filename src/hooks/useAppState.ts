import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { DEFAULT_APP_STATE } from '../data/defaultData';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isAuthorizedAdmin,
  OperationType,
} from '../firebase';
import {
  AccessCredential,
  ActiveAnnouncement,
  AdBanner,
  AppState,
  BanRecord,
  BanType,
  BlurredAdItem,
  OrderItem,
  OrderStatus,
  PanelItem,
  SavedScript,
  StoreSettings,
  SupportTicket,
  SupportTicketStatus,
  UpdateItem,
  UsernameBanRecord,
  VisitorRecord,
  VisualCanvasProject,
} from '../types';

export function usernameToKey(username: string): string {
  const clean = username
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_\-]/g, '_')
    .slice(0, 60);
  return clean ? `u_${clean}` : '';
}

function detectDeviceLabel(): string {
  try {
    const ua = navigator.userAgent || '';
    if (/android/i.test(ua)) return 'Móvil Android';
    if (/iphone|ipad|ipod/i.test(ua)) return 'iPhone / iPad';
    if (/windows/i.test(ua)) return 'PC Windows';
    if (/macintosh|mac os/i.test(ua)) return 'Mac';
    if (/linux/i.test(ua)) return 'Linux';
    return 'Navegador Web';
  } catch {
    return 'Navegador Web';
  }
}

const STORAGE_KEY = 'lexxuz_panels_state_v2';
const USERNAME_STORAGE_KEY = 'lexxuz_current_username_v1';
const DISMISSED_UBAN_KEY = 'lexxuz_dismissed_ubans_v1';
const PUBLIC_STORE_DOC_PATH = 'public_store/main';

export function emailToBanId(email: string): string {
  const clean = email.trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < clean.length; i += 1) {
    hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
  }
  const slug = clean.replace(/[^a-z0-9]/g, '_').slice(0, 70);
  return `ban_${slug}_${hash.toString(36)}`;
}

export type EffectiveBanStatus = 'none' | 'banned' | 'expired_warning';

export function evaluateBanStatus(
  ban: {
    active: boolean;
    banType: BanType;
    expiresAt: string;
    warningDismissed: boolean;
  } | null | undefined,
  nowMs: number = Date.now()
): EffectiveBanStatus {
  if (!ban || !ban.active) return 'none';
  if (ban.banType === 'permanent') return 'banned';
  const expMs = ban.expiresAt ? new Date(ban.expiresAt).getTime() : 0;
  if (!Number.isNaN(expMs) && expMs > nowMs) {
    return 'banned';
  }
  if (!ban.warningDismissed) {
    return 'expired_warning';
  }
  return 'none';
}

type PublicStorePayload = Omit<
  AppState,
  'orders' | 'bans' | 'usernameBans' | 'visitors' | 'supportTickets' | 'settings'
> & {
  settings: Omit<StoreSettings, 'adminPassword'>;
};

function sanitizePublicPayload(state: AppState): PublicStorePayload {
  const { adminPassword: _omit, ...publicSettings } = state.settings;
  return {
    settings: publicSettings,
    panels: state.panels,
    updates: state.updates,
    blurredAds: state.blurredAds,
    activeAnnouncement: state.activeAnnouncement,
    builderProject: state.builderProject,
    scripts: state.scripts,
    accessKeys: state.accessKeys,
    showFloatingMenuOnStore: state.showFloatingMenuOnStore,
  };
}

function mergePublicPayload(
  prev: AppState,
  incoming: Partial<PublicStorePayload>
): AppState {
  const nextSettings: StoreSettings = {
    ...DEFAULT_APP_STATE.settings,
    ...prev.settings,
    ...(incoming.settings || {}),
    globalModes: {
      ...DEFAULT_APP_STATE.settings.globalModes,
      ...(incoming.settings?.globalModes || {}),
    },
    monetization: {
      ...DEFAULT_APP_STATE.settings.monetization,
      ...(incoming.settings?.monetization || {}),
      banners:
        incoming.settings?.monetization?.banners ??
        prev.settings.monetization.banners,
    },
  };

  return {
    ...prev,
    settings: nextSettings,
    panels: Array.isArray(incoming.panels) ? incoming.panels : prev.panels,
    updates: Array.isArray(incoming.updates) ? incoming.updates : prev.updates,
    blurredAds: Array.isArray(incoming.blurredAds)
      ? incoming.blurredAds
      : prev.blurredAds,
    activeAnnouncement:
      incoming.activeAnnouncement !== undefined
        ? incoming.activeAnnouncement
        : prev.activeAnnouncement,
    builderProject:
      incoming.builderProject &&
      Array.isArray(incoming.builderProject.sheets) &&
      incoming.builderProject.sheets.length > 0
        ? incoming.builderProject
        : prev.builderProject,
    scripts: Array.isArray(incoming.scripts) ? incoming.scripts : prev.scripts,
    accessKeys: Array.isArray(incoming.accessKeys)
      ? incoming.accessKeys
      : prev.accessKeys,
    showFloatingMenuOnStore:
      typeof incoming.showFloatingMenuOnStore === 'boolean'
        ? incoming.showFloatingMenuOnStore
        : prev.showFloatingMenuOnStore,
  };
}

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_APP_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      settings: {
        ...DEFAULT_APP_STATE.settings,
        ...(parsed.settings || {}),
        globalModes: {
          ...DEFAULT_APP_STATE.settings.globalModes,
          ...(parsed.settings?.globalModes || {}),
        },
        monetization: {
          ...DEFAULT_APP_STATE.settings.monetization,
          ...(parsed.settings?.monetization || {}),
          banners:
            parsed.settings?.monetization?.banners ??
            DEFAULT_APP_STATE.settings.monetization.banners,
        },
      },
      panels: Array.isArray(parsed.panels)
        ? parsed.panels
        : DEFAULT_APP_STATE.panels,
      updates: Array.isArray(parsed.updates)
        ? parsed.updates
        : DEFAULT_APP_STATE.updates,
      orders: Array.isArray(parsed.orders)
        ? parsed.orders
        : DEFAULT_APP_STATE.orders,
      blurredAds: Array.isArray(parsed.blurredAds)
        ? parsed.blurredAds
        : DEFAULT_APP_STATE.blurredAds,
      bans: Array.isArray(parsed.bans) ? parsed.bans : DEFAULT_APP_STATE.bans,
      usernameBans: Array.isArray(parsed.usernameBans)
        ? parsed.usernameBans
        : DEFAULT_APP_STATE.usernameBans,
      visitors: Array.isArray(parsed.visitors)
        ? parsed.visitors
        : DEFAULT_APP_STATE.visitors,
      supportTickets: Array.isArray(parsed.supportTickets)
        ? parsed.supportTickets
        : DEFAULT_APP_STATE.supportTickets,
      activeAnnouncement: parsed.activeAnnouncement ?? null,
      builderProject: (() => {
        const bp = parsed.builderProject as
          | (Partial<VisualCanvasProject> & { elements?: unknown[] })
          | undefined;
        if (!bp) return DEFAULT_APP_STATE.builderProject;
        if (Array.isArray(bp.sheets) && bp.sheets.length > 0) {
          return {
            title: bp.title ?? DEFAULT_APP_STATE.builderProject.title,
            isFloatingMode:
              bp.isFloatingMode ??
              DEFAULT_APP_STATE.builderProject.isFloatingMode,
            apkName: bp.apkName ?? DEFAULT_APP_STATE.builderProject.apkName,
            apkUrl: bp.apkUrl ?? DEFAULT_APP_STATE.builderProject.apkUrl,
            sheets: bp.sheets,
            activeSheetId: bp.activeSheetId || bp.sheets[0].id,
          };
        }
        return {
          title: bp.title ?? DEFAULT_APP_STATE.builderProject.title,
          isFloatingMode:
            bp.isFloatingMode ??
            DEFAULT_APP_STATE.builderProject.isFloatingMode,
          apkName: bp.apkName ?? DEFAULT_APP_STATE.builderProject.apkName,
          apkUrl: bp.apkUrl ?? DEFAULT_APP_STATE.builderProject.apkUrl,
          activeSheetId: 'sheet-1',
          sheets: [
            {
              id: 'sheet-1',
              name: 'Hoja 1',
              elements: Array.isArray(bp.elements)
                ? (bp.elements as VisualCanvasProject['sheets'][0]['elements'])
                : DEFAULT_APP_STATE.builderProject.sheets[0].elements,
            },
          ],
        };
      })(),
      scripts: Array.isArray(parsed.scripts)
        ? parsed.scripts
        : DEFAULT_APP_STATE.scripts,
      accessKeys: Array.isArray(parsed.accessKeys)
        ? parsed.accessKeys
        : DEFAULT_APP_STATE.accessKeys,
      showFloatingMenuOnStore: parsed.showFloatingMenuOnStore ?? false,
    };
  } catch {
    return DEFAULT_APP_STATE;
  }
}

export function useAppState() {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [remoteUserBan, setRemoteUserBan] = useState<BanRecord | null>(null);
  const [remoteUsernameBan, setRemoteUsernameBan] =
    useState<UsernameBanRecord | null>(null);

  const [currentUsername, setCurrentUsernameState] = useState<string>(() => {
    try {
      return localStorage.getItem(USERNAME_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  const [dismissedUbanTokens, setDismissedUbanTokens] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(DISMISSED_UBAN_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const setCurrentUsername = useCallback((name: string) => {
    const clean = name.trim().slice(0, 64);
    setCurrentUsernameState(clean);
    try {
      if (clean) {
        localStorage.setItem(USERNAME_STORAGE_KEY, clean);
      } else {
        localStorage.removeItem(USERNAME_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const isAdmin = isAuthorizedAdmin(authUser);

  const needsCloudPushRef = useRef(false);
  const lastSavedJsonRef = useRef<string>('');

  // Persist locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [state]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Subscribe to public storefront document in Firestore
  useEffect(() => {
    const storeRef = doc(db, 'public_store', 'main');
    const unsubscribe = onSnapshot(
      storeRef,
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data() as { payload?: Partial<PublicStorePayload> };
        if (!data?.payload) return;
        needsCloudPushRef.current = false;
        setState((prev) => {
          const merged = mergePublicPayload(prev, data.payload!);
          lastSavedJsonRef.current = JSON.stringify(
            sanitizePublicPayload(merged)
          );
          return merged;
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, PUBLIC_STORE_DOC_PATH);
      }
    );
    return unsubscribe;
  }, []);

  // Subscribe to orders ONLY when authorized admin (juanyitopro@gmail.com) is signed in
  useEffect(() => {
    if (!authReady || !isAdmin) return;
    const ordersQuery = query(collection(db, 'orders'), limit(100));
    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const remoteOrders = snapshot.docs.map((d) => d.data() as OrderItem);
        remoteOrders.sort((a, b) =>
          (b.createdAt || '').localeCompare(a.createdAt || '')
        );
        setState((prev) => ({
          ...prev,
          orders: remoteOrders,
        }));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );
    return unsubscribe;
  }, [authReady, isAdmin]);

  // Subscribe to ALL bans when authorized admin is signed in
  useEffect(() => {
    if (!authReady || !isAdmin) return;
    const bansQuery = query(collection(db, 'bans'), limit(200));
    const unsubscribe = onSnapshot(
      bansQuery,
      (snapshot) => {
        const remoteBans = snapshot.docs.map((d) => d.data() as BanRecord);
        remoteBans.sort((a, b) =>
          (b.updatedAt || '').localeCompare(a.updatedAt || '')
        );
        setState((prev) => ({
          ...prev,
          bans: remoteBans,
        }));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'bans');
      }
    );
    return unsubscribe;
  }, [authReady, isAdmin]);

  // Subscribe to ALL username_bans when authorized admin is signed in
  useEffect(() => {
    if (!authReady || !isAdmin) return;
    const uBansQuery = query(collection(db, 'username_bans'), limit(200));
    const unsubscribe = onSnapshot(
      uBansQuery,
      (snapshot) => {
        const remote = snapshot.docs.map((d) => d.data() as UsernameBanRecord);
        remote.sort((a, b) =>
          (b.updatedAt || '').localeCompare(a.updatedAt || '')
        );
        setState((prev) => ({
          ...prev,
          usernameBans: remote,
        }));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'username_bans');
      }
    );
    return unsubscribe;
  }, [authReady, isAdmin]);

  // Subscribe to ALL web visitors & support tickets when authorized admin is signed in
  useEffect(() => {
    if (!authReady || !isAdmin) return;
    const visitorsQuery = query(collection(db, 'visitors'), limit(150));
    const unsubVisitors = onSnapshot(
      visitorsQuery,
      (snapshot) => {
        const remoteVisitors = snapshot.docs.map(
          (d) => d.data() as VisitorRecord
        );
        remoteVisitors.sort((a, b) =>
          (b.joinedAt || '').localeCompare(a.joinedAt || '')
        );
        setState((prev) => ({
          ...prev,
          visitors: remoteVisitors,
        }));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'visitors');
      }
    );

    const ticketsQuery = query(collection(db, 'support_tickets'), limit(150));
    const unsubTickets = onSnapshot(
      ticketsQuery,
      (snapshot) => {
        const remoteTickets = snapshot.docs.map(
          (d) => d.data() as SupportTicket
        );
        remoteTickets.sort((a, b) =>
          (b.createdAt || '').localeCompare(a.createdAt || '')
        );
        setState((prev) => ({
          ...prev,
          supportTickets: remoteTickets,
        }));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'support_tickets');
      }
    );

    return () => {
      unsubVisitors();
      unsubTickets();
    };
  }, [authReady, isAdmin]);

  // Log when a user joins the web with a username (and/or Google login)
  useEffect(() => {
    if (!authReady || isAdmin) return;
    const email = authUser?.email?.toLowerCase() || '';
    const activeName =
      currentUsername.trim() || authUser?.displayName?.trim() || '';
    if (!activeName && !email) return;

    const sessionKey = `lexxuz_visit_${activeName.toLowerCase()}_${email}`;
    try {
      if (sessionStorage.getItem(sessionKey)) return;
      sessionStorage.setItem(sessionKey, '1');
    } catch {
      // Proceed even if sessionStorage is unavailable
    }

    const record: VisitorRecord = {
      id: `vis_${Date.now()}_${Math.floor(100 + Math.random() * 900)}`,
      userEmail: (email || 'Sin Google').slice(0, 120),
      userName: (activeName || email.split('@')[0] || 'Usuario').slice(0, 120),
      eventType: email ? 'google_login' : 'visit',
      deviceLabel: detectDeviceLabel().slice(0, 80),
      joinedAt: new Date().toISOString().slice(0, 64),
    };

    setState((prev) => ({
      ...prev,
      visitors: [record, ...prev.visitors].slice(0, 150),
    }));

    void (async () => {
      try {
        await setDoc(doc(db, 'visitors', record.id), record);
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.CREATE,
          `visitors/${record.id}`
        );
      }
    })();
  }, [authReady, authUser, currentUsername, isAdmin]);

  // Subscribe to username_bans doc matching currentUsername
  useEffect(() => {
    const uKey = usernameToKey(currentUsername);
    if (!authReady || !uKey || isAdmin) {
      setRemoteUsernameBan(null);
      return;
    }

    const ref = doc(db, 'username_bans', uKey);
    const unsubscribe = onSnapshot(
      ref,
      (snap) => {
        if (!snap.exists()) {
          setRemoteUsernameBan(null);
        } else {
          setRemoteUsernameBan(snap.data() as UsernameBanRecord);
        }
      },
      (error) => {
        handleFirestoreError(
          error,
          OperationType.GET,
          `username_bans/${uKey}`
        );
      }
    );
    return unsubscribe;
  }, [authReady, currentUsername, isAdmin]);

  // Subscribe to ONLY the signed-in user's own ban record (never affects admin)
  const signedInEmail = authUser?.email?.toLowerCase() || '';
  const signedInVerified = Boolean(authUser?.emailVerified);
  useEffect(() => {
    if (!authReady || !signedInEmail || !signedInVerified || isAdmin) {
      setRemoteUserBan(null);
      return;
    }

    const userBanQuery = query(
      collection(db, 'bans'),
      where('email', '==', signedInEmail),
      limit(1)
    );
    const unsubscribe = onSnapshot(
      userBanQuery,
      (snapshot) => {
        if (snapshot.empty) {
          setRemoteUserBan(null);
        } else {
          setRemoteUserBan(snapshot.docs[0].data() as BanRecord);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'bans');
      }
    );
    return unsubscribe;
  }, [authReady, signedInEmail, signedInVerified, isAdmin]);

  // Debounced cloud sync of public store config when edited by authorized admin
  useEffect(() => {
    if (!authReady || !isAdmin || !needsCloudPushRef.current) return;

    const payload = sanitizePublicPayload(state);
    const serialized = JSON.stringify(payload);
    if (serialized === lastSavedJsonRef.current) {
      needsCloudPushRef.current = false;
      return;
    }

    const timer = window.setTimeout(async () => {
      try {
        await setDoc(doc(db, 'public_store', 'main'), {
          updatedAt: new Date().toISOString().slice(0, 64),
          updatedBy: (authUser?.email || ADMIN_EMAIL).slice(0, 120),
          payload,
        });
        lastSavedJsonRef.current = serialized;
        needsCloudPushRef.current = false;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, PUBLIC_STORE_DOC_PATH);
      }
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [state, authReady, isAdmin, authUser]);

  const mutatePublic = useCallback((updater: (prev: AppState) => AppState) => {
    needsCloudPushRef.current = true;
    setState(updater);
  }, []);

  const updateSettings = useCallback(
    (updater: (prev: StoreSettings) => StoreSettings) => {
      mutatePublic((prev) => ({
        ...prev,
        settings: updater(prev.settings),
      }));
    },
    [mutatePublic]
  );

  const addPanel = useCallback(
    (panel: Omit<PanelItem, 'id'>) => {
      const newPanel: PanelItem = {
        ...panel,
        id: `panel-${Date.now()}`,
      };
      mutatePublic((prev) => ({
        ...prev,
        panels: [newPanel, ...prev.panels],
      }));
    },
    [mutatePublic]
  );

  const updatePanel = useCallback(
    (id: string, patch: Partial<PanelItem>) => {
      mutatePublic((prev) => ({
        ...prev,
        panels: prev.panels.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      }));
    },
    [mutatePublic]
  );

  const deletePanel = useCallback(
    (id: string) => {
      mutatePublic((prev) => ({
        ...prev,
        panels: prev.panels.filter((p) => p.id !== id),
      }));
    },
    [mutatePublic]
  );

  const addUpdate = useCallback(
    (update: Omit<UpdateItem, 'id'>, launchAnnouncement: boolean) => {
      const id = `upd-${Date.now()}`;
      const newUpdate: UpdateItem = { ...update, id };
      const announcement: ActiveAnnouncement | null = launchAnnouncement
        ? {
            id: `ann-${Date.now()}`,
            title: update.title,
            version: update.version,
            message: update.changes,
            durationSeconds: update.durationSeconds,
            barColor: update.barColor,
            buttons: update.buttons,
            triggeredAt: Date.now(),
          }
        : null;

      mutatePublic((prev) => ({
        ...prev,
        updates: [newUpdate, ...prev.updates],
        activeAnnouncement: announcement ?? prev.activeAnnouncement,
      }));
    },
    [mutatePublic]
  );

  const editUpdate = useCallback(
    (id: string, patch: Partial<UpdateItem>, launchPopup = true) => {
      mutatePublic((prev) => {
        const nextUpdates = prev.updates.map((u) =>
          u.id === id ? { ...u, ...patch } : u
        );
        const updatedItem = nextUpdates.find((u) => u.id === id);
        const nextAnnouncement: ActiveAnnouncement | null =
          launchPopup && updatedItem
            ? {
                id: `ann-${Date.now()}`,
                title: updatedItem.title,
                version: updatedItem.version,
                message: updatedItem.changes,
                durationSeconds: updatedItem.durationSeconds,
                barColor: updatedItem.barColor,
                buttons: updatedItem.buttons,
                triggeredAt: Date.now(),
              }
            : prev.activeAnnouncement;

        return {
          ...prev,
          updates: nextUpdates,
          activeAnnouncement: nextAnnouncement,
        };
      });
    },
    [mutatePublic]
  );

  const deleteUpdate = useCallback(
    (id: string) => {
      mutatePublic((prev) => ({
        ...prev,
        updates: prev.updates.filter((u) => u.id !== id),
      }));
    },
    [mutatePublic]
  );

  const launchAnnouncement = useCallback(
    (announcement: Omit<ActiveAnnouncement, 'id' | 'triggeredAt'>) => {
      mutatePublic((prev) => ({
        ...prev,
        activeAnnouncement: {
          ...announcement,
          id: `ann-${Date.now()}`,
          triggeredAt: Date.now(),
        },
      }));
    },
    [mutatePublic]
  );

  const dismissAnnouncement = useCallback(() => {
    setState((prev) => {
      const next = {
        ...prev,
        activeAnnouncement: null,
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  }, []);

  // Blurred Ads CRUD
  const addBlurredAd = useCallback(
    (ad: Omit<BlurredAdItem, 'id' | 'createdAt'>) => {
      const item: BlurredAdItem = {
        ...ad,
        id: `blur-${Date.now()}`,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      mutatePublic((prev) => ({
        ...prev,
        blurredAds: [item, ...prev.blurredAds],
      }));
    },
    [mutatePublic]
  );

  const updateBlurredAd = useCallback(
    (id: string, patch: Partial<BlurredAdItem>) => {
      mutatePublic((prev) => ({
        ...prev,
        blurredAds: prev.blurredAds.map((a) =>
          a.id === id ? { ...a, ...patch } : a
        ),
      }));
    },
    [mutatePublic]
  );

  const deleteBlurredAd = useCallback(
    (id: string) => {
      mutatePublic((prev) => ({
        ...prev,
        blurredAds: prev.blurredAds.filter((a) => a.id !== id),
      }));
    },
    [mutatePublic]
  );

  // --- USER BANS CRUD ---
  const banUser = useCallback(
    (input: {
      email: string;
      banType: BanType;
      durationDays: number;
      reason: string;
    }) => {
      const cleanEmail = input.email.trim().toLowerCase().slice(0, 120);
      if (!cleanEmail || cleanEmail === ADMIN_EMAIL.toLowerCase()) return;

      const id = emailToBanId(cleanEmail);
      const now = Date.now();
      const nowIso = new Date(now).toISOString().slice(0, 64);
      const days =
        input.banType === 'temporary'
          ? Math.min(3650, Math.max(1, Math.round(input.durationDays || 1)))
          : 0;
      const expiresAt =
        input.banType === 'temporary'
          ? new Date(now + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 64)
          : '';

      const record: BanRecord = {
        id,
        email: cleanEmail,
        banType: input.banType,
        durationDays: days,
        reason: (input.reason.trim() || 'Incumplimiento de normas de seguridad').slice(
          0,
          300
        ),
        active: true,
        warningDismissed: false,
        bannedAt: nowIso,
        expiresAt,
        updatedAt: nowIso,
      };

      setState((prev) => {
        const exists = prev.bans.some((b) => b.id === id);
        return {
          ...prev,
          bans: exists
            ? prev.bans.map((b) => (b.id === id ? record : b))
            : [record, ...prev.bans],
        };
      });

      if (isAdmin) {
        void (async () => {
          try {
            await setDoc(doc(db, 'bans', id), record);
          } catch (error) {
            handleFirestoreError(error, OperationType.WRITE, `bans/${id}`);
          }
        })();
      }
    },
    [isAdmin]
  );

  const updateBan = useCallback(
    (id: string, patch: Partial<BanRecord>) => {
      const nowIso = new Date().toISOString().slice(0, 64);
      let updatedRecord: BanRecord | null = null;

      setState((prev) => ({
        ...prev,
        bans: prev.bans.map((b) => {
          if (b.id !== id) return b;
          updatedRecord = { ...b, ...patch, updatedAt: nowIso };
          return updatedRecord;
        }),
      }));

      if (isAdmin && updatedRecord) {
        const rec: BanRecord = updatedRecord;
        void (async () => {
          try {
            await updateDoc(doc(db, 'bans', id), {
              banType: rec.banType,
              durationDays: rec.durationDays,
              reason: rec.reason,
              active: rec.active,
              warningDismissed: rec.warningDismissed,
              bannedAt: rec.bannedAt,
              expiresAt: rec.expiresAt,
              updatedAt: rec.updatedAt,
            });
          } catch (error) {
            handleFirestoreError(error, OperationType.UPDATE, `bans/${id}`);
          }
        })();
      }
    },
    [isAdmin]
  );

  const deleteBan = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        bans: prev.bans.filter((b) => b.id !== id),
      }));

      if (isAdmin) {
        void (async () => {
          try {
            await deleteDoc(doc(db, 'bans', id));
          } catch (error) {
            handleFirestoreError(error, OperationType.DELETE, `bans/${id}`);
          }
        })();
      }
    },
    [isAdmin]
  );

  // --- USERNAME BANS CRUD ---
  const banUsername = useCallback(
    (input: {
      username: string;
      banType: BanType;
      durationDays: number;
      reason: string;
    }) => {
      const cleanName = input.username.trim().slice(0, 64);
      const id = usernameToKey(cleanName);
      if (!id) return;

      const now = Date.now();
      const nowIso = new Date(now).toISOString().slice(0, 64);
      const days =
        input.banType === 'temporary'
          ? Math.min(3650, Math.max(1, Math.round(input.durationDays || 1)))
          : 0;
      const expiresAt =
        input.banType === 'temporary'
          ? new Date(now + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 64)
          : '';

      const record: UsernameBanRecord = {
        id,
        username: cleanName,
        banType: input.banType,
        durationDays: days,
        reason: (
          input.reason.trim() || 'Incumplimiento de normas de seguridad'
        ).slice(0, 300),
        active: true,
        warningDismissed: false,
        bannedAt: nowIso,
        expiresAt,
        updatedAt: nowIso,
      };

      setState((prev) => {
        const exists = prev.usernameBans.some((b) => b.id === id);
        return {
          ...prev,
          usernameBans: exists
            ? prev.usernameBans.map((b) => (b.id === id ? record : b))
            : [record, ...prev.usernameBans],
        };
      });

      if (isAdmin) {
        void (async () => {
          try {
            await setDoc(doc(db, 'username_bans', id), record);
          } catch (error) {
            handleFirestoreError(
              error,
              OperationType.WRITE,
              `username_bans/${id}`
            );
          }
        })();
      }
    },
    [isAdmin]
  );

  const updateUsernameBan = useCallback(
    (id: string, patch: Partial<UsernameBanRecord>) => {
      const nowIso = new Date().toISOString().slice(0, 64);
      let updatedRecord: UsernameBanRecord | null = null;

      setState((prev) => ({
        ...prev,
        usernameBans: prev.usernameBans.map((b) => {
          if (b.id !== id) return b;
          updatedRecord = { ...b, ...patch, updatedAt: nowIso };
          return updatedRecord;
        }),
      }));

      if (isAdmin && updatedRecord) {
        const rec: UsernameBanRecord = updatedRecord;
        void (async () => {
          try {
            await updateDoc(doc(db, 'username_bans', id), {
              banType: rec.banType,
              durationDays: rec.durationDays,
              reason: rec.reason,
              active: rec.active,
              warningDismissed: rec.warningDismissed,
              bannedAt: rec.bannedAt,
              expiresAt: rec.expiresAt,
              updatedAt: rec.updatedAt,
            });
          } catch (error) {
            handleFirestoreError(
              error,
              OperationType.UPDATE,
              `username_bans/${id}`
            );
          }
        })();
      }
    },
    [isAdmin]
  );

  const deleteUsernameBan = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        usernameBans: prev.usernameBans.filter((b) => b.id !== id),
      }));

      if (isAdmin) {
        void (async () => {
          try {
            await deleteDoc(doc(db, 'username_bans', id));
          } catch (error) {
            handleFirestoreError(
              error,
              OperationType.DELETE,
              `username_bans/${id}`
            );
          }
        })();
      }
    },
    [isAdmin]
  );

  const myBanRecord: BanRecord | null = (() => {
    if (!signedInEmail || isAdmin) return null;
    if (remoteUserBan) return remoteUserBan;
    return (
      state.bans.find((b) => b.email.toLowerCase() === signedInEmail) || null
    );
  })();

  const myUsernameBanRecord: UsernameBanRecord | null = (() => {
    const uKey = usernameToKey(currentUsername);
    if (!uKey || isAdmin) return null;
    const raw =
      remoteUsernameBan ||
      state.usernameBans.find((b) => b.id === uKey) ||
      null;
    if (!raw) return null;
    const token = `${raw.id}:${raw.updatedAt}`;
    if (dismissedUbanTokens.includes(token)) {
      return { ...raw, warningDismissed: true };
    }
    return raw;
  })();

  const dismissMyBanWarning = useCallback(async () => {
    if (myBanRecord) {
      const nowIso = new Date().toISOString().slice(0, 64);

      setRemoteUserBan((prev) =>
        prev ? { ...prev, warningDismissed: true, updatedAt: nowIso } : prev
      );
      setState((prev) => ({
        ...prev,
        bans: prev.bans.map((b) =>
          b.id === myBanRecord.id
            ? { ...b, warningDismissed: true, updatedAt: nowIso }
            : b
        ),
      }));

      if (signedInVerified) {
        try {
          await updateDoc(doc(db, 'bans', myBanRecord.id), {
            warningDismissed: true,
            updatedAt: nowIso,
          });
        } catch (error) {
          handleFirestoreError(
            error,
            OperationType.UPDATE,
            `bans/${myBanRecord.id}`
          );
        }
      }
    }

    if (myUsernameBanRecord) {
      const token = `${myUsernameBanRecord.id}:${myUsernameBanRecord.updatedAt}`;
      setDismissedUbanTokens((prev) => {
        const next = prev.includes(token) ? prev : [...prev, token];
        try {
          localStorage.setItem(DISMISSED_UBAN_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage error
        }
        return next;
      });
    }
  }, [myBanRecord, myUsernameBanRecord, signedInVerified]);

  const createOrder = useCallback(
    (order: Omit<OrderItem, 'id' | 'status' | 'createdAt'>): OrderItem => {
      const orderId = `ORD-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
      const created: OrderItem = {
        id: orderId.slice(0, 64),
        panelId: order.panelId.slice(0, 80) || 'panel',
        panelTitle: order.panelTitle.slice(0, 120) || 'Panel',
        amount: Math.min(100000000, Math.max(0, Number(order.amount) || 0)),
        buyerName: order.buyerName.trim().slice(0, 120) || 'Cliente',
        buyerContact: order.buyerContact.trim().slice(0, 120) || 'Sin contacto',
        paymentMethod: order.paymentMethod,
        reference: order.reference.trim().slice(0, 160) || 'Sin referencia',
        status: 'Pendiente',
        createdAt: new Date().toISOString().slice(0, 64),
      };

      setState((prev) => ({
        ...prev,
        orders: [created, ...prev.orders],
      }));

      void (async () => {
        try {
          await setDoc(doc(db, 'orders', created.id), created);
        } catch (error) {
          handleFirestoreError(
            error,
            OperationType.CREATE,
            `orders/${created.id}`
          );
        }
      })();

      return created;
    },
    []
  );

  const updateOrderStatus = useCallback(
    (id: string, status: OrderStatus) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o.id === id ? { ...o, status } : o)),
      }));

      if (isAdmin) {
        void (async () => {
          try {
            await updateDoc(doc(db, 'orders', id), { status });
          } catch (error) {
            handleFirestoreError(error, OperationType.UPDATE, `orders/${id}`);
          }
        })();
      }
    },
    [isAdmin]
  );

  const deleteOrder = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.filter((o) => o.id !== id),
      }));

      if (isAdmin) {
        void (async () => {
          try {
            await deleteDoc(doc(db, 'orders', id));
          } catch (error) {
            handleFirestoreError(error, OperationType.DELETE, `orders/${id}`);
          }
        })();
      }
    },
    [isAdmin]
  );

  const updateBanner = useCallback(
    (id: string, patch: Partial<AdBanner>) => {
      mutatePublic((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          monetization: {
            ...prev.settings.monetization,
            banners: prev.settings.monetization.banners.map((b) =>
              b.id === id ? { ...b, ...patch } : b
            ),
          },
        },
      }));
    },
    [mutatePublic]
  );

  // --- VISUAL BUILDER, SCRIPTS & ACCESS KEYS MUTATIONS ---
  const updateBuilderProject = useCallback(
    (updater: (prev: VisualCanvasProject) => VisualCanvasProject) => {
      mutatePublic((prev) => ({
        ...prev,
        builderProject: updater(prev.builderProject),
      }));
    },
    [mutatePublic]
  );

  const addScript = useCallback(
    (script: Omit<SavedScript, 'id' | 'updatedAt'>) => {
      const item: SavedScript = {
        ...script,
        id: `scr-${Date.now()}`,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      mutatePublic((prev) => ({
        ...prev,
        scripts: [item, ...prev.scripts],
      }));
    },
    [mutatePublic]
  );

  const updateScript = useCallback(
    (id: string, patch: Partial<SavedScript>) => {
      mutatePublic((prev) => ({
        ...prev,
        scripts: prev.scripts.map((s) =>
          s.id === id
            ? { ...s, ...patch, updatedAt: new Date().toISOString().slice(0, 10) }
            : s
        ),
      }));
    },
    [mutatePublic]
  );

  const deleteScript = useCallback(
    (id: string) => {
      mutatePublic((prev) => ({
        ...prev,
        scripts: prev.scripts.filter((s) => s.id !== id),
      }));
    },
    [mutatePublic]
  );

  const addAccessKey = useCallback(
    (cred: Omit<AccessCredential, 'id'>) => {
      const item: AccessCredential = {
        ...cred,
        id: `key-${Date.now()}`,
      };
      mutatePublic((prev) => ({
        ...prev,
        accessKeys: [item, ...prev.accessKeys],
      }));
    },
    [mutatePublic]
  );

  const updateAccessKey = useCallback(
    (id: string, patch: Partial<AccessCredential>) => {
      mutatePublic((prev) => ({
        ...prev,
        accessKeys: prev.accessKeys.map((k) =>
          k.id === id ? { ...k, ...patch } : k
        ),
      }));
    },
    [mutatePublic]
  );

  const deleteAccessKey = useCallback(
    (id: string) => {
      mutatePublic((prev) => ({
        ...prev,
        accessKeys: prev.accessKeys.filter((k) => k.id !== id),
      }));
    },
    [mutatePublic]
  );

  const setShowFloatingMenuOnStore = useCallback(
    (visible: boolean) => {
      mutatePublic((prev) => ({
        ...prev,
        showFloatingMenuOnStore: visible,
      }));
    },
    [mutatePublic]
  );

  const createSupportTicket = useCallback(
    (input: { message: string; username?: string; userEmail?: string }) => {
      const cleanMessage = input.message.trim().slice(0, 1000);
      if (!cleanMessage) return;

      const uname = (
        input.username?.trim() ||
        currentUsername.trim() ||
        authUser?.displayName ||
        'Invitado'
      ).slice(0, 64);

      const email = (
        input.userEmail?.trim() ||
        authUser?.email ||
        'Sin Google'
      ).slice(0, 120);

      const ticket: SupportTicket = {
        id: `tkt_${Date.now()}_${Math.floor(100 + Math.random() * 900)}`,
        username: uname,
        userEmail: email,
        message: cleanMessage,
        status: 'Pendiente',
        createdAt: new Date().toISOString().slice(0, 64),
      };

      setState((prev) => ({
        ...prev,
        supportTickets: [ticket, ...prev.supportTickets],
      }));

      void (async () => {
        try {
          await setDoc(doc(db, 'support_tickets', ticket.id), ticket);
        } catch (error) {
          handleFirestoreError(
            error,
            OperationType.CREATE,
            `support_tickets/${ticket.id}`
          );
        }
      })();
    },
    [authUser, currentUsername]
  );

  const updateSupportTicketStatus = useCallback(
    (id: string, status: SupportTicketStatus) => {
      setState((prev) => ({
        ...prev,
        supportTickets: prev.supportTickets.map((t) =>
          t.id === id ? { ...t, status } : t
        ),
      }));

      if (isAdmin) {
        void (async () => {
          try {
            await updateDoc(doc(db, 'support_tickets', id), { status });
          } catch (error) {
            handleFirestoreError(
              error,
              OperationType.UPDATE,
              `support_tickets/${id}`
            );
          }
        })();
      }
    },
    [isAdmin]
  );

  const deleteSupportTicket = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        supportTickets: prev.supportTickets.filter((t) => t.id !== id),
      }));

      if (isAdmin) {
        void (async () => {
          try {
            await deleteDoc(doc(db, 'support_tickets', id));
          } catch (error) {
            handleFirestoreError(
              error,
              OperationType.DELETE,
              `support_tickets/${id}`
            );
          }
        })();
      }
    },
    [isAdmin]
  );

  const deleteVisitor = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        visitors: prev.visitors.filter((v) => v.id !== id),
      }));

      if (isAdmin) {
        void (async () => {
          try {
            await deleteDoc(doc(db, 'visitors', id));
          } catch (error) {
            handleFirestoreError(error, OperationType.DELETE, `visitors/${id}`);
          }
        })();
      }
    },
    [isAdmin]
  );

  const resetAllData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    needsCloudPushRef.current = isAdmin;
    setState(DEFAULT_APP_STATE);
  }, [isAdmin]);

  const signInGoogleUser = useCallback(async () => {
    return signInWithPopup(auth, googleProvider);
  }, []);

  const switchGoogleUser = useCallback(async () => {
    await signOut(auth);
    return signInWithPopup(auth, googleProvider);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  return {
    state,
    authUser,
    authReady,
    isAdmin,
    currentUsername,
    setCurrentUsername,
    myBanRecord,
    myUsernameBanRecord,
    signInGoogleUser,
    switchGoogleUser,
    signOutUser,
    signOutAdmin: signOutUser,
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
  };
}
