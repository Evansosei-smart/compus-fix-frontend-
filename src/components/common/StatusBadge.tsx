import { motion } from 'motion/react';
import { CheckCircle2, Circle, Clock, User, XCircle } from 'lucide-react';
import type { ReportStatus } from '../../types/campusfix';
import { EASE_OUT_EXPO } from '../motion/MotionPrimitives';

interface StatusBadgeProps {
  status: ReportStatus;
  className?: string;
}

function HalfCircleIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 1.75A6.25 6.25 0 0 0 8 14.25V1.75Z" fill="currentColor" />
    </svg>
  );
}

const STATUS_STYLE_MAP: Record<
  ReportStatus,
  { wrapper: string; renderIcon: () => React.ReactNode }
> = {
  Submitted: {
    wrapper: 'bg-[#eff6ff] border-[#bfdbfe] text-[#1d4ed8]',
    renderIcon: () => <Circle className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />,
  },
  'Under review': {
    wrapper: 'bg-[#eff6ff] border-[#bfdbfe] text-[#1d4ed8]',
    renderIcon: () => <Clock className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />,
  },
  Assigned: {
    wrapper: 'bg-[#eff6ff] border-[#bfdbfe] text-[#1d4ed8]',
    renderIcon: () => <User className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />,
  },
  'In progress': {
    wrapper: 'bg-[#f5f3ff] border-[#ddd6fe] text-[#6d28d9]',
    renderIcon: () => <HalfCircleIcon className="h-3.5 w-3.5" />,
  },
  Resolved: {
    wrapper: 'bg-[#ecfdf5] border-[#a7f3d0] text-[#047857]',
    renderIcon: () => <CheckCircle2 className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />,
  },
  Rejected: {
    wrapper: 'bg-[#fef2f2] border-[#fecaca] text-[#b91c1c]',
    renderIcon: () => <XCircle className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />,
  },
};

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const config = STATUS_STYLE_MAP[status];
  return (
    <motion.span
      key={status}
      initial={{ opacity: 0.7, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[13px] font-medium leading-none whitespace-nowrap transition-colors duration-200 ${config.wrapper} ${className}`}
    >
      {config.renderIcon()}
      <span>{status}</span>
    </motion.span>
  );
}
