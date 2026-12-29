import { Download, Share, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export function PWAInstallButton({ className = '' }: { className?: string }) {
  const { canPromptInstall, isInstalled, isIOS, installApp } = usePWAInstall();
  const [showInstructions, setShowInstructions] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (canPromptInstall) {
      await installApp();
      return;
    }
    setShowInstructions(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-[13px] font-medium text-slate-800 transition-colors hover:bg-slate-50 ${className}`}
      >
        <Download className="h-4 w-4 text-[#1d5cf6]" aria-hidden="true" />
        <span>Install CampusFix app</span>
      </button>

      {showInstructions && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install CampusFix on your device"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 print:hidden"
          onClick={() => setShowInstructions(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[400px] rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-[17px] font-bold text-slate-900">Install CampusFix</h2>
              <button
                type="button"
                onClick={() => setShowInstructions(false)}
                aria-label="Close install instructions"
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {isIOS ? (
              <p className="mt-3 text-[14px] leading-relaxed text-slate-600">
                In Safari, tap the{' '}
                <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                  <Share className="h-3.5 w-3.5" aria-hidden="true" />
                  Share
                </span>{' '}
                button and choose <span className="font-semibold text-slate-900">Add to Home Screen</span>{' '}
                to use CampusFix like an app.
              </p>
            ) : (
              <p className="mt-3 text-[14px] leading-relaxed text-slate-600">
                Open your browser menu and select{' '}
                <span className="font-semibold text-slate-900">Install app</span> or{' '}
                <span className="font-semibold text-slate-900">Add to Home screen</span> to pin
                CampusFix for quick access.
              </p>
            )}
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowInstructions(false)}
                className="h-9 rounded-lg bg-[#1d5cf6] px-4 text-[13px] font-medium text-white hover:bg-[#1749cc]"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
