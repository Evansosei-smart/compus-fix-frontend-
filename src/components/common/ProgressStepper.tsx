import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import {
  CORE_STATUSES,
  type ReportStatus,
  type StatusUpdateEntry,
} from '../../types/campusfix';
import { getStatusStepIndex, getStatusStepNumber } from '../../utils/campusfix';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../motion/MotionPrimitives';

interface ProgressStepperProps {
  status: ReportStatus;
  compact?: boolean;
}

/**
 * Five-step horizontal stepper matching the Figma card design (Pages 5, 7, 9).
 */
export function ProgressStepper({ status, compact = false }: ProgressStepperProps) {
  const isRejected = status === 'Rejected';
  const currentIndex = isRejected ? -1 : getStatusStepIndex(status);
  const stepNumber = isRejected ? 0 : getStatusStepNumber(status);
  const isAllDone = status === 'Resolved';

  return (
    <div aria-label={isRejected ? 'Progress: Rejected' : `Progress: ${status}, Step ${stepNumber} of 5`}>
      <div className="flex items-center">
        {CORE_STATUSES.map((step, index) => {
          const isCompleted = isAllDone ? true : index < currentIndex;
          const isCurrent = !isAllDone && index === currentIndex;
          const lineCompleted = isAllDone ? true : index < currentIndex;

          return (
            <div
              key={step}
              className={`flex items-center ${index < CORE_STATUSES.length - 1 ? 'flex-1' : ''}`}
            >
              <motion.span
                initial={false}
                animate={{ scale: isCurrent ? 1.05 : 1 }}
                transition={SPRING_SNAPPY}
                className={`relative flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors duration-200 ${
                  isCompleted
                    ? 'bg-[#1d5cf6] text-white'
                    : isCurrent
                      ? 'border-2 border-[#1d5cf6] bg-white'
                      : 'border-[1.75px] border-slate-400 bg-white'
                }`}
                title={step}
              >
                {isCompleted && <Check className="h-3 w-3 stroke-[2.75]" aria-hidden="true" />}
                {isCurrent && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={SPRING_SNAPPY}
                    className="h-2 w-2 rounded-full bg-[#1d5cf6]"
                    aria-hidden="true"
                  />
                )}
              </motion.span>

              {index < CORE_STATUSES.length - 1 && (
                <span
                  className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-slate-300/80"
                  aria-hidden="true"
                >
                  <motion.span
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: lineCompleted ? 1 : 0 }}
                    transition={{
                      duration: 0.4,
                      delay: index * 0.05,
                      ease: EASE_OUT_EXPO,
                    }}
                    style={{ transformOrigin: '0% 50%' }}
                    className="block h-full w-full bg-[#1d5cf6]"
                  />
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div
        className={`flex items-center justify-between text-[13px] leading-tight ${
          compact ? 'mt-2' : 'mt-2.5'
        }`}
      >
        <span className="font-semibold text-slate-900">{status}</span>
        <span className="text-slate-500">
          {isRejected ? 'Closed' : `Step ${stepNumber} of 5`}
        </span>
      </div>
    </div>
  );
}

interface VerticalTimelineProps {
  currentStatus: ReportStatus;
  timeline: StatusUpdateEntry[];
}

/**
 * Vertical five-step status timeline used on Report Details (E2/E3/T5/D6)
 * and Confirmation (D1/T4/D5).
 */
export function VerticalTimeline({ currentStatus, timeline }: VerticalTimelineProps) {
  const currentIndex = currentStatus === 'Rejected' ? -1 : getStatusStepIndex(currentStatus);
  const isAllDone = currentStatus === 'Resolved';

  return (
    <ol className="space-y-0" aria-label="Report status timeline">
      {CORE_STATUSES.map((step, index) => {
        const entry = timeline.find((item) => item.status === step);
        const isCompleted = isAllDone ? index <= currentIndex : index < currentIndex;
        const isCurrent = !isAllDone && index === currentIndex;
        const isLast = index === CORE_STATUSES.length - 1;
        const lineCompleted = isAllDone ? index < currentIndex : index < currentIndex;

        return (
          <li key={step} className="relative flex gap-3.5 pb-5 last:pb-0">
            {!isLast && (
              <span
                className="absolute bottom-0 left-[9px] top-5 w-[2px] overflow-hidden rounded-full bg-slate-200"
                aria-hidden="true"
              >
                <motion.span
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: lineCompleted ? 1 : 0 }}
                  transition={{ duration: 0.4, delay: index * 0.06, ease: EASE_OUT_EXPO }}
                  style={{ transformOrigin: '50% 0%' }}
                  className="block h-full w-full bg-[#1d5cf6]"
                />
              </span>
            )}

            <span
              className={`relative z-10 mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                isCompleted
                  ? 'bg-[#1d5cf6] text-white'
                  : isCurrent
                    ? 'border-2 border-[#1d5cf6] bg-white'
                    : 'border-[1.75px] border-slate-300 bg-white'
              }`}
              aria-hidden="true"
            >
              {isCompleted && <Check className="h-3 w-3 stroke-[2.75]" />}
              {isCurrent && <span className="h-2 w-2 rounded-full bg-[#1d5cf6]" />}
            </span>

            <div className="min-w-0 flex-1">
              <p
                className={`text-[14px] leading-snug ${
                  isCurrent || isCompleted ? 'font-semibold text-slate-900' : 'font-medium text-slate-500'
                }`}
              >
                {step}
              </p>
              <p className="mt-0.5 text-[12px] text-slate-500">
                {entry?.timestamp
                  ? entry.timestamp
                  : isCurrent
                    ? 'Current · Date and time'
                    : 'Pending'}
              </p>

              {entry?.publicNote && (
                <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                  <span className="inline-block rounded bg-[#eff6ff] px-1.5 py-0.5 text-[11px] font-medium text-[#1d4ed8]">
                    Public update
                  </span>
                  <p className="mt-1 text-[13px] leading-relaxed text-slate-700">
                    {entry.publicNote}
                  </p>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
