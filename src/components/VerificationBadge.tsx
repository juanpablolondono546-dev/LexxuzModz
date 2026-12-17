import { VerificationBadgeType } from '../types';

interface VerificationBadgeProps {
  type: VerificationBadgeType;
  size?: 'sm' | 'md' | 'lg';
}

export function VerificationBadge({ type, size = 'md' }: VerificationBadgeProps) {
  if (type === 'none') return null;

  const dimensions =
    size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';

  const fillColor = type === 'gold' ? '#F59E0B' : '#20A4F3';
  const title =
    type === 'gold' ? 'Tienda verificada (Oro)' : 'Tienda verificada (Azul)';

  return (
    <span
      title={title}
      aria-label={title}
      className="inline-flex items-center justify-center shrink-0"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={dimensions}
        aria-hidden="true"
      >
        <path
          d="M12 2L14.4 4.1L17.6 3.7L18.7 6.7L21.5 8.1L20.9 11.2L22.5 14L20.2 16.2L20.4 19.4L17.3 20.1L15.6 22.8L12.5 21.8L9.4 22.8L7.7 20.1L4.6 19.4L4.8 16.2L2.5 14L4.1 11.2L3.5 8.1L6.3 6.7L7.4 3.7L10.6 4.1L12 2Z"
          fill={fillColor}
        />
        <path
          d="M8.9 12.2L11 14.3L15.3 9.8"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
