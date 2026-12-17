import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ShieldAlert,
  Smartphone,
  Upload,
  X,
} from 'lucide-react';
import { OrderItem, PanelItem, PaymentMethod } from '../types';
import { formatCardNumber, formatCOP, formatExpiry } from '../utils/format';

interface CheckoutModalProps {
  panel: PanelItem;
  nequiHolder: string;
  nequiNumber: string;
  defaultUsername?: string;
  defaultEmail?: string;
  onClose: () => void;
  onConfirmOrder: (order: Omit<OrderItem, 'id' | 'status' | 'createdAt'>) => OrderItem;
}

type CheckoutStep = 'warning' | 'payment' | 'success';

export function CheckoutModal({
  panel,
  nequiHolder,
  nequiNumber,
  defaultUsername = '',
  defaultEmail = '',
  onClose,
  onConfirmOrder,
}: CheckoutModalProps) {
  const [step, setStep] = useState<CheckoutStep>('warning');
  const [method, setMethod] = useState<PaymentMethod>('Nequi');
  const [copied, setCopied] = useState(false);

  // Buyer fields prefilled from active user session
  const [buyerName, setBuyerName] = useState(defaultUsername);
  const [buyerContact, setBuyerContact] = useState(defaultEmail);

  // Nequi fields
  const [nequiRef, setNequiRef] = useState('');
  const [receiptFileName, setReceiptFileName] = useState('');

  // Card fields
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardHolder, setCardHolder] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [createdOrder, setCreatedOrder] = useState<OrderItem | null>(null);

  const handleCopyNequi = async () => {
    try {
      await navigator.clipboard.writeText(nequiNumber.replace(/\s+/g, ''));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleReceiptFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setReceiptFileName(file.name);
      if (!nequiRef.trim()) {
        setNequiRef(`COMP-${file.name.slice(0, 12).toUpperCase()}`);
      }
    }
  };

  const handleSubmitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!buyerName.trim() || !buyerContact.trim()) {
      setErrorMsg('Ingresa tu nombre y un dato de contacto para registrar tu licencia.');
      return;
    }

    if (method === 'Nequi') {
      if (!nequiRef.trim()) {
        setErrorMsg('Ingresa el número de comprobante o referencia del envío por Nequi.');
        return;
      }
      const order = onConfirmOrder({
        panelId: panel.id,
        panelTitle: panel.title,
        amount: panel.price,
        buyerName: buyerName.trim(),
        buyerContact: buyerContact.trim(),
        paymentMethod: 'Nequi',
        reference: receiptFileName
          ? `${nequiRef.trim()} (${receiptFileName})`
          : nequiRef.trim(),
      });
      setCreatedOrder(order);
      setStep('success');
      return;
    }

    // Card validation
    const rawDigits = cardNumber.replace(/\s+/g, '');
    if (rawDigits.length < 13) {
      setErrorMsg('Ingresa un número de tarjeta válido.');
      return;
    }
    if (cardExpiry.length < 5) {
      setErrorMsg('Ingresa una fecha de vencimiento válida (MM/AA).');
      return;
    }
    if (cardCvv.length < 3) {
      setErrorMsg('Ingresa el código de seguridad CVV.');
      return;
    }
    if (!cardHolder.trim()) {
      setErrorMsg('Ingresa el nombre del titular de la tarjeta.');
      return;
    }

    const last4 = rawDigits.slice(-4);
    const order = onConfirmOrder({
      panelId: panel.id,
      panelTitle: panel.title,
      amount: panel.price,
      buyerName: buyerName.trim(),
      buyerContact: buyerContact.trim(),
      paymentMethod: 'Tarjeta',
      reference: `TARJETA •••• ${last4}`,
    });
    setCreatedOrder(order);
    setStep('success');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
    >
      <div className="glass-modal relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar ventana de compra"
          className="absolute right-4 top-4 rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        {/* STEP 1: MANDATORY NON-REFUNDABLE WARNING */}
        {step === 'warning' && (
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-500/15 text-amber-400">
              <ShieldAlert className="h-6 w-6" />
            </div>

            <h3 className="mt-4 text-xl font-semibold text-white">
              Confirmar compra de {panel.title}
            </h3>

            <div className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/10 p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                <p className="text-sm font-medium leading-relaxed text-amber-100">
                  ¿Seguro de comprar? Una vez comprado no se aceptan devoluciones.
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4 text-sm">
              <span className="text-slate-400">
                {panel.title} · {panel.version}
              </span>
              <span className="font-mono-tabular font-semibold text-white">
                {formatCOP(panel.price)}
              </span>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/[0.1] transition-colors whitespace-nowrap"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => setStep('payment')}
                className="rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap"
              >
                Continuar
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: PAYMENT METHOD (NEQUI / TARJETA) */}
        {step === 'payment' && (
          <form onSubmit={handleSubmitPayment}>
            <h3 className="text-xl font-semibold text-white">Finalizar pago</h3>
            <p className="mt-1 text-sm text-slate-400">
              {panel.title} ·{' '}
              <span className="font-mono-tabular text-sky-300">
                {formatCOP(panel.price)}
              </span>
            </p>

            {/* Method Selector */}
            <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-1">
              <button
                type="button"
                onClick={() => {
                  setMethod('Nequi');
                  setErrorMsg('');
                }}
                className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  method === 'Nequi'
                    ? 'bg-sky-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Smartphone className="h-4 w-4" />
                <span>Nequi</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMethod('Tarjeta');
                  setErrorMsg('');
                }}
                className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  method === 'Tarjeta'
                    ? 'bg-sky-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <CreditCard className="h-4 w-4" />
                <span>Tarjeta</span>
              </button>
            </div>

            {/* Buyer Contact Info */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Tu nombre completo
                </label>
                <input
                  type="text"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Ej. Carlos Mendoza"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  WhatsApp o Correo
                </label>
                <input
                  type="text"
                  required
                  value={buyerContact}
                  onChange={(e) => setBuyerContact(e.target.value)}
                  placeholder="Ej. +57 300 000 0000"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none"
                />
              </div>
            </div>

            {/* NEQUI PANEL */}
            {method === 'Nequi' && (
              <div className="mt-4 space-y-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Datos oficiales de transferencia Nequi</span>
                    <span className="font-mono-tabular text-sky-300">
                      {formatCOP(panel.price)}
                    </span>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-400">Titular</span>
                      <span className="text-sm font-semibold text-white">
                        {nequiHolder}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm text-slate-400">Número Nequi</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tabular text-base font-semibold text-white">
                          {nequiNumber}
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyNequi}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.07] px-2.5 py-1.5 text-xs font-medium text-sky-300 hover:bg-white/[0.12] transition-colors whitespace-nowrap"
                        >
                          {copied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                              <span className="text-emerald-300">Copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copiar número</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Número de comprobante o confirmación de envío
                  </label>
                  <input
                    type="text"
                    value={nequiRef}
                    onChange={(e) => setNequiRef(e.target.value)}
                    placeholder="Ej. M9481029 o últimos dígitos del envío"
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm font-mono-tabular text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-4 py-3 text-xs text-slate-300 hover:border-sky-400/50 hover:bg-white/[0.04] transition-colors">
                    <span className="flex items-center gap-2 truncate">
                      <Upload className="h-4 w-4 text-sky-400 shrink-0" />
                      <span className="truncate">
                        {receiptFileName
                          ? `Comprobante adjunto: ${receiptFileName}`
                          : 'Subir captura del comprobante (opcional)'}
                      </span>
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleReceiptFile}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* CARD PANEL */}
            {method === 'Tarjeta' && (
              <div className="mt-4 space-y-3.5">
                {/* Clean visual card */}
                <div className="rounded-xl border border-white/10 bg-gradient-to-br from-slate-800/80 via-slate-900/90 to-slate-950 p-4">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Pago con tarjeta</span>
                    <CreditCard className="h-4 w-4 text-sky-400" />
                  </div>
                  <p className="mt-4 font-mono-tabular text-lg tracking-wider text-white">
                    {cardNumber || '•••• •••• •••• ••••'}
                  </p>
                  <div className="mt-4 flex items-center justify-between text-xs">
                    <span className="text-slate-300 uppercase truncate max-w-[200px]">
                      {cardHolder || 'TITULAR DE TARJETA'}
                    </span>
                    <span className="font-mono-tabular text-slate-300">
                      {cardExpiry || 'MM/AA'}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Número de tarjeta
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    placeholder="4532 1900 8421 0042"
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm font-mono-tabular text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Fecha (MM/AA)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                      placeholder="09/29"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm font-mono-tabular text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      CVV
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) =>
                        setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))
                      }
                      placeholder="123"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm font-mono-tabular text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Nombre del titular
                  </label>
                  <input
                    type="text"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    placeholder="Como aparece en la tarjeta"
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {errorMsg && (
              <p className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                {errorMsg}
              </p>
            )}

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => setStep('warning')}
                className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.1] transition-colors whitespace-nowrap"
              >
                Volver
              </button>
              <button
                type="submit"
                className="rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap"
              >
                Confirmar pago
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: ORDER REGISTERED */}
        {step === 'success' && createdOrder && (
          <div className="text-center py-2">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="h-7 w-7" />
            </div>

            <h3 className="mt-4 text-xl font-semibold text-white">
              Pedido registrado correctamente
            </h3>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed">
              Tu solicitud quedó registrada en el Panel de Administrador para validación y entrega de licencia.
            </p>

            <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.04] p-4 text-left text-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Orden</span>
                <span className="font-mono-tabular font-semibold text-white">
                  {createdOrder.id}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Panel</span>
                <span className="text-white font-medium">{createdOrder.panelTitle}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Método</span>
                <span className="text-slate-200">{createdOrder.paymentMethod}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Referencia</span>
                <span className="font-mono-tabular text-slate-200 truncate max-w-[200px]">
                  {createdOrder.reference}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-white/10 pt-2">
                <span className="text-slate-400">Total</span>
                <span className="font-mono-tabular font-semibold text-sky-300">
                  {formatCOP(createdOrder.amount)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-6 w-full rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors"
            >
              Volver a la tienda
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
