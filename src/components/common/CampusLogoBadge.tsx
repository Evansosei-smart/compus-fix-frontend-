export function CampusLogoBadge({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#113569] text-white">
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
          <path
            d="M12 2.75C8.55 2.75 5.75 5.5 5.75 8.9c0 4.34 5.02 9.95 5.95 10.95.16.17.44.17.6 0 .93-1 5.95-6.61 5.95-10.95 0-3.4-2.8-6.15-6.25-6.15Z"
            fill="currentColor"
          />
          <path
            d="m9.4 9.2 1.8 1.8 3.4-3.4"
            stroke="#113569"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="text-[19px] font-bold tracking-[-0.02em] text-[#113569]">
        CampusFix
      </span>
    </span>
  );
}
