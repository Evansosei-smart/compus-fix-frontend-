export const authInputClass = (hasError: boolean, withTrailingIcon = false): string =>
  `h-11 w-full rounded-lg border text-[14px] text-slate-900 placeholder:text-slate-400 transition-[border-color,box-shadow,background-color] duration-150 focus:outline-none focus:ring-2 ${
    withTrailingIcon ? 'pl-3.5 pr-10' : 'px-3.5'
  } ${
    hasError
      ? 'border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-200'
      : 'border-slate-300 bg-white hover:border-slate-400 focus:border-[#1d5cf6] focus:ring-blue-100'
  }`;

export const AUTH_PRIMARY_BUTTON_CLASS =
  'flex h-12 w-full items-center justify-center rounded-lg bg-[#1d5cf6] px-4 text-[15px] font-medium text-white shadow-[0_4px_12px_-6px_rgba(29,92,246,0.5)] transition-all duration-150 hover:bg-[#1749cc] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d5cf6] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100';

export const AUTH_SECONDARY_BUTTON_CLASS =
  'flex h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-5 text-[14px] font-medium text-slate-800 transition-all duration-150 hover:bg-slate-50 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d5cf6]';

export const AUTH_ERROR_ALERT_CLASS =
  'mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-[13px] leading-snug text-red-800';

export const AUTH_SUCCESS_ALERT_CLASS =
  'mt-5 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-[13px] leading-snug text-emerald-800';

export const AUTH_ROLE_BADGE_CLASS =
  'inline-flex items-center rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#113569]';
