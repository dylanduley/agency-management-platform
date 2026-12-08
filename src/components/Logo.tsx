import { useId } from 'react';
import { BRAND } from '../config/brand';

export function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  const gradientId = useId();
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b9cf9" />
          <stop offset="1" stopColor="#5b3fd9" />
        </linearGradient>
      </defs>
      <path d="M20 2 L35 8 V19 C35 28.5 28.6 35.4 20 38 C11.4 35.4 5 28.5 5 19 V8 Z" fill={`url(#${gradientId})`} />
      <path
        d="M25.3 14.7 A7.5 7.5 0 1 0 25.3 25.3"
        fill="none"
        stroke="white"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark className="h-7 w-7" />
      {!collapsed && <span className="text-lg font-semibold tracking-tight text-ink">{BRAND.name}</span>}
    </div>
  );
}
