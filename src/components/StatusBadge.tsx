import React from 'react';
import { CheckCircle2, HelpCircle, AlertTriangle } from 'lucide-react';
import type { VerificationStatus } from '../types/pcb';

export const STATUS_META: Record<
  VerificationStatus,
  {
    label: string;
    shortLabel: string;
    bgClass: string;
    textClass: string;
    borderClass: string;
    dotClass: string;
  }
> = {
  confirmed: {
    label: 'Confirmé',
    shortLabel: 'Confirmé',
    bgClass: 'bg-emerald-500/15',
    textClass: 'text-emerald-300',
    borderClass: 'border-emerald-500/40',
    dotClass: 'bg-emerald-400',
  },
  inferred: {
    label: 'Déduit / Hypothèse',
    shortLabel: 'Déduit',
    bgClass: 'bg-amber-500/15',
    textClass: 'text-amber-300',
    borderClass: 'border-amber-500/40',
    dotClass: 'bg-amber-400',
  },
  unknown: {
    label: 'Inconnu / À mesurer',
    shortLabel: 'Inconnu',
    bgClass: 'bg-rose-500/15',
    textClass: 'text-rose-300',
    borderClass: 'border-rose-500/40',
    dotClass: 'bg-rose-400',
  },
};

export const StatusBadge: React.FC<{
  status: VerificationStatus;
  compact?: boolean;
  className?: string;
}> = ({ status, compact = false, className = '' }) => {
  const meta = STATUS_META[status];
  const Icon =
    status === 'confirmed' ? CheckCircle2 : status === 'inferred' ? AlertTriangle : HelpCircle;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${meta.bgClass} ${meta.textClass} ${meta.borderClass} ${className}`}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span>{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
};
