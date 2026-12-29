import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Armchair,
  ArrowLeft,
  Captions,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  Droplets,
  Eye,
  ImagePlus,
  Lightbulb,
  MapPin,
  MoreHorizontal,
  MousePointer2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Thermometer,
  ThumbsUp,
  User,
  Volume2,
  VolumeX,
  Wifi,
  Zap,
} from 'lucide-react';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../motion/MotionPrimitives';

export interface WalkthroughChapter {
  id: string;
  step: number;
  title: string;
  caption: string;
  durationSec: number;
}

export const WALKTHROUGH_CHAPTERS: WalkthroughChapter[] = [
  {
    id: 'register',
    step: 1,
    title: 'Create your account',
    caption: 'Sign up as a student in under a minute with your name, email and password.',
    durationSec: 6,
  },
  {
    id: 'category',
    step: 2,
    title: 'Choose a category',
    caption: 'Pick the issue type so CampusFix routes it to the right team.',
    durationSec: 6,
  },
  {
    id: 'details',
    step: 3,
    title: 'Describe the problem',
    caption: 'Explain what is wrong in a sentence or two to help staff prepare.',
    durationSec: 6,
  },
  {
    id: 'location',
    step: 4,
    title: 'Pinpoint the location',
    caption: 'Pick a building, add a room detail, or tap Me too on a nearby match.',
    durationSec: 6,
  },
  {
    id: 'photos',
    step: 5,
    title: 'Add optional photos',
    caption: 'Attach up to five photos (JPEG, PNG or WebP) as clear visual evidence.',
    durationSec: 6,
  },
  {
    id: 'submit',
    step: 6,
    title: 'Review and submit',
    caption: 'Check every answer before submitting to get your tracking reference.',
    durationSec: 6,
  },
  {
    id: 'track',
    step: 7,
    title: 'Follow every update',
    caption: 'Track status changes in My reports from Submitted all the way to Resolved.',
    durationSec: 6,
  },
];

const TOTAL_SECONDS = WALKTHROUGH_CHAPTERS.reduce((sum, c) => sum + c.durationSec, 0);
const SAMPLE_NAME = 'Ama Mensah';
const SAMPLE_EMAIL = 'ama.mensah@st.ug.edu.gh';
const SAMPLE_PASSWORD = '••••••••••';
const SAMPLE_DESCRIPTION =
  'The tap in the restroom keeps dripping and water is pooling on the floor.';
const TRACK_STATUSES = ['Submitted', 'Under review', 'Assigned', 'In progress', 'Resolved'];

