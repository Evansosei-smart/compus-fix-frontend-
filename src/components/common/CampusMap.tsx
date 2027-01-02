import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import type { PublicReportSummary, ReportStatus } from '../../types/campusfix';

interface BuildingZone {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  pinX: number;
  pinY: number;
}

const BUILDING_ZONES: BuildingZone[] = [
  { name: 'Building A', x: 34, y: 42, w: 122, h: 66, pinX: 95, pinY: 75 },
  { name: 'Building B', x: 186, y: 34, w: 122, h: 66, pinX: 247, pinY: 67 },
  { name: 'Library', x: 342, y: 46, w: 126, h: 86, pinX: 405, pinY: 89 },
  { name: 'Main Walkway', x: 120, y: 158, w: 260, h: 28, pinX: 250, pinY: 172 },
  { name: 'Building C', x: 40, y: 222, w: 128, h: 72, pinX: 104, pinY: 258 },
  { name: 'Hall A', x: 204, y: 224, w: 118, h: 76, pinX: 263, pinY: 262 },
  { name: 'Student Centre', x: 350, y: 214, w: 118, h: 82, pinX: 409, pinY: 255 },
];

const STATUS_PIN_COLOR: Record<ReportStatus, string> = {
  Submitted: '#2563eb',
  'Under review': '#3b82f6',
  Assigned: '#1d4ed8',
  'In progress': '#6d28d9',
  Resolved: '#047857',
  Rejected: '#b91c1c',
};

interface CampusMapProps {
  reports?: PublicReportSummary[];
  mode?: 'reports' | 'picker';
  selectedBuilding?: string;
  onSelectBuilding?: (building: string) => void;
  activeBuildingFilter?: string | null;
  onBuildingFilterToggle?: (building: string) => void;
  buildings?: string[];
}

