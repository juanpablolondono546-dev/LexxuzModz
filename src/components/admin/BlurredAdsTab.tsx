import React, { useState } from 'react';
import {
  Eye,
  Image as ImageIcon,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Type,
} from 'lucide-react';
import { PRESET_IMAGES } from '../../data/defaultData';
import {
  BlurredAdBlurLevel,
  BlurredAdItem,
  BlurredAdPlacement,
} from '../../types';
import { BlurredAdCard } from '../BlurredAdsRenderer';

interface BlurredAdsTabProps {
  blurredAds: BlurredAdItem[];
  onAddBlurredAd: (ad: Omit<BlurredAdItem, 'id' | 'createdAt'>) => void;
  onUpdateBlurredAd: (id: string, patch: Partial<BlurredAdItem>) => void;
  onDeleteBlurredAd: (id: string) => void;
  onNotify: (msg: string) => void;
}

const ACCENT_PRESETS = [
  { label: 'Azul Tech', value: '#38bdf8' },
  { label: 'Esmeralda', value: '#10b981' },
  { label: 'Ámbar Dorado', value: '#f59e0b' },
  { label: 'Rosa Neón', value: '#f43f5e' },
  { label: 'Violeta', value: '#a855f7' },
];

export function BlurredAdsTab({
  blurredAds,
  onAddBlurredAd,
  onUpdateBlurredAd,
  onDeleteBlurredAd,
  onNotify,
}: BlurredAdsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [enabled, setEnabled] = useState(true);
  const [placement, setPlacement] = useState<BlurredAdPlacement>('inline');
  const [blurLevel, setBlurLevel] = useState<BlurredAdBlurLevel>('xl');
  const [accentColor, setAccentColor] = useState('#38bdf8');
  const [kicker, setKicker] = useState('COMUNICADO OFICIAL');
  const [title, setTitle] = useState('');
  const [texts, setTexts] = useState<string[]>([
    'Escribe aquí el mensaje principal con fondo difuminado para tus usuarios.',
  ]);
  const [imageUrl, setImageUrl] = useState(PRESET_IMAGES[4].url);
  const [buttonLabel, setButtonLabel] = useState('Ver catálogo');
  const [buttonUrl, setButtonUrl] = useState('#catalogo');
  const [previewModalOpen, setPreviewModalOpen] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setEnabled(true);
    setPlacement('inline');
    setBlurLevel('xl');
    setAccentColor('#38bdf8');
    setKicker('COMUNICADO OFICIAL');
    setTitle('');
    setTexts([
      'Escribe aquí el mensaje principal con fondo difuminado para tus usuarios.',
    ]);
    setImageUrl(PRESET_IMAGES[4].url);
    setButtonLabel('Ver catálogo');
    setButtonUrl('#catalogo');
  };

  const startEdit = (ad: BlurredAdItem) => {
    setEditingId(ad.id);
    setEnabled(ad.enabled);
    setPlacement(ad.placement);
    setBlurLevel(ad.blurLevel);
    setAccentColor(ad.accentColor || '#38bdf8');
    setKicker(ad.kicker);
    setTitle(ad.title);
    setTexts(ad.texts.length > 0 ? ad.texts : ['']);
    setImageUrl(ad.imageUrl || '');
    setButtonLabel(ad.buttonLabel || '');
    setButtonUrl(ad.buttonUrl || '');
  };

  const handleAddTextBlock = () => {
    setTexts((prev) => [...prev, '']);
  };

  const handleUpdateTextBlock = (index: number, value: string) => {
    setTexts((prev) => prev.map((t, i) => (i === index ? value : t)));
  };

  const handleRemoveTextBlock = (index: number) => {
    setTexts((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : ['']));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedTexts = texts.map((t) => t.trim()).filter(Boolean);
    if (!title.trim() && cleanedTexts.length === 0) return;

    const payload: Omit<BlurredAdItem, 'id' | 'createdAt'> = {
      enabled,
      placement,
      blurLevel,
      accentColor,
      kicker: kicker.trim(),
      title: title.trim() || 'Anuncio oficial',
      texts: cleanedTexts,
      imageUrl: imageUrl.trim() || undefined,
      buttonLabel: buttonLabel.trim() || undefined,
      buttonUrl: buttonUrl.trim() || undefined,
    };

    if (editingId) {
      onUpdateBlurredAd(editingId, payload);
      onNotify('Anuncio difuminado actualizado.');
      resetForm();
    } else {
      onAddBlurredAd(payload);
      onNotify('Anuncio con fondo difuminado publicado.');
      resetForm();
    }
  };

  const previewAd: BlurredAdItem = {
    id: 'preview-blurred-ad',
    enabled: true,
    placement,
    blurLevel,
    accentColor,
    kicker: kicker || 'COMUNICADO OFICIAL',
    title: title || 'Título del anuncio difuminado',
    texts:
      texts.some((t) => t.trim())
        ? texts
        : ['Aquí aparecerán todos los bloques de texto que agregues.'],
    imageUrl: imageUrl.trim() || undefined,
    buttonLabel: buttonLabel.trim() || undefined,
    buttonUrl: buttonUrl.trim() || undefined,
    createdAt: new Date().toISOString().slice(0, 10),
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="glass-surface rounded-2xl p-6 xl:col-span-7 space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-white">
                {editingId
                  ? 'Editar anuncio difuminado'
                  : 'Creador de Anuncios Difuminados y Textos'}
              </h2>
              <p className="text-xs text-slate-400">
                Crea tarjetas o ventanas centradas con fondo difuminado y agrega los textos que quieras.
              </p>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-slate-400 hover:text-white shrink-0"
              >
                Cancelar edición
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Formato en la tienda
              </label>
              <select
                value={placement}
                onChange={(e) =>
                  setPlacement(e.target.value as BlurredAdPlacement)
                }
                className="w-full rounded-xl border border-white/10 bg-[#0d121d] px-3 py-2.5 text-sm text-white focus:border-sky-400/60 focus:outline-none"
              >
                <option value="inline">Tarjeta difuminada en la tienda</option>
                <option value="modal">
                  Ventana centrada (pantalla difuminada)
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Intensidad del difuminado
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'sm', label: 'Suave' },
                    { id: 'md', label: 'Medio' },
                    { id: 'xl', label: 'Intenso' },
                  ] as Array<{ id: BlurredAdBlurLevel; label: string }>
                ).map((lvl) => (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setBlurLevel(lvl.id)}
                    className={`rounded-xl border py-2 text-xs font-medium transition-colors ${
                      blurLevel === lvl.id
                        ? 'border-sky-400 bg-sky-500/20 text-white'
                        : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                    }`}
                  >
                    {lvl.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Etiqueta superior (opcional)
              </label>
              <input
                type="text"
                value={kicker}
                onChange={(e) => setKicker(e.target.value)}
                placeholder="COMUNICADO OFICIAL"
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-sky-400/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Color de acento
              </label>
              <div className="flex items-center gap-2">
                {ACCENT_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    title={preset.label}
                    onClick={() => setAccentColor(preset.value)}
                    className={`h-8 w-8 rounded-lg border transition-transform ${
                      accentColor === preset.value
                        ? 'border-white scale-110'
                        : 'border-white/20 opacity-75 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: preset.value }}
                  />
                ))}
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="h-8 w-10 cursor-pointer rounded-lg border border-white/15 bg-transparent"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Título del anuncio
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: Promoción especial de fin de semana"
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white focus:border-sky-400/60 focus:outline-none"
            />
          </div>

          {/* Dynamic Multi-Text Blocks */}
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Type className="h-4 w-4 text-sky-400" />
                <span>Textos del anuncio ({texts.length})</span>
              </div>
              <button
                type="button"
                onClick={handleAddTextBlock}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/30 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/25"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Agregar texto</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {texts.map((txt, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <div className="flex-1">
                    <textarea
                      rows={2}
                      value={txt}
                      onChange={(e) => handleUpdateTextBlock(idx, e.target.value)}
                      placeholder={`Texto #${idx + 1}...`}
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white focus:border-sky-400/60 focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveTextBlock(idx)}
                    aria-label={`Quitar texto ${idx + 1}`}
                    className="mt-1 rounded-xl border border-white/10 bg-white/[0.04] p-2 text-slate-400 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Background Image */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <ImageIcon className="h-3.5 w-3.5 text-sky-400" />
              <span>Imagen de fondo difuminada (opcional)</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setImageUrl('')}
                className={`rounded-lg border px-2.5 py-1 text-xs ${
                  !imageUrl
                    ? 'border-sky-400 bg-sky-500/20 text-white'
                    : 'border-white/10 bg-white/[0.04] text-slate-300'
                }`}
              >
                Solo vidrio difuminado
              </button>
              {PRESET_IMAGES.map((img) => (
                <button
                  key={img.url}
                  type="button"
                  onClick={() => setImageUrl(img.url)}
                  className={`rounded-lg border px-2.5 py-1 text-xs ${
                    imageUrl === img.url
                      ? 'border-sky-400 bg-sky-500/20 text-white'
                      : 'border-white/10 bg-white/[0.04] text-slate-300'
                  }`}
                >
                  {img.label}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="URL de imagen personalizada (opcional)"
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs text-white focus:border-sky-400/60 focus:outline-none"
            />
          </div>

          {/* Optional CTA Button */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Texto del botón (opcional)
              </label>
              <input
                type="text"
                value={buttonLabel}
                onChange={(e) => setButtonLabel(e.target.value)}
                placeholder="Ej: Ver catálogo / Descargar"
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-sky-400/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Destino (#catalogo, #actualizaciones o URL)
              </label>
              <input
                type="text"
                value={buttonUrl}
                onChange={(e) => setButtonUrl(e.target.value)}
                placeholder="#catalogo o https://..."
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-sky-400/60 focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="h-4 w-4 accent-sky-500"
            />
            <span>Mostrar anuncio activo en la tienda</span>
          </label>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors"
          >
            {editingId ? (
              <>
                <Save className="h-4 w-4" />
                <span>Guardar cambios del anuncio</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Publicar anuncio con fondo difuminado</span>
              </>
            )}
          </button>
        </form>

        {/* Live Preview */}
        <div className="xl:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
              <Eye className="h-3.5 w-3.5 text-sky-400" />
              <span>Vista previa en tiempo real</span>
            </div>
            <button
              type="button"
              onClick={() => setPreviewModalOpen(true)}
              className="rounded-lg border border-sky-400/30 bg-sky-500/15 px-2.5 py-1 text-[11px] font-medium text-sky-300 hover:bg-sky-500/25"
            >
              Probar en pantalla difuminada
            </button>
          </div>

          <BlurredAdCard ad={previewAd} />
        </div>
      </div>

      {/* Published Blurred Ads List */}
      <div className="glass-surface rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">
            Anuncios Difuminados Creados ({blurredAds.length})
          </h3>
        </div>

        {blurredAds.length === 0 ? (
          <p className="text-sm text-slate-400">
            No has creado anuncios difuminados todavía. Usa el formulario superior para crear uno.
          </p>
        ) : (
          <div className="divide-y divide-white/10">
            {blurredAds.map((ad) => (
              <div
                key={ad.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: ad.accentColor || '#38bdf8' }}
                    />
                    <span className="text-sm font-semibold text-white truncate">
                      {ad.title}
                    </span>
                    <span className="text-xs text-slate-400">
                      · {ad.placement === 'modal' ? 'Ventana centrada' : 'En la tienda'} ·{' '}
                      {ad.texts.length} texto(s)
                    </span>
                  </div>
                  {ad.texts[0] && (
                    <p className="text-xs text-slate-400 line-clamp-1">
                      {ad.texts[0]}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateBlurredAd(ad.id, { enabled: !ad.enabled });
                      onNotify(
                        ad.enabled ? 'Anuncio pausado.' : 'Anuncio activado.'
                      );
                    }}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                      ad.enabled
                        ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                        : 'border-white/10 bg-white/[0.04] text-slate-400'
                    }`}
                  >
                    {ad.enabled ? 'Activo' : 'Pausado'}
                  </button>

                  <button
                    type="button"
                    onClick={() => startEdit(ad)}
                    className="rounded-xl border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.1]"
                  >
                    Editar
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onDeleteBlurredAd(ad.id);
                      onNotify('Anuncio eliminado.');
                    }}
                    aria-label={`Eliminar ${ad.title}`}
                    className="rounded-xl border border-white/10 bg-white/[0.04] p-1.5 text-slate-400 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {previewModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-2xl"
          role="dialog"
          aria-modal="true"
        >
          <div className="relative w-full max-w-lg">
            <BlurredAdCard
              ad={previewAd}
              isModal
              onDismissModal={() => setPreviewModalOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
