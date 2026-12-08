import { FlaskConical } from 'lucide-react';

export function DemoBanner() {
  return (
    <div className="flex items-center justify-center gap-2 bg-ink px-4 py-1.5 text-center text-xs text-brand-100">
      <FlaskConical size={14} className="shrink-0" />
      <span className="sm:hidden">Demo — all data is fictional.</span>
      <span className="hidden sm:inline">
        Demo environment — every client, policy and figure here is fictional and generated for portfolio purposes.
      </span>
    </div>
  );
}