export function CampusMap({
  reports = [],
  mode = 'reports',
  selectedBuilding = '',
  onSelectBuilding,
  activeBuildingFilter = null,
  onBuildingFilterToggle,
  buildings = [],
}: CampusMapProps) {
  const navigate = useNavigate();
  const [activeId, setActiveId] = useState<string | null>(null);

  const isPicker = mode === 'picker';

  const customBuildings = useMemo(() => {
    const known = new Set(BUILDING_ZONES.map((z) => z.name.toLowerCase()));
    return buildings.filter((b) => !known.has(b.toLowerCase()));
  }, [buildings]);

  const pinnedReports = useMemo(() => {
    if (isPicker) return [];
    const zoneOffsets = new Map<string, number>();
    return reports.map((report) => {
      const zone =
        BUILDING_ZONES.find((z) => z.name.toLowerCase() === report.building.toLowerCase()) ??
        BUILDING_ZONES[3];
      const count = zoneOffsets.get(zone.name) ?? 0;
      zoneOffsets.set(zone.name, count + 1);
      const offsetX = count === 0 ? 0 : (count % 2 === 1 ? 18 : -18) * Math.ceil(count / 2);
      const offsetY = count === 0 ? 0 : count % 2 === 1 ? -10 : 10;
      return {
        report,
        cx: Math.max(24, Math.min(476, zone.pinX + offsetX)),
        cy: Math.max(24, Math.min(316, zone.pinY + offsetY)),
      };
    });
  }, [isPicker, reports]);

  const activePin = useMemo(
    () => pinnedReports.find((p) => p.report.id === activeId) ?? null,
    [activeId, pinnedReports]
  );

  const selectedZone = useMemo(() => {
    if (!isPicker || !selectedBuilding) return null;
    return (
      BUILDING_ZONES.find((z) => z.name.toLowerCase() === selectedBuilding.toLowerCase()) ?? null
    );
  }, [isPicker, selectedBuilding]);

  const handleZoneClick = (zoneName: string) => {
    if (isPicker) {
      onSelectBuilding?.(zoneName);
    } else if (onBuildingFilterToggle) {
      onBuildingFilterToggle(zoneName);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-900">
          <MapPin className="h-4 w-4 text-[#1d5cf6]" aria-hidden="true" />
          <span>{isPicker ? 'Tap a building on the map' : 'Campus map (schematic)'}</span>
        </div>
        {isPicker ? (
          <span className="text-[11px] font-medium text-slate-500">
            {selectedBuilding ? selectedBuilding : 'No building selected'}
          </span>
        ) : (
          <span className="text-[11px] font-medium text-slate-500">
            {reports.length} {reports.length === 1 ? 'pin' : 'pins'}
          </span>
        )}
      </div>

      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-[#f4f7f4]">
        <svg
          viewBox="0 0 500 340"
          role="img"
          aria-label={
            isPicker
              ? 'Interactive schematic campus map for selecting a building'
              : 'Schematic campus map with clickable buildings and report pins'
          }
          className="h-auto w-full select-none"
        >
          {/* Green campus lawns */}
          <rect x="0" y="0" width="500" height="340" fill="#eef3ec" />
          <rect x="20" y="128" width="460" height="80" rx="14" fill="#e1ecdc" />

          {/* Main roads and walkways */}
          <path
            d="M0 172 H500 M170 0 V340 M330 0 V340"
            stroke="#ffffff"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M0 172 H500 M170 0 V340 M330 0 V340"
            stroke="#cbd5e1"
            strokeWidth="1.2"
            strokeDasharray="6 6"
          />

          {/* Labeled campus buildings */}
          {BUILDING_ZONES.map((zone) => {
            const isWalkway = zone.name === 'Main Walkway';
            const isSelected = isPicker
              ? selectedBuilding.toLowerCase() === zone.name.toLowerCase()
              : activeBuildingFilter?.toLowerCase() === zone.name.toLowerCase();
            const isInteractive = isPicker || Boolean(onBuildingFilterToggle);
            return (
              <g
                key={zone.name}
                role={isInteractive ? 'button' : undefined}
                tabIndex={isInteractive ? 0 : undefined}
                aria-pressed={isInteractive ? isSelected : undefined}
                aria-label={
                  isPicker
                    ? `Select ${zone.name}`
                    : onBuildingFilterToggle
                      ? `Filter reports by ${zone.name}`
                      : zone.name
                }
                onClick={isInteractive ? () => handleZoneClick(zone.name) : undefined}
                onKeyDown={
                  isInteractive
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleZoneClick(zone.name);
                        }
                      }
                    : undefined
                }
                className={isInteractive ? 'cursor-pointer focus:outline-none' : undefined}
              >
                <rect
                  x={zone.x}
                  y={zone.y}
                  width={zone.w}
                  height={zone.h}
                  rx={isWalkway ? 14 : 10}
                  fill={isSelected ? '#eff6ff' : '#ffffff'}
                  stroke={isSelected ? '#1d5cf6' : isWalkway ? '#94a3b8' : '#cbd5e1'}
                  strokeWidth={isSelected ? 2.5 : isWalkway ? 1 : 1.5}
                />
                {!isWalkway && (
                  <rect
                    x={zone.x}
                    y={zone.y}
                    width={zone.w}
                    height={10}
                    rx={4}
                    fill={isSelected ? '#1d5cf6' : '#dbeafe'}
                  />
                )}
                <text
                  x={zone.x + zone.w / 2}
                  y={isWalkway ? zone.y + 18 : zone.y + zone.h - 12}
                  textAnchor="middle"
                  className={
                    isSelected
                      ? 'fill-[#1d4ed8] text-[10px] font-bold'
                      : 'fill-slate-600 text-[10px] font-semibold'
                  }
                >
                  {zone.name}
                </text>
              </g>
            );
          })}

          {/* Selected building marker in picker mode */}
          {isPicker && selectedZone && (
            <g className="pointer-events-none">
              <circle cx={selectedZone.pinX} cy={selectedZone.pinY - 4} r={16} fill="#1d5cf6" opacity={0.18} />
              <circle
                cx={selectedZone.pinX}
                cy={selectedZone.pinY - 4}
                r={9.5}
                fill="#1d5cf6"
                stroke="#ffffff"
                strokeWidth="2.5"
              />
              <circle cx={selectedZone.pinX} cy={selectedZone.pinY - 4} r={3} fill="#ffffff" />
            </g>
          )}

          {/* Interactive report pins */}
          {!isPicker &&
            pinnedReports.map(({ report, cx, cy }) => {
              const color = STATUS_PIN_COLOR[report.status];
              const isSelected = activeId === report.id;
              return (
                <g
                  key={report.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`${report.reference}: ${report.title} at ${report.building} (${report.status})`}
                  onMouseEnter={() => setActiveId(report.id)}
                  onMouseLeave={() => setActiveId(null)}
                  onFocus={() => setActiveId(report.id)}
                  onBlur={() => setActiveId(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/nearby/${encodeURIComponent(report.id)}`);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      e.stopPropagation();
                      navigate(`/nearby/${encodeURIComponent(report.id)}`);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  {isSelected && (
                    <circle cx={cx} cy={cy} r={16} fill={color} opacity={0.22} />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 10.5 : 8.5}
                    fill={color}
                    stroke="#ffffff"
                    strokeWidth="2.5"
                  />
                  <circle cx={cx} cy={cy} r={2.8} fill="#ffffff" />
                </g>
              );
            })}
        </svg>

        {!isPicker && activePin && (
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 rounded-lg border border-slate-200 bg-white/95 p-2.5 shadow-md backdrop-blur-xs">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-[12px] font-bold text-slate-900">
                {activePin.report.title}
              </p>
              <span
                className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold text-white"
                style={{ backgroundColor: STATUS_PIN_COLOR[activePin.report.status] }}
              >
                {activePin.report.status}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-600">
              {activePin.report.reference} · {activePin.report.building},{' '}
              {activePin.report.roomOrDetail} · Click pin to open
            </p>
          </div>
        )}
      </div>

      {/* Extra buildings added via Admin Settings */}
      {customBuildings.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-500">Additional areas:</span>
          {customBuildings.map((name) => {
            const isSelected = isPicker
              ? selectedBuilding.toLowerCase() === name.toLowerCase()
              : activeBuildingFilter?.toLowerCase() === name.toLowerCase();
            return (
              <button
                key={name}
                type="button"
                onClick={() => handleZoneClick(name)}
                className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                  isSelected
                    ? 'border-[#1d5cf6] bg-[#eff6ff] text-[#1d4ed8]'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {name}
              </button>
            );
          })}
        </div>
      )}

      {isPicker ? (
        <p className="text-[11px] leading-relaxed text-slate-500">
          Click any labeled building above to set the report location. You can fine-tune the room or
          floor above.
        </p>
      ) : (
        <>
          <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-[11px] text-slate-600">
            {(Object.entries(STATUS_PIN_COLOR) as Array<[ReportStatus, string]>).map(
              ([status, color]) => (
                <span key={status} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: color }}
                    aria-hidden="true"
                  />
                  <span>{status}</span>
                </span>
              )
            )}
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500">
            Click a building to filter nearby reports, or click a colored pin to open its details.
          </p>
        </>
      )}
    </div>
  );
}
