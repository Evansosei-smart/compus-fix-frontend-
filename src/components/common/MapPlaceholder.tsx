import { MapPin } from 'lucide-react';
import { useRef, type MouseEvent } from 'react';

interface MapPlaceholderProps {
  pin?: { x: number; y: number } | null;
  onPinChange?: (pin: { x: number; y: number }) => void;
  interactive?: boolean;
  caption?: string;
}

/**
 * Clearly labeled prototype campus map placeholder matching the Figma design
 * (C3, T3, D3, D7). Real map integration is not connected yet.
 */
export function MapPlaceholder({
  pin = null,
  onPinChange,
  interactive = true,
  caption = 'Placeholder only. Real map integration is not connected yet.',
}: MapPlaceholderProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const handlePlacePin = (event: MouseEvent<HTMLDivElement>) => {
    if (!interactive || !onPinChange || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.min(92, Math.max(8, Math.round(((event.clientX - rect.left) / rect.width) * 100)));
    const y = Math.min(88, Math.max(12, Math.round(((event.clientY - rect.top) / rect.height) * 100)));
    onPinChange({ x, y });
  };

  const handleCenterPin = () => {
    if (!interactive || !onPinChange) return;
    onPinChange({ x: 50, y: 50 });
  };

  return (
    <div className="space-y-2">
      <div
        ref={containerRef}
        onClick={handlePlacePin}
        role={interactive ? 'application' : undefined}
        aria-label="Prototype campus map placeholder"
        className={`relative h-[220px] w-full overflow-hidden rounded-xl border border-slate-200 bg-[#f8fafc] ${
          interactive ? 'cursor-crosshair' : ''
        }`}
      >
        {/* Stylized campus block placeholders matching Figma C3 / T3 / D3 / D7 */}
        <div className="pointer-events-none absolute inset-0 grid grid-cols-12 grid-rows-6 gap-2.5 p-3">
          <div className="col-span-4 row-span-2 rounded-md bg-slate-200/70" />
          <div className="col-span-3 row-span-2 rounded-md bg-slate-200/55" />
          <div className="col-span-5 row-span-2 rounded-md bg-slate-200/65" />
          <div className="col-span-3 row-span-2 rounded-md bg-slate-200/55" />
          <div className="col-span-4 row-span-2 rounded-md bg-[#e2e8f0]/80" />
          <div className="col-span-5 row-span-2 rounded-md bg-slate-200/65" />
          <div className="col-span-5 row-span-2 rounded-md bg-slate-200/70" />
          <div className="col-span-3 row-span-2 rounded-md bg-slate-200/55" />
          <div className="col-span-4 row-span-2 rounded-md bg-slate-200/65" />
        </div>

        {/* Prototype label badge (required by Figma Rule 06) */}
        <div className="pointer-events-none absolute left-3 top-3 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
          Prototype · map placeholder
        </div>

        {/* Placed pin marker */}
        {pin && (
          <div
            style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-full"
            aria-label={`Pinned position ${pin.x}%, ${pin.y}%`}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1d5cf6] text-white shadow-md">
              <MapPin className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
        )}

        {/* Action pill: centered initially, docked bottom-right once pin is placed so pin is never covered */}
        {interactive && (
          <div
            className={`pointer-events-none absolute ${
              pin ? 'bottom-3 right-3' : 'inset-0 flex items-center justify-center'
            }`}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleCenterPin();
              }}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[12px] font-medium text-slate-700 shadow-sm transition-colors hover:border-[#bfdbfe] hover:text-[#1d4ed8] sm:px-4 sm:py-2 sm:text-[13px]"
            >
              <MapPin className="h-3.5 w-3.5 text-slate-500 sm:h-4 sm:w-4" aria-hidden="true" />
              <span>{pin ? 'Pin placed · tap map to move' : 'Tap to place a pin'}</span>
            </button>
          </div>
        )}
      </div>

      <p className="text-[12px] text-slate-500">{caption}</p>
    </div>
  );
}
