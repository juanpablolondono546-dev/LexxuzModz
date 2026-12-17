import { useMemo, useState } from 'react';
import {
  AtSign,
  Ban,
  CheckCircle2,
  Eye,
  Headphones,
  MessageSquareWarning,
  MonitorSmartphone,
  RotateCcw,
  Search,
  ShieldBan,
  ShoppingBag,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { ADMIN_EMAIL } from '../../firebase';
import { evaluateBanStatus, usernameToKey } from '../../hooks/useAppState';
import {
  BanRecord,
  BanType,
  OrderItem,
  OrderStatus,
  SupportTicket,
  SupportTicketStatus,
  UsernameBanRecord,
  VisitorRecord,
} from '../../types';
import { formatCOP, formatDateTime } from '../../utils/format';

interface ActivitySupportTabProps {
  visitors: VisitorRecord[];
  orders: OrderItem[];
  supportTickets: SupportTicket[];
  bans: BanRecord[];
  usernameBans: UsernameBanRecord[];
  onUpdateTicketStatus: (id: string, status: SupportTicketStatus) => void;
  onDeleteTicket: (id: string) => void;
  onDeleteVisitor: (id: string) => void;
  onUpdateOrderStatus: (id: string, status: OrderStatus) => void;
  onBanUser: (input: {
    email: string;
    banType: BanType;
    durationDays: number;
    reason: string;
  }) => void;
  onBanUsername: (input: {
    username: string;
    banType: BanType;
    durationDays: number;
    reason: string;
  }) => void;
  onUpdateBan: (id: string, patch: Partial<BanRecord>) => void;
  onUpdateUsernameBan: (id: string, patch: Partial<UsernameBanRecord>) => void;
  onNotify: (msg: string) => void;
}

interface UnifiedAccount {
  key: string;
  username: string;
  email: string;
  deviceLabel: string;
  lastSeen: string;
  visits: VisitorRecord[];
  orders: OrderItem[];
  tickets: SupportTicket[];
  usernameBan: UsernameBanRecord | null;
  emailBan: BanRecord | null;
}

function isValidEmail(val: string): boolean {
  const clean = val.trim().toLowerCase();
  return (
    clean.includes('@') &&
    clean.includes('.') &&
    clean !== ADMIN_EMAIL.toLowerCase()
  );
}

export function ActivitySupportTab({
  visitors,
  orders,
  supportTickets,
  bans,
  usernameBans,
  onUpdateTicketStatus,
  onDeleteTicket,
  onDeleteVisitor,
  onUpdateOrderStatus,
  onBanUser,
  onBanUsername,
  onUpdateBan,
  onUpdateUsernameBan,
  onNotify,
}: ActivitySupportTabProps) {
  const [accountQuery, setAccountQuery] = useState('');
  const [selectedAccountKey, setSelectedAccountKey] = useState<string | null>(
    null
  );
  const [quickBanMenuKey, setQuickBanMenuKey] = useState<string | null>(null);
  const [modalBanType, setModalBanType] = useState<BanType>('temporary');
  const [modalBanDays, setModalBanDays] = useState(3);
  const [modalBanReason, setModalBanReason] = useState(
    'Incumplimiento de normas de seguridad.'
  );

  // Build unified user account profiles linking visits, orders, tickets, and bans
  const accounts = useMemo<UnifiedAccount[]>(() => {
    const map = new Map<string, UnifiedAccount>();

    const getOrCreate = (rawName: string, rawEmail: string): UnifiedAccount | null => {
      const cleanName = rawName.trim().replace(/^@+/, '');
      const cleanEmail = isValidEmail(rawEmail)
        ? rawEmail.trim().toLowerCase()
        : '';

      const validName =
        cleanName && cleanName !== 'Invitado' && cleanName !== 'Usuario'
          ? cleanName
          : '';

      const uKey = validName ? usernameToKey(validName) : '';
      const key = uKey || (cleanEmail ? `em_${cleanEmail}` : '');
      if (!key) return null;

      // Try finding an existing account by email if uKey wasn't found yet
      let existing = map.get(key);
      if (!existing && cleanEmail) {
        for (const acc of map.values()) {
          if (acc.email === cleanEmail) {
            existing = acc;
            break;
          }
        }
      }

      if (existing) {
        if (!existing.username && validName) existing.username = validName;
        if (!existing.email && cleanEmail) existing.email = cleanEmail;
        return existing;
      }

      const created: UnifiedAccount = {
        key,
        username: validName,
        email: cleanEmail,
        deviceLabel: 'Navegador Web',
        lastSeen: '',
        visits: [],
        orders: [],
        tickets: [],
        usernameBan: null,
        emailBan: null,
      };
      map.set(key, created);
      return created;
    };

    // 1. Seed from visitors
    for (const v of visitors) {
      const acc = getOrCreate(v.userName, v.userEmail);
      if (!acc) continue;
      acc.visits.push(v);
      if (!acc.lastSeen || (v.joinedAt || '') > acc.lastSeen) {
        acc.lastSeen = v.joinedAt;
        acc.deviceLabel = v.deviceLabel || acc.deviceLabel;
      }
    }

    // 2. Link support tickets
    for (const t of supportTickets) {
      const acc = getOrCreate(t.username || '', t.userEmail || '');
      if (!acc) continue;
      acc.tickets.push(t);
      if (!acc.lastSeen || (t.createdAt || '') > acc.lastSeen) {
        acc.lastSeen = t.createdAt;
      }
    }

    // 3. Link orders by buyerName (username) or buyerContact (email)
    for (const o of orders) {
      const buyerNameKey = usernameToKey(o.buyerName || '');
      const buyerContactLower = (o.buyerContact || '').trim().toLowerCase();

      let matched: UnifiedAccount | undefined;
      for (const acc of map.values()) {
        if (
          (buyerNameKey && acc.username && usernameToKey(acc.username) === buyerNameKey) ||
          (acc.email && buyerContactLower === acc.email)
        ) {
          matched = acc;
          break;
        }
      }

      if (!matched) {
        matched = getOrCreate(o.buyerName, o.buyerContact) ?? undefined;
      }
      if (matched) {
        matched.orders.push(o);
        if (!matched.lastSeen || (o.createdAt || '') > matched.lastSeen) {
          matched.lastSeen = o.createdAt;
        }
      }
    }

    // 4. Attach active/historical ban records
    for (const acc of map.values()) {
      if (acc.username) {
        const uKey = usernameToKey(acc.username);
        acc.usernameBan = usernameBans.find((b) => b.id === uKey) || null;
      }
      if (acc.email) {
        acc.emailBan =
          bans.find((b) => b.email.toLowerCase() === acc.email) || null;
      }
    }

    // Also include standalone usernameBans that don't have visits/orders yet
    for (const ub of usernameBans) {
      if (!map.has(ub.id)) {
        map.set(ub.id, {
          key: ub.id,
          username: ub.username,
          email: '',
          deviceLabel: 'Sin visitas recientes',
          lastSeen: ub.updatedAt || ub.bannedAt,
          visits: [],
          orders: [],
          tickets: [],
          usernameBan: ub,
          emailBan: null,
        });
      }
    }

    return Array.from(map.values()).sort((a, b) =>
      (b.lastSeen || '').localeCompare(a.lastSeen || '')
    );
  }, [visitors, supportTickets, orders, bans, usernameBans]);

  const filteredAccounts = useMemo(() => {
    const q = accountQuery.trim().toLowerCase().replace(/^@+/, '');
    if (!q) return accounts;
    return accounts.filter(
      (a) =>
        a.username.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q)
    );
  }, [accounts, accountQuery]);

  const selectedAccount = useMemo(
    () => accounts.find((a) => a.key === selectedAccountKey) || null,
    [accounts, selectedAccountKey]
  );

  const pendingTicketsCount = supportTickets.filter(
    (t) => t.status === 'Pendiente'
  ).length;

  const applyAccountBan = (
    acc: UnifiedAccount,
    type: BanType,
    days: number,
    banReason: string
  ) => {
    if (acc.username) {
      onBanUsername({
        username: acc.username,
        banType: type,
        durationDays: type === 'temporary' ? Math.max(1, days) : 0,
        reason: banReason,
      });
    }
    if (acc.email) {
      onBanUser({
        email: acc.email,
        banType: type,
        durationDays: type === 'temporary' ? Math.max(1, days) : 0,
        reason: banReason,
      });
    }
    const label = acc.username ? `@${acc.username}` : acc.email;
    onNotify(
      type === 'permanent'
        ? `${label} baneado permanentemente.`
        : `${label} baneado por ${Math.max(1, days)} día(s).`
    );
    setQuickBanMenuKey(null);
  };

  const unbanAccount = (acc: UnifiedAccount) => {
    if (acc.usernameBan) {
      onUpdateUsernameBan(acc.usernameBan.id, { active: false });
    }
    if (acc.emailBan) {
      onUpdateBan(acc.emailBan.id, { active: false });
    }
    const label = acc.username ? `@${acc.username}` : acc.email;
    onNotify(`Baneo levantado para ${label}.`);
  };

  return (
    <div className="space-y-6">
      {/* Live Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="glass-surface rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400">
              Cuentas registradas
            </span>
            <p className="mt-1.5 font-mono-tabular text-2xl font-semibold text-white">
              {accounts.length}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/15 text-sky-400">
            <UserCheck className="h-5 w-5" />
          </div>
        </div>

        <div className="glass-surface rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400">
              Accesos a la web
            </span>
            <p className="mt-1.5 font-mono-tabular text-2xl font-semibold text-sky-400">
              {visitors.length}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/15 text-sky-400">
            <Users className="h-5 w-5" />
          </div>
        </div>

        <div className="glass-surface rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400">
              Reportes de soporte pendientes
            </span>
            <p className="mt-1.5 font-mono-tabular text-2xl font-semibold text-amber-400">
              {pendingTicketsCount}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/25 bg-amber-500/15 text-amber-400">
            <Headphones className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Section 1: User Accounts Directory ("Ver cuenta" + Direct Ban) */}
      <div className="glass-surface rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Cuentas de Usuarios (Ver cuenta y Banear)
            </h2>
            <p className="text-xs text-slate-400">
              Los usuarios aparecen por su nombre de usuario para revisar sus compras, mensajes, reportes y banearlos al instante.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={accountQuery}
              onChange={(e) => setAccountQuery(e.target.value)}
              placeholder="Buscar @usuario o correo..."
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none"
            />
          </div>
        </div>

        {filteredAccounts.length === 0 ? (
          <p className="text-sm text-slate-400">
            {accounts.length === 0
              ? 'Cuando los usuarios entren con su nombre de usuario aparecerán aquí.'
              : 'No se encontraron cuentas con ese filtro.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {filteredAccounts.map((acc) => {
              const uStatus = evaluateBanStatus(acc.usernameBan);
              const eStatus = evaluateBanStatus(acc.emailBan);
              const isCurrentlyBanned =
                uStatus === 'banned' || eStatus === 'banned';
              const showQuickBan = quickBanMenuKey === acc.key;

              return (
                <div
                  key={acc.key}
                  className={`rounded-xl border p-4 transition-colors ${
                    isCurrentlyBanned
                      ? 'border-rose-500/35 bg-rose-500/[0.06]'
                      : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-sm font-semibold text-white">
                          <AtSign className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                          <span>{acc.username || 'Sin usuario'}</span>
                        </span>

                        {acc.email && (
                          <span className="font-mono-tabular text-xs text-sky-300">
                            {acc.email}
                          </span>
                        )}

                        {isCurrentlyBanned && (
                          <span className="rounded-md border border-rose-400/30 bg-rose-500/20 px-2 py-0.5 text-[11px] font-semibold text-rose-200">
                            BANEADO
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <ShoppingBag className="h-3.5 w-3.5 text-emerald-400" />
                          <span>
                            {acc.orders.length} compra
                            {acc.orders.length === 1 ? '' : 's'}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MessageSquareWarning className="h-3.5 w-3.5 text-amber-400" />
                          <span>
                            {acc.tickets.length} reporte
                            {acc.tickets.length === 1 ? '' : 's'}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MonitorSmartphone className="h-3.5 w-3.5 text-sky-400" />
                          <span>
                            {acc.visits.length} visita
                            {acc.visits.length === 1 ? '' : 's'}
                          </span>
                        </span>
                        {acc.lastSeen && (
                          <span className="font-mono-tabular">
                            · Último acceso: {formatDateTime(acc.lastSeen)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedAccountKey(acc.key)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/30 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 transition-colors"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Ver cuenta</span>
                      </button>

                      {isCurrentlyBanned ? (
                        <button
                          type="button"
                          onClick={() => unbanAccount(acc)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.12]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Quitar baneo</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setQuickBanMenuKey(showQuickBan ? null : acc.key)
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/30 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 transition-colors"
                        >
                          <ShieldBan className="h-3.5 w-3.5" />
                          <span>Banear</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Quick Ban Duration Selector */}
                  {showQuickBan && !isCurrentlyBanned && (
                    <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-slate-300 mr-1">
                        Duración:
                      </span>
                      {[1, 3, 7, 30].map((days) => (
                        <button
                          key={days}
                          type="button"
                          onClick={() =>
                            applyAccountBan(
                              acc,
                              'temporary',
                              days,
                              'Baneado desde el panel de cuentas de usuario.'
                            )
                          }
                          className="rounded-lg border border-amber-400/30 bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-200 hover:bg-amber-500/25"
                        >
                          {days} día{days === 1 ? '' : 's'}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          applyAccountBan(
                            acc,
                            'permanent',
                            0,
                            'Baneo permanente aplicado desde el panel de cuentas.'
                          )
                        }
                        className="rounded-lg border border-rose-400/40 bg-rose-500/25 px-3 py-1 text-xs font-semibold text-rose-100 hover:bg-rose-500/35"
                      >
                        Permanente
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: Support Error Messages ("Describe el Error") */}
      <div className="glass-surface rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Mensajes de Soporte (&ldquo;Describe el Error&rdquo;)
            </h2>
            <p className="text-xs text-slate-400">
              Reportes enviados por los usuarios desde el botón Contactar a soporte.
            </p>
          </div>
          <span className="font-mono-tabular text-xs text-slate-400">
            {supportTickets.length} mensaje(s)
          </span>
        </div>

        {supportTickets.length === 0 ? (
          <p className="text-sm text-slate-400">
            Aún no hay mensajes de soporte enviados por los usuarios.
          </p>
        ) : (
          <div className="space-y-3">
            {supportTickets.map((t) => {
              const isResolved = t.status === 'Resuelto';
              return (
                <div
                  key={t.id}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {t.username && (
                        <span className="font-semibold text-white">
                          @{t.username}
                        </span>
                      )}
                      <span className="font-mono-tabular text-sky-300">
                        {t.userEmail}
                      </span>
                      <span className="text-slate-500">·</span>
                      <span className="font-mono-tabular text-slate-400">
                        {formatDateTime(t.createdAt)}
                      </span>
                      <span
                        className={`font-semibold ${
                          isResolved ? 'text-emerald-400' : 'text-amber-300'
                        }`}
                      >
                        · {t.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-100 whitespace-pre-line leading-relaxed">
                      {t.message}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        const next = isResolved ? 'Pendiente' : 'Resuelto';
                        onUpdateTicketStatus(t.id, next);
                        onNotify(`Reporte marcado como ${next}.`);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                        isResolved
                          ? 'border-white/10 bg-white/[0.05] text-slate-300 hover:bg-white/[0.1]'
                          : 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{isResolved ? 'Reabrir' : 'Marcar resuelto'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onDeleteTicket(t.id);
                        onNotify('Mensaje de soporte eliminado.');
                      }}
                      aria-label="Eliminar mensaje de soporte"
                      className="rounded-xl border border-white/10 bg-white/[0.04] p-1.5 text-slate-400 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 3: Recent Web Access Log */}
      <div className="glass-surface rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Historial de Accesos Recientes
            </h2>
            <p className="text-xs text-slate-400">
              Registro cronológico cada vez que un usuario entra a la web.
            </p>
          </div>
          <span className="font-mono-tabular text-xs text-slate-400">
            {visitors.length} registro(s)
          </span>
        </div>

        {visitors.length === 0 ? (
          <p className="text-sm text-slate-400">
            Todavía no hay registros de visitas recientes.
          </p>
        ) : (
          <div className="divide-y divide-white/10">
            {visitors.map((v) => (
              <div
                key={v.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {v.eventType === 'google_login' ? (
                      <UserCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                    ) : (
                      <MonitorSmartphone className="h-4 w-4 text-sky-400 shrink-0" />
                    )}
                    <span className="text-sm font-semibold text-white truncate">
                      @{v.userName}
                    </span>
                    <span className="font-mono-tabular text-xs text-sky-300">
                      {v.userEmail}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {v.eventType === 'google_login'
                      ? 'Inició sesión con Google'
                      : 'Entró con usuario'}{' '}
                    · {v.deviceLabel} · {formatDateTime(v.joinedAt)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onDeleteVisitor(v.id);
                    onNotify('Registro de visita eliminado.');
                  }}
                  aria-label="Eliminar visita"
                  className="self-start sm:self-center rounded-xl border border-white/10 bg-white/[0.04] p-1.5 text-slate-400 hover:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Full Account Inspector Modal ("Ver cuenta") */}
      {selectedAccount && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedAccountKey(null)}
        >
          <div
            className="glass-modal relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl p-6 shadow-2xl space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedAccountKey(null)}
              aria-label="Cerrar detalle de cuenta"
              className="absolute right-4 top-4 rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Header */}
            <div className="pr-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/15 text-sky-400">
                  <AtSign className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold text-white">
                    Cuenta: @{selectedAccount.username || 'Sin usuario'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {selectedAccount.email || 'Sin correo Google vinculado'} ·{' '}
                    {selectedAccount.deviceLabel}
                  </p>
                </div>
              </div>
            </div>

            {/* Direct Ban Control Inside Inspector */}
            <div className="rounded-xl border border-rose-500/25 bg-rose-500/[0.06] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-rose-200">
                  Control de baneo de esta cuenta
                </span>
                {(evaluateBanStatus(selectedAccount.usernameBan) === 'banned' ||
                  evaluateBanStatus(selectedAccount.emailBan) === 'banned') && (
                  <button
                    type="button"
                    onClick={() => unbanAccount(selectedAccount)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.08] px-3 py-1 text-xs font-medium text-white hover:bg-white/[0.15]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Quitar baneo activo</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setModalBanType('temporary')}
                    className={`flex-1 rounded-lg border py-1.5 text-xs font-medium ${
                      modalBanType === 'temporary'
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : 'border-white/10 bg-white/[0.04] text-slate-300'
                    }`}
                  >
                    Por días
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalBanType('permanent')}
                    className={`flex-1 rounded-lg border py-1.5 text-xs font-medium ${
                      modalBanType === 'permanent'
                        ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                        : 'border-white/10 bg-white/[0.04] text-slate-300'
                    }`}
                  >
                    Permanente
                  </button>
                </div>

                {modalBanType === 'temporary' ? (
                  <input
                    type="number"
                    min={1}
                    max={3650}
                    value={modalBanDays}
                    onChange={(e) =>
                      setModalBanDays(Math.max(1, Number(e.target.value) || 1))
                    }
                    placeholder="Días"
                    className="rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-mono-tabular text-white focus:outline-none"
                  />
                ) : (
                  <div className="flex items-center px-3 text-xs text-rose-200">
                    Sin fecha de expiración
                  </div>
                )}

                <button
                  type="button"
                  onClick={() =>
                    applyAccountBan(
                      selectedAccount,
                      modalBanType,
                      modalBanDays,
                      modalBanReason
                    )
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-400"
                >
                  <Ban className="h-3.5 w-3.5" />
                  <span>Aplicar baneo</span>
                </button>
              </div>

              <input
                type="text"
                value={modalBanReason}
                onChange={(e) => setModalBanReason(e.target.value)}
                placeholder="Motivo del baneo..."
                className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none"
              />
            </div>

            {/* Purchases / Orders */}
            <div className="space-y-2.5">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-white">
                <ShoppingBag className="h-4 w-4 text-emerald-400" />
                <span>Compras y Pedidos ({selectedAccount.orders.length})</span>
              </h4>

              {selectedAccount.orders.length === 0 ? (
                <p className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 text-xs text-slate-400">
                  Esta cuenta aún no tiene compras registradas.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedAccount.orders.map((o) => (
                    <div
                      key={o.id}
                      className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-xs font-semibold text-white">
                          {o.panelTitle} ·{' '}
                          <span className="font-mono-tabular text-sky-300">
                            {formatCOP(o.amount)}
                          </span>
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {o.paymentMethod} · Ref: {o.reference} ·{' '}
                          {formatDateTime(o.createdAt)} ·{' '}
                          <span className="font-semibold text-slate-200">
                            {o.status}
                          </span>
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {o.status !== 'Aprobado' && (
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateOrderStatus(o.id, 'Aprobado');
                              onNotify(`Compra ${o.id} aprobada.`);
                            }}
                            className="rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/25"
                          >
                            Aprobar
                          </button>
                        )}
                        {o.status !== 'Rechazado' && (
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateOrderStatus(o.id, 'Rechazado');
                              onNotify(`Compra ${o.id} rechazada.`);
                            }}
                            className="rounded-lg border border-rose-400/30 bg-rose-500/15 px-2.5 py-1 text-[11px] font-medium text-rose-300 hover:bg-rose-500/25"
                          >
                            Rechazar
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Support Messages & Reports */}
            <div className="space-y-2.5">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-white">
                <MessageSquareWarning className="h-4 w-4 text-amber-400" />
                <span>
                  Mensajes y Reportes ({selectedAccount.tickets.length})
                </span>
              </h4>

              {selectedAccount.tickets.length === 0 ? (
                <p className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 text-xs text-slate-400">
                  Esta cuenta no ha enviado reportes de error.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedAccount.tickets.map((t) => {
                    const isResolved = t.status === 'Resuelto';
                    return (
                      <div
                        key={t.id}
                        className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-2"
                      >
                        <div>
                          <p className="text-[11px] text-slate-400">
                            {formatDateTime(t.createdAt)} ·{' '}
                            <span
                              className={
                                isResolved ? 'text-emerald-400' : 'text-amber-300'
                              }
                            >
                              {t.status}
                            </span>
                          </p>
                          <p className="mt-1 text-xs text-slate-100 whitespace-pre-line">
                            {t.message}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const next = isResolved ? 'Pendiente' : 'Resuelto';
                            onUpdateTicketStatus(t.id, next);
                            onNotify(`Reporte marcado como ${next}.`);
                          }}
                          className="rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[11px] text-slate-200 hover:bg-white/[0.1] shrink-0"
                        >
                          {isResolved ? 'Reabrir' : 'Marcar resuelto'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Visits Log */}
            <div className="space-y-2.5">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-white">
                <MonitorSmartphone className="h-4 w-4 text-sky-400" />
                <span>Accesos a la web ({selectedAccount.visits.length})</span>
              </h4>
              {selectedAccount.visits.length === 0 ? (
                <p className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 text-xs text-slate-400">
                  Sin registros de acceso individuales.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {selectedAccount.visits.map((v) => (
                    <div
                      key={v.id}
                      className="rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-xs text-slate-300 flex items-center justify-between gap-2"
                    >
                      <span>
                        {v.eventType === 'google_login'
                          ? 'Login con Google'
                          : 'Ingreso con usuario'}{' '}
                        · {v.deviceLabel}
                      </span>
                      <span className="font-mono-tabular text-[11px] text-slate-400">
                        {formatDateTime(v.joinedAt)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