function formatSeconds(sec: number): string {
  const clamped = Math.max(0, Math.floor(sec));
  const mins = Math.floor(clamped / 60);
  const rem = clamped % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

/**
 * Interactive video-style student walkthrough displayed inside a realistic
 * dark titanium smartphone matching the hero flagship device.
 * Users can press Play to watch all seven mobile screens auto-advance,
 * or click any chapter / timeline segment to jump directly to that step.
 */
export function StudentWalkthroughPlayer() {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userPausedRef = useRef(false);
  const [isInView, setIsInView] = useState(false);
  const [chapterIndex, setChapterIndex] = useState(0);
  const [elapsedInChapter, setElapsedInChapter] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [audioStatus, setAudioStatus] = useState<'idle' | 'ready' | 'missing'>('idle');

  const chapter = WALKTHROUGH_CHAPTERS[chapterIndex];
  const progress = Math.min(1, elapsedInChapter / chapter.durationSec);
  const totalElapsed =
    WALKTHROUGH_CHAPTERS.slice(0, chapterIndex).reduce((sum, c) => sum + c.durationSec, 0) +
    Math.min(elapsedInChapter, chapter.durationSec);

  // Sync the mixed human voiceover + background music (/public/audio/walkthrough.mp3) with playback
  const syncAudioTime = (targetSec: number) => {
    const audio = audioRef.current;
    if (!audio || audio.readyState < 1) return;
    if (Math.abs(audio.currentTime - targetSec) > 0.45) {
      audio.currentTime = Math.min(targetSec, Math.max(0, (audio.duration || TOTAL_SECONDS) - 0.1));
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !soundOn || audioStatus !== 'ready') {
      if (audioStatus === 'ready') {
        audio?.pause();
      }
      return;
    }
    syncAudioTime(totalElapsed);
    if (isPlaying) {
      void audio.play().catch(() => {
        setSoundOn(false);
      });
    } else {
      audio.pause();
    }
  }, [soundOn, audioStatus, isPlaying, chapterIndex]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleToggleSound = () => {
    if (soundOn) {
      setSoundOn(false);
      audioRef.current?.pause();
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    // Load audio lazily on first user opt-in so zero extra audio bytes download on page load
    if (!audio.getAttribute('src')) {
      audio.src = '/audio/walkthrough.mp3';
      audio.load();
    }
    const seekWhenReady = () => {
      try {
        audio.currentTime = totalElapsed;
      } catch {
        // Ignore seek errors before metadata is fully buffered
      }
    };
    if (audio.readyState >= 1) {
      seekWhenReady();
    } else {
      audio.addEventListener('loadedmetadata', seekWhenReady, { once: true });
    }
    if (!isPlaying) {
      userPausedRef.current = false;
      setHasStarted(true);
      setIsPlaying(true);
    }
    void audio
      .play()
      .then(() => {
        setAudioStatus('ready');
        setSoundOn(true);
      })
      .catch(() => {
        setAudioStatus('missing');
        setSoundOn(false);
      });
  };

  // Auto-play when scrolled into view (unless user paused or prefers reduced motion)
  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        setIsInView(visible);
        if (visible && !prefersReduced && !userPausedRef.current) {
          setHasStarted(true);
          setIsPlaying(true);
        } else if (!visible) {
          setIsPlaying(false);
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [prefersReduced]);

  useEffect(() => {
    if (!isPlaying) return;
    const tickMs = 80;
    const timer = window.setInterval(() => {
      setElapsedInChapter((prev) => {
        const next = prev + tickMs / 1000;
        if (next >= chapter.durationSec) {
          if (chapterIndex < WALKTHROUGH_CHAPTERS.length - 1) {
            setChapterIndex((i) => i + 1);
            return 0;
          }
          // Loop seamlessly from the start while in view
          setChapterIndex(0);
          return 0;
        }
        return next;
      });
    }, tickMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, chapterIndex, chapter.durationSec]);

  const jumpToChapter = (index: number, autoPlay = true) => {
    setChapterIndex(index);
    setElapsedInChapter(0);
    setHasStarted(true);
    const targetSec = WALKTHROUGH_CHAPTERS.slice(0, index).reduce(
      (sum, c) => sum + c.durationSec,
      0
    );
    if (soundOn && audioStatus === 'ready') {
      syncAudioTime(targetSec);
    }
    if (autoPlay) {
      userPausedRef.current = false;
      setIsPlaying(true);
    } else {
      userPausedRef.current = true;
      setIsPlaying(false);
    }
  };

  const handleTogglePlay = () => {
    setHasStarted(true);
    setIsPlaying((prev) => {
      const next = !prev;
      userPausedRef.current = !next;
      if (next && !isInView) {
        setIsInView(true);
      }
      return next;
    });
  };

  const handleRestart = () => {
    userPausedRef.current = false;
    setHasStarted(true);
    setChapterIndex(0);
    setElapsedInChapter(0);
    if (soundOn && audioStatus === 'ready') {
      syncAudioTime(0);
    }
    setIsPlaying(true);
  };

  // Phase values driven smoothly by chapter elapsed progress
  const reportStep =
    chapter.id === 'register' || chapter.id === 'track' ? null : chapter.step - 1;

  const isAccountCreated = chapter.id === 'register' && hasStarted && progress > 0.68;
  const typedNameLength =
    chapter.id === 'register' && hasStarted
      ? Math.min(SAMPLE_NAME.length, Math.max(0, Math.floor(SAMPLE_NAME.length * Math.min(1, progress * 3.4))))
      : SAMPLE_NAME.length;
  const typedEmailLength =
    chapter.id === 'register' && hasStarted
      ? Math.min(
          SAMPLE_EMAIL.length,
          Math.max(0, Math.floor(SAMPLE_EMAIL.length * Math.min(1, Math.max(0, (progress - 0.16) * 3.4))))
        )
      : SAMPLE_EMAIL.length;
  const typedPasswordLength =
    chapter.id === 'register' && hasStarted
      ? Math.min(
          SAMPLE_PASSWORD.length,
          Math.max(
            0,
            Math.floor(SAMPLE_PASSWORD.length * Math.min(1, Math.max(0, (progress - 0.36) * 4.0)))
          )
        )
      : SAMPLE_PASSWORD.length;

  const typedLength =
    chapter.id === 'details'
      ? hasStarted
        ? Math.min(
            SAMPLE_DESCRIPTION.length,
            Math.max(12, Math.floor(SAMPLE_DESCRIPTION.length * Math.min(1, progress * 1.45)))
          )
        : SAMPLE_DESCRIPTION.length
      : SAMPLE_DESCRIPTION.length;

  const isCategoryPicked = chapter.id === 'category' ? !hasStarted || progress > 0.25 : true;
  const isMeTooTapped = chapter.id === 'location' && hasStarted && progress > 0.5;
  const isPhotoUploaded = chapter.id === 'photos' ? !hasStarted || progress > 0.22 : true;
  const isSubmittedState = chapter.id === 'submit' && hasStarted && progress > 0.48;
  const trackStageIndex =
    chapter.id === 'track'
      ? !hasStarted
        ? 3
        : Math.min(4, Math.floor(progress * 5.2))
      : 0;

  return (
    <div
      ref={containerRef}
      className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-10"
    >
      {/* Left: Clickable 7-Chapter Playlist */}
      <div
        role="tablist"
        aria-label="Walkthrough chapters"
        className="order-2 flex flex-col gap-2 lg:order-1 lg:col-span-5"
      >
        {WALKTHROUGH_CHAPTERS.map((item, idx) => {
          const active = idx === chapterIndex;
          const done = idx < chapterIndex;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => jumpToChapter(idx, true)}
              className={`group relative flex items-start gap-3 overflow-hidden rounded-xl border px-3.5 py-2.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d5cf6] ${
                active
                  ? 'border-[#bfdbfe] bg-white shadow-[0_8px_22px_-14px_rgba(29,92,246,0.35)]'
                  : 'border-slate-200/80 bg-white/70 hover:border-slate-300 hover:bg-white'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-1 bg-[#1d5cf6]"
                />
              )}
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11.5px] font-semibold transition-colors ${
                  active
                    ? 'bg-[#1d5cf6] text-white'
                    : done
                      ? 'bg-[#eff6ff] text-[#1d4ed8]'
                      : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200'
                }`}
              >
                {done ? (
                  <Check className="h-3.5 w-3.5 stroke-[2.75]" aria-hidden="true" />
                ) : (
                  item.step
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p
                    className={`text-[13.5px] font-semibold leading-snug ${
                      active ? 'text-slate-900' : 'text-slate-700'
                    }`}
                  >
                    {item.title}
                  </p>
                  <span className="shrink-0 text-[11px] font-medium tabular-nums text-slate-500">
                    {formatSeconds(idx * 6)}
                  </span>
                </div>
                <p className="mt-0.5 text-[11.5px] leading-snug text-slate-500">
                  {item.caption}
                </p>
              </div>
            </button>
          );
        })}

        {!hasStarted && !isPlaying && (
          <div className="pt-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1d5cf6] px-5 text-[14px] font-semibold text-white shadow-[0_8px_20px_-10px_rgba(29,92,246,0.55)] transition-all hover:bg-[#1749cc] sm:w-auto"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Play walkthrough ({formatSeconds(TOTAL_SECONDS)})</span>
            </button>
          </div>
        )}
      </div>

      {/* Right: Realistic Dark Titanium Smartphone Stage + Compact Video Controls Below */}
      <div className="order-1 flex flex-col items-center lg:order-2 lg:col-span-7">
        <div className="relative flex w-full max-w-[540px] flex-col items-center overflow-hidden rounded-[28px] border border-slate-200/90 bg-gradient-to-br from-[#eef4fc] via-[#f8fafc] to-[#e4ecf8] px-4 pb-5 pt-6 shadow-[0_22px_55px_-28px_rgba(12,35,64,0.26)] sm:px-8 sm:pt-7">
          {/* Subtle ambient glow behind device */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[44%] h-[420px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/70 blur-3xl"
          />

          {/* Smartphone Wrapper */}
          <div className="relative z-10">
            {/* Soft grounding shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-4 left-1/2 h-8 w-[80%] -translate-x-1/2 rounded-full bg-slate-900/28 blur-xl"
            />

            {/* Left hardware buttons */}
            <span
              aria-hidden="true"
              className="absolute -left-[2.5px] top-[98px] h-[24px] w-[3px] rounded-l-[2px] bg-gradient-to-b from-[#555e6d] via-[#262b35] to-[#171b22] shadow-[-1px_0_1px_rgba(0,0,0,0.28)]"
            />
            <span
              aria-hidden="true"
              className="absolute -left-[2.5px] top-[138px] h-[46px] w-[3px] rounded-l-[2px] bg-gradient-to-b from-[#555e6d] via-[#262b35] to-[#171b22] shadow-[-1px_0_1px_rgba(0,0,0,0.28)]"
            />
            <span
              aria-hidden="true"
              className="absolute -left-[2.5px] top-[194px] h-[46px] w-[3px] rounded-l-[2px] bg-gradient-to-b from-[#555e6d] via-[#262b35] to-[#171b22] shadow-[-1px_0_1px_rgba(0,0,0,0.28)]"
            />

            {/* Right Power / Side button */}
            <span
              aria-hidden="true"
              className="absolute -right-[2.5px] top-[156px] h-[68px] w-[3px] rounded-r-[2px] bg-gradient-to-b from-[#555e6d] via-[#262b35] to-[#171b22] shadow-[1px_0_1px_rgba(0,0,0,0.28)]"
            />

            {/* Brushed Dark Titanium Outer Frame */}
            <div
              className="relative w-[268px] rounded-[44px] p-[2.5px] shadow-[0_32px_60px_-20px_rgba(15,23,42,0.45),0_14px_26px_-12px_rgba(15,23,42,0.26),inset_0_1px_0_rgba(255,255,255,0.24)] sm:w-[278px]"
              style={{
                background:
                  'linear-gradient(145deg, #4b5563 0%, #1f242d 22%, #11141a 52%, #323946 80%, #181c23 100%)',
              }}
            >
              {/* Antenna micro-lines */}
              <span aria-hidden="true" className="absolute left-0 top-[58px] h-[2px] w-[2.5px] bg-slate-500/40" />
              <span aria-hidden="true" className="absolute right-0 top-[58px] h-[2px] w-[2.5px] bg-slate-500/40" />
              <span aria-hidden="true" className="absolute bottom-[58px] left-0 h-[2px] w-[2.5px] bg-slate-500/40" />
              <span aria-hidden="true" className="absolute bottom-[58px] right-0 h-[2px] w-[2.5px] bg-slate-500/40" />

              {/* Slim Obsidian Inner Bezel */}
              <div className="relative rounded-[41.5px] bg-[#0b0d12] p-[5.5px] shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.12)]">
                {/* OLED Mobile Display (~19.5:9 modern ratio) */}
                <div className="relative flex h-[516px] flex-col overflow-hidden rounded-[36px] bg-white text-slate-900 sm:h-[530px]">
                  {/* Subtle glass sheen */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-30 rounded-[36px] bg-gradient-to-br from-white/16 via-transparent to-transparent"
                  />

                  {/* Status Bar + Dynamic Island */}
                  <div className="relative z-20 flex h-[40px] shrink-0 items-center justify-between px-5 pt-1.5">
                    <span className="text-[11px] font-semibold tracking-[-0.01em] text-slate-900 tabular-nums">
                      9:41
                    </span>

                    <div
                      aria-hidden="true"
                      className="absolute left-1/2 top-[9px] flex h-[22px] w-[78px] -translate-x-1/2 items-center justify-end rounded-full bg-[#090b10] px-2 shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.08)]"
                    >
                      <span className="flex h-[9px] w-[9px] items-center justify-center rounded-full bg-[#111827] ring-1 ring-[#1e293b]">
                        <span className="h-[3.5px] w-[3.5px] rounded-full bg-[#2563eb]/60" />
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-slate-900" aria-hidden="true">
                      <span className="flex items-end gap-[1.5px]">
                        <span className="h-[4px] w-[2px] rounded-[0.5px] bg-slate-900" />
                        <span className="h-[6px] w-[2px] rounded-[0.5px] bg-slate-900" />
                        <span className="h-[8px] w-[2px] rounded-[0.5px] bg-slate-900" />
                        <span className="h-[10px] w-[2px] rounded-[0.5px] bg-slate-900" />
                      </span>
                      <Wifi className="h-[11px] w-[11px] stroke-[2.2]" />
                      <span className="flex items-center">
                        <span className="flex h-[9px] w-[17px] items-center rounded-[2.5px] border border-slate-900/75 p-[1.25px]">
                          <span className="h-full w-[82%] rounded-[1px] bg-slate-900" />
                        </span>
                        <span className="h-[3.5px] w-[1.5px] rounded-r-[1px] bg-slate-900/60" />
                      </span>
                    </div>
                  </div>

                  {/* Mobile CampusFix Screen Content */}
                  <div className="relative z-10 flex flex-1 flex-col px-4 pb-2.5 pt-1.5">
                    {/* Mobile Header Bar */}
                    <div className="flex items-center justify-between">
                      {chapter.id === 'register' ? (
                        <div className="flex items-center gap-1.5">
                          <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#0c2340] text-white">
                            <MapPin className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
                          </span>
                          <span className="text-[12px] font-bold tracking-[-0.01em] text-[#0c2340]">
                            CampusFix
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#113569]">
                          <ArrowLeft className="h-3.5 w-3.5 stroke-[2.2]" aria-hidden="true" />
                          <span>{chapter.id === 'track' ? 'My reports' : 'Report a problem'}</span>
                        </div>
                      )}
                      <span className="text-[10px] font-medium text-slate-500">
                        {chapter.id === 'register'
                          ? 'Sign in'
                          : chapter.id === 'track'
                            ? 'CF-1052'
                            : 'Cancel'}
                      </span>
                    </div>

                    {/* Step Progress Bar (for report steps 1–5 before confirmation) */}
                    {reportStep !== null && !isSubmittedState && (
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-[10.5px]">
                          <span className="font-semibold text-slate-600">
                            Step {reportStep} of 5
                          </span>
                          <span className="font-medium text-[#1d5cf6]">
                            {reportStep === 1
                              ? 'Category'
                              : reportStep === 2
                                ? 'Details'
                                : reportStep === 3
                                  ? 'Location'
                                  : reportStep === 4
                                    ? 'Photos'
                                    : 'Review'}
                          </span>
                        </div>
                        <div className="mt-1.5 flex gap-1" aria-hidden="true">
                          {[1, 2, 3, 4, 5].map((num) => (
                            <span
                              key={num}
                              className={`h-[4px] flex-1 rounded-full transition-colors duration-300 ${
                                num <= reportStep ? 'bg-[#1d5cf6]' : 'bg-slate-200'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Animated Mobile Scene Body */}
                    <div className="relative mt-3.5 flex-1 overflow-hidden">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                          key={chapter.id}
                          initial={{ opacity: 0, x: prefersReduced ? 0 : 14 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: prefersReduced ? 0 : -12 }}
                          transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                          className="h-full"
                        >
                          {chapter.id === 'register' && (
                            <AnimatePresence mode="wait">
                              {!isAccountCreated ? (
                                <motion.div
                                  key="mob-register-form"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0, scale: 0.96 }}
                                  transition={{ duration: 0.2 }}
                                >
                                  <span className="inline-flex items-center rounded-md bg-[#eff6ff] px-2 py-0.5 text-[9.5px] font-semibold text-[#1d4ed8]">
                                    Student Registration
                                  </span>
                                  <h3 className="mt-2 text-[17px] font-bold leading-tight tracking-[-0.02em] text-slate-900">
                                    Create your account
                                  </h3>
                                  <p className="mt-1 text-[10.5px] leading-snug text-slate-500">
                                    Report campus maintenance problems and follow every status update.
                                  </p>

                                  <div className="mt-3.5 space-y-2.5">
                                    <div>
                                      <div className="mb-1 flex items-center justify-between text-[10px]">
                                        <span className="font-semibold text-slate-800">Full name</span>
                                        <span className="text-slate-400">Required</span>
                                      </div>
                                      <div
                                        className={`flex h-9 items-center gap-1.5 rounded-lg border bg-white px-2.5 text-[11px] text-slate-800 ${
                                          hasStarted && progress < 0.22
                                            ? 'border-[#1d5cf6] ring-2 ring-blue-100'
                                            : 'border-slate-300'
                                        }`}
                                      >
                                        <User className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                                        <span className="truncate">
                                          {typedNameLength > 0 ? (
                                            SAMPLE_NAME.slice(0, typedNameLength)
                                          ) : (
                                            <span className="text-slate-400">Enter your full name</span>
                                          )}
                                        </span>
                                      </div>
                                    </div>

                                    <div>
                                      <div className="mb-1 flex items-center justify-between text-[10px]">
                                        <span className="font-semibold text-slate-800">
                                          Email address
                                        </span>
                                        <span className="text-slate-400">Required</span>
                                      </div>
                                      <div
                                        className={`flex h-9 items-center rounded-lg border bg-white px-2.5 text-[11px] text-slate-800 ${
                                          hasStarted && progress >= 0.22 && progress < 0.42
                                            ? 'border-[#1d5cf6] ring-2 ring-blue-100'
                                            : 'border-slate-300'
                                        }`}
                                      >
                                        <span className="truncate">
                                          {typedEmailLength > 0 ? (
                                            SAMPLE_EMAIL.slice(0, typedEmailLength)
                                          ) : (
                                            <span className="text-slate-400">Enter your email</span>
                                          )}
                                        </span>
                                      </div>
                                    </div>

                                    <div>
                                      <div className="mb-1 flex items-center justify-between text-[10px]">
                                        <span className="font-semibold text-slate-800">Password</span>
                                        <span className="text-slate-400">Required</span>
                                      </div>
                                      <div
                                        className={`flex h-9 items-center justify-between rounded-lg border bg-white px-2.5 text-[11px] text-slate-800 ${
                                          hasStarted && progress >= 0.42
                                            ? 'border-[#1d5cf6] ring-2 ring-blue-100'
                                            : 'border-slate-300'
                                        }`}
                                      >
                                        <span className="tracking-widest">
                                          {typedPasswordLength > 0 ? (
                                            SAMPLE_PASSWORD.slice(0, typedPasswordLength)
                                          ) : (
                                            <span className="tracking-normal text-slate-400">
                                              Choose a password
                                            </span>
                                          )}
                                        </span>
                                        <Eye className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                                      </div>
                                      <p className="mt-1 text-[9.5px] text-slate-500">
                                        Minimum 8 characters.
                                      </p>
                                    </div>
                                  </div>

                                  <p className="mt-3 text-center text-[10px] text-slate-500">
                                    Already have an account?{' '}
                                    <span className="font-semibold text-[#1d4ed8]">Sign in</span>
                                  </p>
                                </motion.div>
                              ) : (
                                <motion.div
                                  key="mob-register-done"
                                  initial={{ opacity: 0, scale: 0.94 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                                  className="flex h-full flex-col items-center justify-center pb-6 text-center"
                                >
                                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                                    <Check className="h-7 w-7 stroke-[2.75]" aria-hidden="true" />
                                  </span>
                                  <h3 className="mt-3.5 text-[19px] font-bold text-slate-900">
                                    Account created
                                  </h3>
                                  <p className="mt-1.5 text-[12px] leading-snug text-slate-600">
                                    Welcome, Ama Mensah. You are signed in and ready to report.
                                  </p>
                                  <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-3 py-1 text-[10.5px] font-semibold text-[#1d4ed8]">
                                    Student Portal
                                  </span>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          )}

                          {chapter.id === 'category' && (
                            <div>
                              <h3 className="text-[17px] font-bold leading-tight tracking-[-0.02em] text-slate-900">
                                What is the problem?
                              </h3>
                              <p className="mt-1 text-[11px] leading-snug text-slate-500">
                                Choose the category that fits best.
                              </p>
                              <div className="mt-3.5 grid grid-cols-2 gap-2">
                                {[
                                  { label: 'Plumbing', icon: Droplets },
                                  { label: 'Electrical', icon: Zap },
                                  { label: 'Lighting', icon: Lightbulb },
                                  { label: 'HVAC', icon: Thermometer },
                                  { label: 'Doors', icon: DoorOpen },
                                  { label: 'Furniture', icon: Armchair },
                                  { label: 'Cleaning', icon: Sparkles },
                                  { label: 'Other', icon: MoreHorizontal },
                                ].map(({ label, icon: Icon }) => {
                                  const selected = label === 'Plumbing' && isCategoryPicked;
                                  return (
                                    <motion.div
                                      key={label}
                                      animate={
                                        selected && !prefersReduced
                                          ? { scale: [1, 1.04, 1] }
                                          : undefined
                                      }
                                      transition={{ duration: 0.35 }}
                                      className={`relative flex flex-col items-start rounded-xl border px-2.5 py-2 text-left transition-colors ${
                                        selected
                                          ? 'border-[#1d5cf6] bg-[#eff6ff] shadow-[0_2px_8px_-2px_rgba(29,92,246,0.2)]'
                                          : 'border-slate-200/90 bg-white'
                                      }`}
                                    >
                                      {selected && (
                                        <span className="absolute right-2 top-2 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#1d5cf6] text-white">
                                          <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
                                        </span>
                                      )}
                                      <span
                                        className={`flex h-6 w-6 items-center justify-center rounded-lg ${
                                          selected
                                            ? 'bg-[#dbeafe] text-[#1d5cf6]'
                                            : 'bg-slate-100 text-slate-600'
                                        }`}
                                      >
                                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                                      </span>
                                      <span
                                        className={`mt-1.5 text-[10.5px] font-semibold leading-tight ${
                                          selected ? 'text-[#113569]' : 'text-slate-800'
                                        }`}
                                      >
                                        {label}
                                      </span>
                                    </motion.div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {chapter.id === 'details' && (
                            <div>
                              <h3 className="text-[17px] font-bold leading-tight tracking-[-0.02em] text-slate-900">
                                Describe the problem
                              </h3>
                              <p className="mt-1 text-[11px] leading-snug text-slate-500">
                                Say what is wrong and how it affects the area.
                              </p>
                              <div className="mt-4">
                                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                                  <span className="font-semibold text-slate-800">What is wrong?</span>
                                  <span className="text-slate-400">Required</span>
                                </div>
                                <div className="min-h-[126px] rounded-xl border border-[#1d5cf6] bg-white p-3 text-[12px] leading-relaxed text-slate-800 ring-2 ring-blue-100">
                                  {SAMPLE_DESCRIPTION.slice(0, typedLength)}
                                  {isPlaying && typedLength < SAMPLE_DESCRIPTION.length && (
                                    <span className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse bg-[#1d5cf6] align-middle" />
                                  )}
                                </div>
                                <p className="mt-2 text-[10.5px] leading-snug text-slate-500">
                                  Include anything that helps staff find and fix it quickly.
                                </p>
                              </div>
                            </div>
                          )}

                          {chapter.id === 'location' && (
                            <div>
                              <h3 className="text-[17px] font-bold leading-tight tracking-[-0.02em] text-slate-900">
                                Where is it?
                              </h3>
                              <p className="mt-1 text-[11px] leading-snug text-slate-500">
                                Pick a building or tap Me too if it is already listed.
                              </p>

                              <div className="mt-3.5 space-y-2.5">
                                <div>
                                  <p className="mb-1 text-[10.5px] font-semibold text-slate-700">
                                    Building or area
                                  </p>
                                  <div className="flex h-9 items-center justify-between rounded-lg border border-slate-300 bg-white px-2.5 text-[11.5px] font-medium text-slate-900">
                                    <span className="flex items-center gap-1.5">
                                      <MapPin className="h-3.5 w-3.5 text-[#1d5cf6]" aria-hidden="true" />
                                      Building A
                                    </span>
                                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                                  </div>
                                </div>
                                <div>
                                  <p className="mb-1 text-[10.5px] font-semibold text-slate-700">
                                    Room or detail
                                  </p>
                                  <div className="flex h-9 items-center rounded-lg border border-slate-300 bg-white px-2.5 text-[11.5px] text-slate-800">
                                    Ground floor restroom
                                  </div>
                                </div>
                              </div>

                              <div className="mt-4 rounded-xl border border-[#bfdbfe] bg-[#eff6ff]/80 p-3">
                                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#1e40af]">
                                  Already reported nearby?
                                </p>
                                <div className="mt-2 rounded-lg border border-slate-200 bg-white p-2.5">
                                  <p className="text-[11.5px] font-semibold leading-snug text-slate-900">
                                    Leaking sink in corridor
                                  </p>
                                  <p className="mt-0.5 text-[10px] text-slate-500">
                                    Building A · Assigned
                                  </p>
                                  <div className="mt-2 flex items-center justify-between gap-2">
                                    <span className="text-[10px] font-medium text-slate-500">
                                      Same issue?
                                    </span>
                                    <motion.span
                                      animate={
                                        isMeTooTapped && !prefersReduced
                                          ? { scale: [1, 1.14, 1] }
                                          : undefined
                                      }
                                      transition={SPRING_SNAPPY}
                                      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-[10.5px] font-semibold transition-colors ${
                                        isMeTooTapped
                                          ? 'border-[#1d5cf6] bg-[#1d5cf6] text-white'
                                          : 'border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8]'
                                      }`}
                                    >
                                      <ThumbsUp className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                                      <span>Me too</span>
                                      <span className="tabular-nums">{isMeTooTapped ? 4 : 3}</span>
                                    </motion.span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          {chapter.id === 'photos' && (
                            <div>
                              <h3 className="text-[17px] font-bold leading-tight tracking-[-0.02em] text-slate-900">
                                Add photos
                              </h3>
                              <p className="mt-1 text-[11px] leading-snug text-slate-500">
                                Photos are optional and help staff prepare.
                              </p>

                              <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-5 text-center">
                                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#1d5cf6] shadow-sm">
                                  <ImagePlus className="h-5 w-5" aria-hidden="true" />
                                </div>
                                <p className="mt-2 text-[12px] font-semibold text-slate-900">
                                  Tap to add a photo
                                </p>
                                <p className="mt-0.5 text-[10px] text-slate-500">
                                  JPEG, PNG or WebP · Max 5 photos
                                </p>
                              </div>

                              <AnimatePresence>
                                {isPhotoUploaded && (
                                  <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                                    className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2.5"
                                  >
                                    <div className="flex min-w-0 items-center gap-2">
                                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white text-[9.5px] font-bold text-slate-600 ring-1 ring-slate-200">
                                        IMG
                                      </span>
                                      <div className="min-w-0">
                                        <p className="truncate text-[11px] font-semibold text-slate-900">
                                          restroom-tap.jpg
                                        </p>
                                        <p className="text-[10px] text-emerald-700">
                                          Ready · 1 of 5
                                        </p>
                                      </div>
                                    </div>
                                    <CheckCircle2
                                      className="h-4 w-4 shrink-0 text-emerald-600"
                                      aria-hidden="true"
                                    />
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          )}

                          {chapter.id === 'submit' && (
                            <AnimatePresence mode="wait">
                              {!isSubmittedState ? (
                                <motion.div
                                  key="mob-review"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0, scale: 0.96 }}
                                  transition={{ duration: 0.2 }}
                                >
                                  <h3 className="text-[17px] font-bold leading-tight tracking-[-0.02em] text-slate-900">
                                    Review your report
                                  </h3>
                                  <p className="mt-1 text-[11px] text-slate-500">
                                    Check every detail before submitting.
                                  </p>
                                  <dl className="mt-3.5 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white text-[11.5px]">
                                    <div className="px-3 py-2.5">
                                      <dt className="text-[10px] font-medium text-slate-500">
                                        Category
                                      </dt>
                                      <dd className="mt-0.5 font-semibold text-slate-900">
                                        Plumbing
                                      </dd>
                                    </div>
                                    <div className="px-3 py-2.5">
                                      <dt className="text-[10px] font-medium text-slate-500">
                                        Location
                                      </dt>
                                      <dd className="mt-0.5 font-semibold text-slate-900">
                                        Building A · Ground floor
                                      </dd>
                                    </div>
                                    <div className="px-3 py-2.5">
                                      <dt className="text-[10px] font-medium text-slate-500">
                                        Description
                                      </dt>
                                      <dd className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-700">
                                        {SAMPLE_DESCRIPTION}
                                      </dd>
                                    </div>
                                    <div className="px-3 py-2.5">
                                      <dt className="text-[10px] font-medium text-slate-500">
                                        Photos
                                      </dt>
                                      <dd className="mt-0.5 font-semibold text-slate-900">
                                        1 photo attached
                                      </dd>
                                    </div>
                                  </dl>
                                </motion.div>
                              ) : (
                                <motion.div
                                  key="mob-submitted"
                                  initial={{ opacity: 0, scale: 0.94 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                                  className="flex h-full flex-col items-center justify-center pb-6 text-center"
                                >
                                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                                    <Check className="h-7 w-7 stroke-[2.75]" aria-hidden="true" />
                                  </span>
                                  <h3 className="mt-3.5 text-[19px] font-bold text-slate-900">
                                    Report submitted
                                  </h3>
                                  <p className="mt-1.5 text-[12px] text-slate-600">
                                    Your tracking reference is
                                  </p>
                                  <p className="mt-1 text-[16px] font-bold tracking-wide text-[#113569]">
                                    CF-1052
                                  </p>
                                  <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-3 py-1 text-[11px] font-semibold text-[#1d4ed8]">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#1d4ed8]" />
                                    Submitted
                                  </span>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          )}

                          {chapter.id === 'track' && (
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="text-[10.5px] font-medium text-slate-500">
                                    CF-1052 · Plumbing
                                  </p>
                                  <h3 className="text-[16px] font-bold leading-snug text-slate-900">
                                    Dripping restroom tap
                                  </h3>
                                </div>
                              </div>

                              <span
                                className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold transition-colors ${
                                  trackStageIndex === 4
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                    : 'border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8]'
                                }`}
                              >
                                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                {TRACK_STATUSES[trackStageIndex]}
                              </span>

                              <div className="mt-4 space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5">
                                {TRACK_STATUSES.map((label, idx) => {
                                  const completed =
                                    idx < trackStageIndex || trackStageIndex === 4;
                                  const current =
                                    idx === trackStageIndex && trackStageIndex < 4;
                                  return (
                                    <div key={label} className="flex items-center gap-2.5">
                                      <span
                                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
                                          completed
                                            ? 'bg-[#1d5cf6] text-white'
                                            : current
                                              ? 'border-2 border-[#1d5cf6] bg-white'
                                              : 'border border-slate-300 bg-white'
                                        }`}
                                      >
                                        {completed && (
                                          <Check
                                            className="h-3 w-3 stroke-[3]"
                                            aria-hidden="true"
                                          />
                                        )}
                                        {current && (
                                          <span className="h-2 w-2 rounded-full bg-[#1d5cf6]" />
                                        )}
                                      </span>
                                      <span
                                        className={`text-[12px] ${
                                          completed || current
                                            ? 'font-semibold text-slate-900'
                                            : 'font-medium text-slate-400'
                                        }`}
                                      >
                                        {label}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>

                              {trackStageIndex === 4 && (
                                <motion.div
                                  initial={{ opacity: 0, y: 6 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-[10.5px] leading-snug text-emerald-900"
                                >
                                  <strong>Update:</strong> Washer replaced and tested leak-free.
                                </motion.div>
                              )}
                            </div>
                          )}
                        </motion.div>
                      </AnimatePresence>

                      {/* Subtle guided touch/cursor cue while playing */}
                      {isPlaying && !prefersReduced && (
                        <motion.div
                          key={`phone-cue-${chapter.id}`}
                          aria-hidden="true"
                          initial={{ opacity: 0, x: 45, y: 80 }}
                          animate={{
                            opacity: [0, 0.9, 0.9, 0],
                            x: [45, -12, -12, 35],
                            y: [80, 12, 12, 60],
                          }}
                          transition={{ duration: 3.1, ease: EASE_OUT_EXPO }}
                          className="pointer-events-none absolute left-1/2 top-1/2 z-20 text-[#0f356a] drop-shadow-md"
                        >
                          <MousePointer2 className="h-5 w-5 fill-white stroke-[1.75]" />
                        </motion.div>
                      )}
                    </div>

                    {/* Pinned Bottom Mobile CTA + Home Indicator */}
                    <div className="mt-auto pt-2">
                      <div className="flex h-[40px] w-full items-center justify-center rounded-xl bg-[#1d5cf6] text-[12.5px] font-semibold text-white shadow-[0_4px_12px_-2px_rgba(29,92,246,0.38)]">
                        {chapter.id === 'register'
                          ? isAccountCreated
                            ? 'Report a problem'
                            : 'Create account'
                          : chapter.id === 'track'
                            ? 'Back to My reports'
                            : chapter.id === 'submit'
                              ? isSubmittedState
                                ? 'Track report'
                                : 'Submit report'
                              : 'Continue'}
                      </div>
                      <div className="mt-2.5 flex justify-center pb-0.5">
                        <span
                          aria-hidden="true"
                          className="h-[4px] w-[96px] rounded-full bg-slate-900/20"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Optional human voiceover audio element (lazy-loaded on click only) */}
          <audio ref={audioRef} preload="none" loop />

          {/* Sleek Video Player Controls Docked Cleanly Under the Phone */}
          <div className="relative z-10 mt-5 w-full max-w-[396px] rounded-2xl bg-[#0c2340] px-3 py-3 text-white shadow-[0_14px_30px_-14px_rgba(12,35,64,0.45)] sm:px-4">
            <div
              className="mb-2.5 flex items-center gap-1.5"
              role="group"
              aria-label="Jump to chapter"
            >
              {WALKTHROUGH_CHAPTERS.map((item, idx) => {
                const fill =
                  idx < chapterIndex ? 1 : idx === chapterIndex ? progress : 0;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => jumpToChapter(idx, true)}
                    aria-label={`Jump to chapter ${item.step}: ${item.title}`}
                    className="relative h-2 flex-1 overflow-hidden rounded-full bg-white/20 transition-transform hover:scale-y-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
                  >
                    <span
                      className="block h-full w-full origin-left bg-[#60a5fa] transition-transform duration-75 ease-linear"
                      style={{ transform: `scaleX(${fill})` }}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-1.5 sm:gap-2">
              <div className="flex items-center gap-0.5 sm:gap-1">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={isPlaying ? 'Pause walkthrough' : 'Play walkthrough'}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#1d5cf6] text-white transition-colors hover:bg-[#3b72f8] sm:h-8 sm:w-8"
                >
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5 fill-current sm:h-4 sm:w-4" aria-hidden="true" />
                  ) : (
                    <Play className="h-3.5 w-3.5 translate-x-[1px] fill-current sm:h-4 sm:w-4" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => jumpToChapter(Math.max(0, chapterIndex - 1), isPlaying)}
                  disabled={chapterIndex === 0}
                  aria-label="Previous chapter"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-blue-100 hover:bg-white/10 disabled:opacity-40 sm:h-8 sm:w-8"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    jumpToChapter(
                      Math.min(WALKTHROUGH_CHAPTERS.length - 1, chapterIndex + 1),
                      isPlaying
                    )
                  }
                  disabled={chapterIndex === WALKTHROUGH_CHAPTERS.length - 1}
                  aria-label="Next chapter"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-blue-100 hover:bg-white/10 disabled:opacity-40 sm:h-8 sm:w-8"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  aria-label="Restart walkthrough"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-blue-100 hover:bg-white/10 sm:h-8 sm:w-8"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="ml-1 whitespace-nowrap text-[11px] font-medium tabular-nums text-blue-100/90 sm:text-[11.5px]">
                  {formatSeconds(totalElapsed)} / {formatSeconds(TOTAL_SECONDS)}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
                <button
                  type="button"
                  onClick={() => setCaptionsOn((prev) => !prev)}
                  aria-pressed={captionsOn}
                  aria-label={captionsOn ? 'Hide captions' : 'Show captions'}
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                    captionsOn
                      ? 'bg-white/18 text-white'
                      : 'text-blue-200/75 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Captions className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleToggleSound}
                  aria-pressed={soundOn}
                  aria-label={soundOn ? 'Mute voiceover' : 'Unmute voiceover'}
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                    soundOn
                      ? 'bg-[#1d5cf6] text-white'
                      : 'text-blue-200/75 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {soundOn ? (
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
                <span className="ml-1 truncate text-[11px] font-semibold tabular-nums text-white">
                  {chapter.step}/{WALKTHROUGH_CHAPTERS.length}
                </span>
              </div>
            </div>

            {captionsOn && (
              <p
                aria-live="polite"
                className="mt-2.5 border-t border-white/12 pt-2 text-[11.5px] leading-snug text-blue-50/95"
              >
                <strong className="font-semibold text-white">{chapter.title}:</strong>{' '}
                {chapter.caption}
              </p>
            )}

            {audioStatus === 'missing' && (
              <p className="mt-1.5 text-[10.5px] leading-snug text-amber-200">
                Could not play the walkthrough audio. Tap the sound button to try again.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
