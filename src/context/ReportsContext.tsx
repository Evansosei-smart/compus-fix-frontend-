import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  MaintenanceReport,
  PublicReportSummary,
  ReportDraft,
} from '../types/campusfix';
import { campusFixApi, isLiveApiConfigured } from '../services/api';
import {
  createReviewReport,
  deleteReviewReport,
  loadReviewReports,
  toggleReviewReportMeToo,
  updateReviewReport,
} from '../services/reviewStore';
import {
  REVIEW_KEYS,
  SYNC_EVENT_NAME,
  syncStudentReportCreated,
  syncStudentReportDeleted,
  syncStudentReportUpdated,
} from '../services/reviewSync';
import { toPublicReportSummary } from '../utils/campusfix';
import { useAuth } from './AuthContext';
import { useNotifications } from './NotificationsContext';

export const EMPTY_DRAFT: ReportDraft = {
  category: '',
  description: '',
  building: '',
  roomOrDetail: '',
  mapPin: null,
  photos: [],
};

interface StoredDraftPayload {
  draft: ReportDraft;
  step?: number;
  savedAt: string;
}

function hasMeaningfulDraft(draft: ReportDraft): boolean {
  return Boolean(
    draft.category ||
      draft.description.trim() ||
      draft.building ||
      draft.roomOrDetail.trim() ||
      draft.mapPin ||
      draft.photos.length > 0
  );
}

function readSavedDraft(): { draft: ReportDraft; step: number; hasDraft: boolean } {
  try {
    const raw = localStorage.getItem(REVIEW_KEYS.draft);
    if (!raw) return { draft: EMPTY_DRAFT, step: 1, hasDraft: false };
    const parsed = JSON.parse(raw) as StoredDraftPayload;
    if (!parsed?.draft || !hasMeaningfulDraft(parsed.draft)) {
      return { draft: EMPTY_DRAFT, step: 1, hasDraft: false };
    }
    return {
      draft: { ...EMPTY_DRAFT, ...parsed.draft },
      step: typeof parsed.step === 'number' && parsed.step >= 1 && parsed.step <= 5 ? parsed.step : 1,
      hasDraft: true,
    };
  } catch {
    return { draft: EMPTY_DRAFT, step: 1, hasDraft: false };
  }
}

function writeSavedDraft(draft: ReportDraft, step: number): void {
  if (!hasMeaningfulDraft(draft)) {
    try {
      localStorage.removeItem(REVIEW_KEYS.draft);
    } catch {
      // Ignore storage errors.
    }
    return;
  }
  const payload: StoredDraftPayload = {
    draft,
    step,
    savedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(REVIEW_KEYS.draft, JSON.stringify(payload));
  } catch {
    // Fallback without photo dataUrls if quota is exceeded.
    try {
      const lite: StoredDraftPayload = {
        ...payload,
        draft: {
          ...draft,
          photos: draft.photos.map(({ dataUrl: _dataUrl, ...rest }) => ({ ...rest, dataUrl: '' })),
        },
      };
      localStorage.setItem(REVIEW_KEYS.draft, JSON.stringify(lite));
    } catch {
      // Ignore quota issues gracefully.
    }
  }
}

interface ReportsContextValue {
  allReports: MaintenanceReport[];
  myReports: MaintenanceReport[];
  nearbyReports: PublicReportSummary[];
  nearbyUnavailable: boolean;
  loading: boolean;
  error: string | null;
  draft: ReportDraft;
  draftStep: number;
  hasSavedDraft: boolean;
  updateDraft: (patch: Partial<ReportDraft>) => void;
  setDraftStep: (step: number) => void;
  resetDraft: () => void;
  discardDraft: () => void;
  refreshReports: () => Promise<void>;
  submitReport: (draftToSubmit: ReportDraft) => Promise<MaintenanceReport>;
  updateReport: (
    reportId: string,
    patch: { description: string; building: string; roomOrDetail: string }
  ) => Promise<MaintenanceReport>;
  withdrawReport: (reportId: string) => Promise<void>;
  toggleMeToo: (
    reportId: string
  ) => Promise<{ ok: true; supported: boolean } | { ok: false; reason: 'auth_required' | 'own_report' | 'error' }>;
  getReportById: (id: string) => MaintenanceReport | undefined;
  getNearbyById: (id: string) => PublicReportSummary | undefined;
  signInPromptOpen: boolean;
  openSignInPrompt: (returnTo?: string) => void;
  closeSignInPrompt: () => void;
  signInPromptReturnTo: string;
}

const ReportsContext = createContext<ReportsContextValue | null>(null);

