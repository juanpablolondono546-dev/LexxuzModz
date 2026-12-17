import React, { useState } from 'react';
import { ArrowRight, AtSign } from 'lucide-react';
import { VerificationBadgeType } from '../types';
import { VerificationBadge } from './VerificationBadge';

interface WelcomeOverlayProps {
  title: string;
  badgeType: VerificationBadgeType;
  initialUsername?: string;
  onEnter: (username: string) => void;
}

export function WelcomeOverlay({
  title,
  badgeType,
  initialUsername = '',
  onEnter,
}: WelcomeOverlayProps) {
  const [username, setUsername] = useState(initialUsername);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = username.trim().replace(/^@+/, '');
    if (clean.length < 2) {
      setError('Ingresa un nombre de usuario válido (mínimo 2 caracteres).');
      return;
    }
    setError('');
    onEnter(clean.slice(0, 40));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060911]/55 p-4 backdrop-blur-2xl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-title"
    >
      <form
        onSubmit={handleSubmit}
        className="glass-modal w-full max-w-md rounded-2xl p-8 text-center shadow-2xl shadow-black/70"
      >
        <div className="inline-flex items-center justify-center gap-2.5 flex-wrap">
          <h1
            id="welcome-title"
            className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white"
          >
            {title || 'Bienvenidos a LexxuzModzs'}
          </h1>
          <VerificationBadge
            type={badgeType === 'none' ? 'blue' : badgeType}
            size="lg"
          />
        </div>

        <p className="mt-3 text-sm text-slate-300 leading-relaxed">
          Plataforma oficial de paneles, actualizaciones y acceso verificado.
        </p>

        <div className="mt-6 text-left">
          <label
            htmlFor="welcome-username-input"
            className="block text-xs font-medium text-slate-300 mb-1.5"
          >
            Tu nombre de usuario para entrar
          </label>
          <div className="relative">
            <AtSign className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-400" />
            <input
              id="welcome-username-input"
              type="text"
              required
              autoFocus
              maxLength={40}
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError('');
              }}
              placeholder="Ej. LexxuzGamer"
              className="w-full rounded-xl border border-white/15 bg-white/[0.06] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-sky-400/70 focus:bg-white/[0.09] focus:outline-none transition-colors"
            />
          </div>
          {error && (
            <p className="mt-1.5 text-xs text-rose-300">{error}</p>
          )}
        </div>

        <button
          type="submit"
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors shadow-lg shadow-sky-500/20"
        >
          <span>Accesar</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
