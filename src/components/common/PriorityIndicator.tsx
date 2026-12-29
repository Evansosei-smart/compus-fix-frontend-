import type { WorkOrderPriority } from '../../types/staff';

interface PriorityIndicatorProps {
  priority: WorkOrderPriority;
}

/**
 * Exact 3-bar priority signal indicator from Maintenance Staff Figma PDF
 * (High: amber/orange 3 bars, Medium: blue 2 bars, Low: gray 1 bar).
 */
export function PriorityIndicator({ priority }: PriorityIndicatorProps) {
  const styles: Record<WorkOrderPriority, { text: string; bar1: string; bar2: string; bar3: string }> = {
    High: {
      text: 'text-[#b45309]',
      bar1: 'bg-[#ea580c]',
      bar2: 'bg-[#ea580c]',
      bar3: 'bg-[#f59e0b]',
    },
    Medium: {
      text: 'text-[#1d4ed8]',
      bar1: 'bg-[#2563eb]',
      bar2: 'bg-[#2563eb]',
      bar3: 'bg-slate-200',
    },
    Low: {
      text: 'text-slate-600',
      bar1: 'bg-slate-500',
      bar2: 'bg-slate-200',
      bar3: 'bg-slate-200',
    },
  };

  const config = styles[priority];

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[12px] font-semibold whitespace-nowrap ${config.text}`}
      aria-label={`Priority: ${priority}`}
    >
      <span className="inline-flex items-end gap-[2px]" aria-hidden="true">
        <span className={`h-1.5 w-[3px] rounded-[1px] ${config.bar1}`} />
        <span className={`h-2.5 w-[3px] rounded-[1px] ${config.bar2}`} />
        <span className={`h-3.5 w-[3px] rounded-[1px] ${config.bar3}`} />
      </span>
      <span>{priority}</span>
    </span>
  );
}