export function ReportsProvider({ children }: { children: ReactNode }) {
  const { user, isLiveBackend } = useAuth();
  const { pushNotification } = useNotifications();
  const [allReports, setAllReports] = useState<MaintenanceReport[]>([]);
  const [livePublicReports, setLivePublicReports] = useState<MaintenanceReport[]>([]);
  const [nearbyUnavailable, setNearbyUnavailable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const initialDraft = useMemo(() => readSavedDraft(), []);
  const [draft, setDraft] = useState<ReportDraft>(initialDraft.draft);
  const [draftStep, setDraftStepState] = useState<number>(initialDraft.step);
  const hasSavedDraft = useMemo(() => hasMeaningfulDraft(draft), [draft]);
  const draftRef = useRef<ReportDraft>(draft);
  const stepRef = useRef<number>(draftStep);
  useEffect(() => {
    draftRef.current = draft;
    stepRef.current = draftStep;
  }, [draft, draftStep]);
  const [signInPromptOpen, setSignInPromptOpen] = useState(false);
  const [signInPromptReturnTo, setSignInPromptReturnTo] = useState('/nearby');

  const refreshReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNearbyUnavailable(false);
    try {
      if (isLiveApiConfigured()) {
        // Attempt public Nearby feed separately since GET /api/reports/public is unconfirmed.
        const publicPromise = campusFixApi.unconfirmed
          .listPublicNearby()
          .then((list) => {
            setLivePublicReports(list);
            setNearbyUnavailable(false);
          })
          .catch(() => {
            setLivePublicReports([]);
            setNearbyUnavailable(true);
          });

        if (!user) {
          setAllReports([]);
          await publicPromise;
          setLoading(false);
          return;
        }
        const [liveList] = await Promise.all([
          campusFixApi.reports.list(),
          publicPromise,
        ]);
        setAllReports(liveList);
      } else {
        const stored = loadReviewReports();
        setAllReports(stored);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load reports.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void refreshReports();
  }, [refreshReports]);

  useEffect(() => {
    if (isLiveBackend) return;
    const handleSync = (event: Event) => {
      const custom = event as CustomEvent<{ source?: string }>;
      if (custom.detail?.source === 'reports') return;
      setAllReports(loadReviewReports());
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === REVIEW_KEYS.reports) {
        setAllReports(loadReviewReports());
      }
    };
    window.addEventListener(SYNC_EVENT_NAME, handleSync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(SYNC_EVENT_NAME, handleSync);
      window.removeEventListener('storage', handleStorage);
    };
  }, [isLiveBackend]);

  const myReports = useMemo(() => {
    if (!user) return [];
    if (isLiveBackend) {
      return allReports.filter((r) => !r.ownerId || r.ownerId === user.id);
    }
    return allReports.filter((r) => r.ownerId === user.id);
  }, [allReports, user, isLiveBackend]);

  const nearbySource = isLiveBackend ? livePublicReports : allReports;

  const nearbyReports = useMemo<PublicReportSummary[]>(() => {
    // Public nearby list shows reports strictly with privacy-safe summary fields.
    return nearbySource
      .filter((report) => {
        if (user && report.ownerId === user.id) {
          return false;
        }
        return true;
      })
      .map((report) => toPublicReportSummary(report, user?.id ?? null));
  }, [nearbySource, user]);

  const updateDraft = useCallback((patch: Partial<ReportDraft>) => {
    setDraft((prev) => {
      const next = { ...prev, ...patch };
      draftRef.current = next;
      writeSavedDraft(next, stepRef.current);
      return next;
    });
  }, []);

  const setDraftStep = useCallback((step: number) => {
    const clamped = Math.max(1, Math.min(5, step));
    stepRef.current = clamped;
    setDraftStepState(clamped);
    writeSavedDraft(draftRef.current, clamped);
  }, []);

  const clearSavedDraftStorage = useCallback(() => {
    try {
      localStorage.removeItem(REVIEW_KEYS.draft);
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const resetDraft = useCallback(() => {
    draftRef.current = EMPTY_DRAFT;
    stepRef.current = 1;
    setDraft(EMPTY_DRAFT);
    setDraftStepState(1);
    clearSavedDraftStorage();
  }, [clearSavedDraftStorage]);

  const discardDraft = useCallback(() => {
    resetDraft();
  }, [resetDraft]);

  const submitReport = useCallback(
    async (draftToSubmit: ReportDraft): Promise<MaintenanceReport> => {
      if (!user) {
        throw new Error('You must be signed in to submit a report.');
      }
      if (isLiveBackend) {
        const created = await campusFixApi.reports.create(draftToSubmit);
        setAllReports((prev) => [created, ...prev]);
        resetDraft();
        pushNotification({
          audience: 'admin',
          title: `New report: ${created.reference}`,
          message: `${created.title} at ${created.building}, ${created.roomOrDetail}.`,
          linkTo: '/admin/reports',
        });
        return created;
      }
      // Small realistic feedback delay for submitting button state (C5b).
      await new Promise((resolve) => setTimeout(resolve, 450));
      const created = createReviewReport(draftToSubmit, user);
      setAllReports((prev) => [created, ...prev]);
      resetDraft();
      syncStudentReportCreated(created);
      pushNotification({
        audience: 'student',
        userId: user.id,
        title: `Report ${created.reference} submitted`,
        message: `We received your ${created.category.toLowerCase()} report for ${created.building}.`,
        linkTo: `/reports/${encodeURIComponent(created.id)}`,
      });
      pushNotification({
        audience: 'admin',
        title: `New report: ${created.reference}`,
        message: `${created.title} at ${created.building}, ${created.roomOrDetail}.`,
        linkTo: '/admin/reports',
      });
      return created;
    },
    [user, isLiveBackend, pushNotification, resetDraft]
  );

  const updateReport = useCallback(
    async (
      reportId: string,
      patch: { description: string; building: string; roomOrDetail: string }
    ): Promise<MaintenanceReport> => {
      if (!user) {
        throw new Error('You must be signed in to edit a report.');
      }
      if (isLiveBackend) {
        const updated = await campusFixApi.reports.update(reportId, patch);
        setAllReports((prev) => prev.map((item) => (item.id === reportId ? updated : item)));
        return updated;
      }
      const updated = updateReviewReport(reportId, user.id, patch);
      setAllReports((prev) => prev.map((item) => (item.id === reportId ? updated : item)));
      syncStudentReportUpdated(updated);
      return updated;
    },
    [user, isLiveBackend]
  );

  const withdrawReport = useCallback(
    async (reportId: string): Promise<void> => {
      if (!user) {
        throw new Error('You must be signed in to withdraw a report.');
      }
      if (isLiveBackend) {
        await campusFixApi.reports.remove(reportId);
        setAllReports((prev) => prev.filter((item) => item.id !== reportId));
        return;
      }
      const target = allReports.find((item) => item.id === reportId);
      deleteReviewReport(reportId, user.id);
      setAllReports((prev) => prev.filter((item) => item.id !== reportId));
      if (target) {
        syncStudentReportDeleted(target.reference);
      }
    },
    [user, isLiveBackend, allReports]
  );

  const toggleMeToo = useCallback(
    async (reportId: string) => {
      if (!user) {
        return { ok: false as const, reason: 'auth_required' as const };
      }
      if (isLiveBackend) {
        try {
          const res = await campusFixApi.unconfirmed.toggleMeToo(reportId);
          setAllReports((prev) =>
            prev.map((item) =>
              item.id === reportId
                ? {
                    ...item,
                    meTooCount: res.meTooCount,
                    supportedByUserIds: res.supported
                      ? Array.from(new Set([...item.supportedByUserIds, user.id]))
                      : item.supportedByUserIds.filter((id) => id !== user.id),
                  }
                : item
            )
          );
          return { ok: true as const, supported: res.supported };
        } catch {
          return { ok: false as const, reason: 'error' as const };
        }
      }

      const result = toggleReviewReportMeToo(reportId, user.id);
      if (!result.ok) {
        if (result.reason === 'own_report') {
          return { ok: false as const, reason: 'own_report' as const };
        }
        if (result.reason === 'auth_required') {
          return { ok: false as const, reason: 'auth_required' as const };
        }
        return { ok: false as const, reason: 'error' as const };
      }
      setAllReports((prev) =>
        prev.map((item) => (item.id === reportId ? result.report : item))
      );
      return { ok: true as const, supported: result.supported };
    },
    [user, isLiveBackend]
  );

  const getReportById = useCallback(
    (id: string) =>
      myReports.find((r) => r.id === id || r.reference.toLowerCase() === id.toLowerCase()),
    [myReports]
  );

  const getNearbyById = useCallback(
    (id: string): PublicReportSummary | undefined => {
      const found = nearbySource.find(
        (r) => r.id === id || r.reference.toLowerCase() === id.toLowerCase()
      );
      if (!found) return undefined;
      return toPublicReportSummary(found, user?.id ?? null);
    },
    [nearbySource, user]
  );

  const openSignInPrompt = useCallback((returnTo = '/nearby') => {
    setSignInPromptReturnTo(returnTo);
    setSignInPromptOpen(true);
  }, []);

  const closeSignInPrompt = useCallback(() => {
    setSignInPromptOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      allReports,
      myReports,
      nearbyReports,
      nearbyUnavailable,
      loading,
      error,
      draft,
      draftStep,
      hasSavedDraft,
      updateDraft,
      setDraftStep,
      resetDraft,
      discardDraft,
      refreshReports,
      submitReport,
      updateReport,
      withdrawReport,
      toggleMeToo,
      getReportById,
      getNearbyById,
      signInPromptOpen,
      openSignInPrompt,
      closeSignInPrompt,
      signInPromptReturnTo,
    }),
    [
      allReports,
      myReports,
      nearbyReports,
      nearbyUnavailable,
      loading,
      error,
      draft,
      draftStep,
      hasSavedDraft,
      updateDraft,
      setDraftStep,
      resetDraft,
      discardDraft,
      refreshReports,
      submitReport,
      updateReport,
      withdrawReport,
      toggleMeToo,
      getReportById,
      getNearbyById,
      signInPromptOpen,
      openSignInPrompt,
      closeSignInPrompt,
      signInPromptReturnTo,
    ]
  );

  return <ReportsContext.Provider value={value}>{children}</ReportsContext.Provider>;
}

export function useReports(): ReportsContextValue {
  const ctx = useContext(ReportsContext);
  if (!ctx) {
    throw new Error('useReports must be used inside ReportsProvider');
  }
  return ctx;
}
