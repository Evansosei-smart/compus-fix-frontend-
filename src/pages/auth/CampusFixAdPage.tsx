import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  Bell,
  Captions,
  Check,
  CheckCircle2,
  ImagePlus,
  Lightbulb,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import scene1ProblemImg from '../../assets/images/ad_scene1_problem_1797897758853.jpg';
import scene3WalkwayImg from '../../assets/images/ad_scene3_walkway_clean_1797897771590.jpg';
import scene5ResolvedImg from '../../assets/images/ad_scene5_resolved_clean_1797897771850.jpg';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../../components/motion/MotionPrimitives';

const AD_DURATION_SEC = 30;

interface AdSceneSpec {
  id: number;
  name: string;
  start: number;
  end: number;
  onScreenText: string;
  voiceover: string;
}

const AD_SCENES: AdSceneSpec[] = [
  {
    id: 1,
    name: 'The problem',
    start: 0,
    end: 5,
    onScreenText: "Campus problems shouldn't go unnoticed.",
    voiceover: "Every campus has problems that need attention. But reporting them shouldn't be difficult.",
  },
  {
    id: 2,
    name: 'Introducing CampusFix',
    start: 5,
    end: 9,
    onScreenText: 'Introducing CampusFix.',
    voiceover: 'Meet CampusFix.',
  },
  {
    id: 3,
    name: 'Report in seconds',
    start: 9,
    end: 15,
    onScreenText: 'Report. Submit. Track.',
    voiceover: 'Report maintenance issues in seconds, track progress and help maintenance teams take action.',
  },
  {
    id: 4,
    name: 'Smart maintenance management',
    start: 15,
    end: 21,
    onScreenText: 'One platform. Smarter maintenance management.',
    voiceover: 'One platform connecting students, staff and administrators.',
  },
  {
    id: 5,
    name: 'Results',
    start: 21,
    end: 26,
    onScreenText: 'From reported to resolved.',
    voiceover: 'See every report move cleanly from submission to resolution.',
  },
  {
    id: 6,
    name: 'Brand reveal',
    start: 26,
    end: 30,
    onScreenText: 'Making campus maintenance easier.',
    voiceover: 'CampusFix. Making campus maintenance easier.',
  },
];

function getSceneAt(elapsed: number): AdSceneSpec {
  return (
    AD_SCENES.find((scene) => elapsed >= scene.start && elapsed < scene.end) ??
    AD_SCENES[AD_SCENES.length - 1]
  );
}

/** Exact official CampusFix pin + checkmark mark scaled crisply. */
function CampusFixPinMark({ size = 76, dark = true }: { size?: number; dark?: boolean }) {
  return (
    <span
      style={{ width: size, height: size }}
      className={`inline-flex shrink-0 items-center justify-center rounded-[24%] shadow-[0_22px_50px_-14px_rgba(15,53,106,0.55)] ${
        dark ? 'bg-white text-[#0f356a]' : 'bg-[#113569] text-white'
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        style={{ width: size * 0.62, height: size * 0.62 }}
        aria-hidden="true"
      >
        <path
          d="M12 2.75C8.55 2.75 5.75 5.5 5.75 8.9c0 4.34 5.02 9.95 5.95 10.95.16.17.44.17.6 0 .93-1 5.95-6.61 5.95-10.95 0-3.4-2.8-6.15-6.25-6.15Z"
          fill="currentColor"
        />
        <path
          d="m9.4 9.2 1.8 1.8 3.4-3.4"
          stroke={dark ? '#ffffff' : '#113569'}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

/**
 * 30-second vertical 9:16 cinematic motion commercial for CampusFix.
 * Append `?record=1` for a full-bleed, chrome-free 9:16 playback suitable for video capture.
 */
export function CampusFixAdPage() {
  const [searchParams] = useSearchParams();
  const isRecordMode = searchParams.get('record') === '1';
  const prefersReduced = useReducedMotion();

  const [elapsed, setElapsed] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(!isRecordMode);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioStatus, setAudioStatus] = useState<'idle' | 'ready' | 'error'>('idle');
  const startMsRef = useRef<number>(0);

  const activeScene = getSceneAt(elapsed);
  const sceneElapsed = Math.max(0, elapsed - activeScene.start);
  const sceneDuration = activeScene.end - activeScene.start;
  const sceneProgress = Math.min(1, sceneElapsed / sceneDuration);

  const syncAudioTime = (targetSec: number) => {
    const audio = audioRef.current;
    if (!audio || audio.readyState < 1) return;
    const clamped = Math.min(targetSec, Math.max(0, (audio.duration || AD_DURATION_SEC) - 0.1));
    if (Math.abs(audio.currentTime - clamped) > 0.35) {
      audio.currentTime = clamped;
    }
  };

  // Playback clock (40ms ticks for silky smooth UI animation)
  useEffect(() => {
    if (!isPlaying) {
      return;
    }
    startMsRef.current = performance.now() - elapsed * 1000;
    const timer = window.setInterval(() => {
      const next = (performance.now() - startMsRef.current) / 1000;
      if (next >= AD_DURATION_SEC) {
        if (isRecordMode) {
          setElapsed(AD_DURATION_SEC);
          setIsPlaying(false);
          audioRef.current?.pause();
        } else {
          startMsRef.current = performance.now();
          setElapsed(0);
          const audio = audioRef.current;
          if (audio && audio.readyState >= 1) {
            audio.currentTime = 0;
          }
        }
        return;
      }
      setElapsed(next);
    }, 40);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, isRecordMode]);

  // Keep mastered commercial audio synced with play/pause/mute state
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !soundOn || audioStatus !== 'ready') {
      if (audioStatus === 'ready') {
        audio?.pause();
      }
      return;
    }
    syncAudioTime(elapsed);
    if (isPlaying) {
      void audio.play().catch(() => {
        setSoundOn(false);
      });
    } else {
      audio.pause();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [soundOn, audioStatus, isPlaying]);

  const handleToggleSound = () => {
    if (soundOn) {
      setSoundOn(false);
      audioRef.current?.pause();
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.getAttribute('src')) {
      audio.src = '/audio/campusfix-ad-audio-30s.mp3';
      audio.load();
    }
    const seekWhenReady = () => {
      try {
        audio.currentTime = Math.min(elapsed, Math.max(0, (audio.duration || AD_DURATION_SEC) - 0.1));
      } catch {
        // Ignore seek errors before metadata finishes buffering
      }
    };
    if (audio.readyState >= 1) {
      seekWhenReady();
    } else {
      audio.addEventListener('loadedmetadata', seekWhenReady, { once: true });
    }
    if (!isPlaying) {
      startMsRef.current = performance.now() - elapsed * 1000;
      setIsPlaying(true);
    }
    void audio
      .play()
      .then(() => {
        setAudioStatus('ready');
        setSoundOn(true);
      })
      .catch(() => {
        setAudioStatus('error');
        setSoundOn(false);
      });
  };

  const handleRestart = () => {
    startMsRef.current = performance.now();
    setElapsed(0);
    if (soundOn && audioStatus === 'ready') {
      syncAudioTime(0);
    }
    setIsPlaying(true);
  };

  const jumpToScene = (scene: AdSceneSpec) => {
    const target = scene.start + 0.05;
    startMsRef.current = performance.now() - target * 1000;
    setElapsed(target);
    if (soundOn && audioStatus === 'ready') {
      syncAudioTime(target);
    }
  };

  // Internal choreography phases for Scene 3 & 4
  const s3Phase = elapsed < 10.7 ? 'category' : elapsed < 12.6 ? 'details' : 'submitted';
  const s4Assigned = elapsed >= 16.5;
  const s4InProgress = elapsed >= 18.4;

  // Vertical 9:16 commercial stage
  const commercialStage = (
    <div
      className={`relative overflow-hidden bg-[#0b1f3f] text-white ${
        isRecordMode
          ? 'h-screen w-screen'
          : 'aspect-[9/16] w-full max-w-[405px] rounded-[28px] border border-white/15 shadow-[0_32px_90px_-24px_rgba(0,0,0,0.75)]'
      }`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {/* SCENE 1 — THE PROBLEM (0–5s) */}
        {activeScene.id === 1 && (
          <motion.div
            key="ad-scene-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: prefersReduced ? 1 : 1.03 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="relative h-full w-full overflow-hidden"
          >
            <motion.img
              src={scene1ProblemImg}
              alt="University student in a sunlit lecture room noticing a flickering ceiling light"
              initial={{ scale: 1.0 }}
              animate={{
                scale: prefersReduced ? 1.0 : 1.09,
                filter:
                  !prefersReduced && sceneElapsed > 1.0 && sceneElapsed < 1.35
                    ? 'brightness(0.86)'
                    : 'brightness(1)',
              }}
              transition={{ duration: 5.2, ease: 'linear' }}
              className="h-full w-full object-cover object-center"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/35 via-transparent to-slate-950/88" />

            {/* Subtle top editorial marker */}
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.55 }}
              className="absolute inset-x-0 top-0 flex items-center justify-between px-7 pt-8"
            >
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80">
                University of Ghana
              </span>
              <span className="h-[1px] w-10 bg-white/40" />
            </motion.div>

            {/* Bottom headline */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.65, ease: EASE_OUT_EXPO }}
              className={`absolute inset-x-0 bottom-0 px-7 ${captionsOn ? 'pb-22' : 'pb-14'}`}
            >
              <h2 className="text-[32px] font-bold leading-[1.12] tracking-[-0.025em] text-white drop-shadow-sm sm:text-[34px]">
                Campus problems shouldn&apos;t go unnoticed.
              </h2>
            </motion.div>
          </motion.div>
        )}

        {/* SCENE 2 — INTRODUCING CAMPUSFIX (5–9s) */}
        {activeScene.id === 2 && (
          <motion.div
            key="ad-scene-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: prefersReduced ? 1 : 0.96 }}
            transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
            className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#0b2347] via-[#0f356a] to-[#0a1d3b] px-8 text-center"
          >
            {/* Subtle architectural hairline grid */}
            <motion.div
              aria-hidden="true"
              animate={prefersReduced ? undefined : { y: [0, -28] }}
              transition={{ duration: 4.5, ease: 'linear' }}
              className="pointer-events-none absolute inset-[-40px] opacity-[0.09]"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
                backgroundSize: '48px 48px',
              }}
            />

            <motion.div
              initial={{ scale: 0.72, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
              className="relative z-10"
            >
              <CampusFixPinMark size={92} dark />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.55, ease: EASE_OUT_EXPO }}
              className="relative z-10 mt-7 text-[12px] font-semibold uppercase tracking-[0.22em] text-blue-200"
            >
              Introducing
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.42, duration: 0.65, ease: EASE_OUT_EXPO }}
              className="relative z-10 mt-2 text-[44px] font-bold tracking-[-0.03em] text-white"
            >
              CampusFix
            </motion.h2>

            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.7, duration: 0.55, ease: EASE_OUT_EXPO }}
              className="relative z-10 mt-5 h-[2px] w-16 origin-center bg-[#60a5fa]"
            />
          </motion.div>
        )}

        {/* SCENE 3 — REPORT IN SECONDS (9–15s) */}
        {activeScene.id === 3 && (
          <motion.div
            key="ad-scene-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: prefersReduced ? 0 : -14 }}
            transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
            className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-6 pt-12 ${captionsOn ? 'pb-22' : 'pb-14'}`}
          >
            {/* Golden-hour Legon campus background with gentle blur */}
            <motion.img
              src={scene3WalkwayImg}
              alt="Sunlit University of Ghana campus walkway"
              initial={{ scale: 1.08, x: 0 }}
              animate={{ scale: 1.02, x: prefersReduced ? 0 : -10 }}
              transition={{ duration: 6.2, ease: 'linear' }}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover blur-[2.5px]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0b1f3f]/60 via-[#0b1f3f]/35 to-[#07152b]/90" />

            {/* Subtle top tag */}
            <motion.p
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="relative z-10 text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-100"
            >
              Student App · 5 quick steps
            </motion.p>

            {/* Flagship dark titanium smartphone frame */}
            <motion.div
              initial={{ opacity: 0, y: 38, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
              className="relative z-10 w-[238px] rounded-[40px] p-[2.5px] shadow-[0_36px_70px_-18px_rgba(0,0,0,0.65)]"
              style={{
                background:
                  'linear-gradient(145deg, #64748b 0%, #1e293b 28%, #0f172a 60%, #334155 100%)',
              }}
            >
              <div className="rounded-[37.5px] bg-[#090b10] p-[5px]">
                <div className="relative flex h-[438px] flex-col overflow-hidden rounded-[32px] bg-white px-4 pb-3 pt-2 text-slate-900">
                  {/* Status bar + Dynamic Island */}
                  <div className="relative flex h-[28px] shrink-0 items-center justify-between text-[10px] font-semibold text-slate-900">
                    <span>9:41</span>
                    <span className="absolute left-1/2 top-1 h-[17px] w-[62px] -translate-x-1/2 rounded-full bg-[#090b10]" />
                    <span className="text-[9px] text-slate-700">5G</span>
                  </div>

                  {/* Mobile header */}
                  <div className="mt-1.5 flex items-center justify-between text-[10.5px] font-semibold text-[#113569]">
                    <span className="flex items-center gap-1">
                      <ArrowLeft className="h-3 w-3" />
                      Report a problem
                    </span>
                    <span className="text-[9.5px] font-medium text-slate-400">
                      {s3Phase === 'category' ? '1 / 5' : s3Phase === 'details' ? '4 / 5' : 'Done'}
                    </span>
                  </div>

                  {/* Animated phone screen body */}
                  <div className="relative mt-3 flex-1 overflow-hidden">
                    <AnimatePresence mode="wait">
                      {s3Phase === 'category' && (
                        <motion.div
                          key="ad-p-cat"
                          initial={{ opacity: 0, x: 12 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -12 }}
                          transition={{ duration: 0.25 }}
                        >
                          <p className="text-[15px] font-bold tracking-[-0.02em] text-slate-900">
                            What is the problem?
                          </p>
                          <p className="mt-0.5 text-[10px] text-slate-500">
                            Pick a category to route it.
                          </p>
                          <div className="mt-3 grid grid-cols-2 gap-2">
                            {['Plumbing', 'Electrical', 'Lighting', 'Furniture'].map((label) => {
                              const selected = label === 'Lighting' && elapsed >= 9.6;
                              return (
                                <motion.div
                                  key={label}
                                  animate={selected ? { scale: [1, 1.05, 1] } : undefined}
                                  className={`rounded-xl border px-2.5 py-2.5 text-[10.5px] font-semibold ${
                                    selected
                                      ? 'border-[#1d5cf6] bg-[#eff6ff] text-[#113569] ring-2 ring-blue-100'
                                      : 'border-slate-200 text-slate-700'
                                  }`}
                                >
                                  <div className="flex items-center justify-between">
                                    <span>{label}</span>
                                    {selected && (
                                      <Check className="h-3 w-3 stroke-[3] text-[#1d5cf6]" />
                                    )}
                                  </div>
                                </motion.div>
                              );
                            })}
                          </div>
                          <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] text-slate-600">
                            <Lightbulb className="h-3.5 w-3.5 text-[#1d5cf6]" />
                            <span>Flickering ceiling light</span>
                          </div>
                        </motion.div>
                      )}

                      {s3Phase === 'details' && (
                        <motion.div
                          key="ad-p-det"
                          initial={{ opacity: 0, x: 12 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -12 }}
                          transition={{ duration: 0.25 }}
                        >
                          <p className="text-[15px] font-bold tracking-[-0.02em] text-slate-900">
                            Location &amp; photo
                          </p>
                          <div className="mt-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
                            <p className="text-[9.5px] font-medium text-slate-400">Location</p>
                            <p className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-slate-900">
                              <MapPin className="h-3.5 w-3.5 text-[#1d5cf6]" />
                              Building B · Room 204
                            </p>
                          </div>
                          <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.25 }}
                            className="mt-3 overflow-hidden rounded-xl border border-emerald-200 bg-emerald-50/70"
                          >
                            <img
                              src={scene1ProblemImg}
                              alt="Attached classroom light photograph"
                              className="h-[118px] w-full object-cover"
                            />
                            <div className="flex items-center justify-between px-2.5 py-2 text-[10px] font-semibold text-emerald-800">
                              <span className="flex items-center gap-1">
                                <ImagePlus className="h-3 w-3" />
                                light-issue.jpg
                              </span>
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            </div>
                          </motion.div>
                        </motion.div>
                      )}

                      {s3Phase === 'submitted' && (
                        <motion.div
                          key="ad-p-sub"
                          initial={{ opacity: 0, scale: 0.92 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                          className="flex h-full flex-col items-center justify-center text-center"
                        >
                          <motion.span
                            initial={{ scale: 0.6 }}
                            animate={{ scale: 1 }}
                            transition={SPRING_SNAPPY}
                            className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"
                          >
                            <Check className="h-7 w-7 stroke-[2.8]" />
                          </motion.span>
                          <h3 className="mt-3.5 text-[18px] font-bold text-slate-900">
                            Report submitted
                          </h3>
                          <p className="mt-1 text-[11px] text-slate-500">Tracking reference</p>
                          <p className="mt-0.5 text-[17px] font-bold tracking-wide text-[#113569]">
                            CF-1052
                          </p>
                          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-3 py-1 text-[10px] font-semibold text-[#1d4ed8]">
                            Submitted
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Pinned CTA */}
                  <div className="mt-auto pt-2">
                    <div className="flex h-[36px] items-center justify-center rounded-xl bg-[#1d5cf6] text-[11.5px] font-semibold text-white">
                      {s3Phase === 'submitted' ? 'Track progress' : 'Continue'}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Bottom Headline */}
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.6, ease: EASE_OUT_EXPO }}
              className="relative z-10 text-center text-[30px] font-bold tracking-[-0.025em] text-white"
            >
              Report. Submit. Track.
            </motion.h2>
          </motion.div>
        )}

        {/* SCENE 4 — SMART MAINTENANCE MANAGEMENT (15–21s) */}
        {activeScene.id === 4 && (
          <motion.div
            key="ad-scene-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
            className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#eef3f9] via-[#f8fafc] to-[#e6edf6] px-5 pt-12 text-slate-900 ${captionsOn ? 'pb-22' : 'pb-14'}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#113569]">
                Admin &amp; Staff Workspace
              </span>
              <CampusFixPinMark size={26} dark={false} />
            </div>

            <div className="space-y-4">
              {/* Desktop Admin Triage Card */}
              <motion.div
                initial={{ opacity: 0, y: 24, rotateX: 8 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_22px_50px_-24px_rgba(15,53,106,0.3)]"
              >
                <div className="flex items-center justify-between bg-[#0f356a] px-4 py-2.5 text-white">
                  <span className="text-[11px] font-semibold">Admin · Reports Queue</span>
                  <span className="text-[10px] text-blue-200">Live triage</span>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        CF-1052 · Lighting
                      </p>
                      <p className="mt-0.5 text-[14px] font-bold text-slate-900">
                        Flickering light in Room 204
                      </p>
                      <p className="text-[11px] text-slate-500">Building B · High priority</p>
                    </div>
                    <motion.span
                      key={s4Assigned ? 'asg' : 'sub'}
                      initial={{ scale: 0.85, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                        s4Assigned
                          ? 'border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8]'
                          : 'border-amber-200 bg-amber-50 text-amber-800'
                      }`}
                    >
                      {s4Assigned ? 'Assigned' : 'Submitted'}
                    </motion.span>
                  </div>

                  <div className="mt-3.5 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px]">
                    <span className="text-slate-500">Technician</span>
                    <span className="font-semibold text-[#113569]">
                      {s4Assigned ? 'Kwame Asante' : 'Selecting team…'}
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Maintenance Staff Work Order Card */}
              <motion.div
                initial={{ opacity: 0, y: 28 }}
                animate={{
                  opacity: s4Assigned ? 1 : 0.35,
                  y: s4Assigned ? 0 : 12,
                }}
                transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_18px_40px_-22px_rgba(15,53,106,0.24)]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                    <Wrench className="h-3.5 w-3.5 text-[#1d5cf6]" />
                    Staff · Assigned Work Order
                  </span>
                  <motion.span
                    key={s4InProgress ? 'prog' : 'wait'}
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      s4InProgress
                        ? 'bg-violet-100 text-violet-800'
                        : 'bg-blue-50 text-[#1d4ed8]'
                    }`}
                  >
                    {s4InProgress ? 'In progress' : 'Assigned'}
                  </motion.span>
                </div>

                {/* Progress bar */}
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <motion.div
                    initial={{ width: '40%' }}
                    animate={{ width: s4InProgress ? '80%' : '45%' }}
                    transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
                    className={`h-full rounded-full ${
                      s4InProgress ? 'bg-violet-600' : 'bg-[#1d5cf6]'
                    }`}
                  />
                </div>
                <p className="mt-2 text-[10.5px] text-slate-500">
                  {s4InProgress
                    ? 'On site · Replacing fluorescent ballast & fixture'
                    : 'Work order received by maintenance team'}
                </p>
              </motion.div>
            </div>

            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.6, ease: EASE_OUT_EXPO }}
              className="text-center text-[25px] font-bold leading-[1.18] tracking-[-0.025em] text-[#0f356a]"
            >
              One platform. Smarter maintenance management.
            </motion.h2>
          </motion.div>
        )}

        {/* SCENE 5 — RESULTS (21–26s) */}
        {activeScene.id === 5 && (
          <motion.div
            key="ad-scene-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="relative h-full w-full overflow-hidden"
          >
            <motion.img
              src={scene5ResolvedImg}
              alt="Maintenance technician securing a newly fixed bright ceiling light fixture"
              initial={{ scale: 1.08 }}
              animate={{ scale: prefersReduced ? 1.0 : 1.0 }}
              transition={{ duration: 5.2, ease: 'linear' }}
              className="h-full w-full object-cover object-center"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/30 via-transparent to-slate-950/88" />

            {/* Realistic student resolution notification */}
            <motion.div
              initial={{ opacity: 0, y: -32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.55, ease: EASE_OUT_EXPO }}
              className="absolute inset-x-4 top-10 rounded-2xl border border-white/30 bg-white/95 p-3.5 text-slate-900 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.45)] backdrop-blur-md"
            >
              <div className="flex items-start gap-3">
                <CampusFixPinMark size={34} dark={false} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[12px] font-bold text-slate-900">
                      Issue resolved · CF-1052
                    </p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[9.5px] font-semibold text-emerald-800">
                      <Bell className="h-2.5 w-2.5" />
                      Now
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
                    Lighting in Building B, Room 204 has been repaired and tested.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Bottom headline */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.6, ease: EASE_OUT_EXPO }}
              className={`absolute inset-x-0 bottom-0 px-7 ${captionsOn ? 'pb-22' : 'pb-14'}`}
            >
              <h2 className="text-[32px] font-bold leading-[1.12] tracking-[-0.025em] text-white drop-shadow-sm">
                From reported to resolved.
              </h2>
            </motion.div>
          </motion.div>
        )}

        {/* SCENE 6 — FINAL BRAND REVEAL (26–30s) */}
        {activeScene.id === 6 && (
          <motion.div
            key="ad-scene-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#0b2347] via-[#0f356a] to-[#081730] px-8 text-center"
          >
            {/* Subtle moving architectural lines */}
            <motion.div
              aria-hidden="true"
              animate={prefersReduced ? undefined : { x: [0, 24], y: [0, -24] }}
              transition={{ duration: 4.5, ease: 'linear' }}
              className="pointer-events-none absolute inset-[-48px] opacity-[0.08]"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #93c5fd 1px, transparent 1px), linear-gradient(to bottom, #93c5fd 1px, transparent 1px)',
                backgroundSize: '52px 52px',
              }}
            />

            <motion.div
              initial={{ scale: 0.78, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
              className="relative z-10"
            >
              <CampusFixPinMark size={86} dark />
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.55, ease: EASE_OUT_EXPO }}
              className="relative z-10 mt-6 text-[42px] font-bold tracking-[-0.03em] text-white"
            >
              CampusFix
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.48, duration: 0.55 }}
              className="relative z-10 mt-2.5 text-[16px] font-medium text-blue-100"
            >
              Making campus maintenance easier.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.72, duration: 0.55 }}
              className="relative z-10 mt-7 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#93c5fd]"
            >
              <span>Report it.</span>
              <span>Track it.</span>
              <span>Fix it.</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Optional captions inside the vertical frame during preview */}
      {captionsOn && (
        <div className="pointer-events-none absolute inset-x-4 bottom-4 z-30 rounded-xl bg-slate-950/75 px-3.5 py-2 text-center text-[11px] leading-snug text-white/95 backdrop-blur-sm">
          {activeScene.voiceover}
        </div>
      )}

      {/* Minimal top progress hairline during record mode */}
      {isRecordMode && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-40 h-[3px] bg-white/20">
          <div
            className="h-full bg-[#60a5fa] transition-all duration-75 ease-linear"
            style={{ width: `${(elapsed / AD_DURATION_SEC) * 100}%` }}
          />
        </div>
      )}
    </div>
  );

  // Clean full-bleed 9:16 screening mode for video capture (?record=1)
  if (isRecordMode) {
    return (
      <div className="flex h-screen w-screen items-center justify-center overflow-hidden bg-[#070b14]">
        {commercialStage}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070b14] text-white">
      <header className="border-b border-white/10 bg-[#070b14]/95 px-4 py-4 backdrop-blur-sm sm:px-8">
        <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[14px] font-medium text-blue-100 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to CampusFix</span>
          </Link>
          <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-blue-200/80">
            30s Vertical Commercial · 9:16
          </span>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1160px] grid-cols-1 items-center gap-10 px-4 py-10 sm:px-8 lg:grid-cols-12">
        {/* Left: 9:16 Vertical Commercial Player */}
        <div className="flex flex-col items-center lg:col-span-6">
          {commercialStage}

          {/* Playback Controls */}
          <div className="mt-5 w-full max-w-[405px] rounded-2xl border border-white/10 bg-[#0f172a] px-4 py-3">
            <div className="mb-2.5 flex gap-1" role="group" aria-label="Jump to ad scene">
              {AD_SCENES.map((scene) => {
                const fill =
                  elapsed >= scene.end
                    ? 1
                    : elapsed >= scene.start
                      ? sceneProgress
                      : 0;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => jumpToScene(scene)}
                    aria-label={`Jump to scene ${scene.id}: ${scene.name}`}
                    className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20"
                  >
                    <span
                      className="block h-full w-full origin-left bg-[#60a5fa] transition-transform duration-75 ease-linear"
                      style={{ transform: `scaleX(${fill})` }}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsPlaying((prev) => !prev)}
                  aria-label={isPlaying ? 'Pause commercial' : 'Play commercial'}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#1d5cf6] text-white hover:bg-[#3b72f8]"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4 fill-current" />
                  ) : (
                    <Play className="h-4 w-4 translate-x-[1px] fill-current" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  aria-label="Restart commercial"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-blue-100 hover:bg-white/10"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <span className="ml-1 text-[12px] font-medium tabular-nums text-blue-100/90">
                  0:{String(Math.floor(elapsed)).padStart(2, '0')} / 0:30
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setCaptionsOn((prev) => !prev)}
                  aria-pressed={captionsOn}
                  aria-label={captionsOn ? 'Hide captions' : 'Show captions'}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                    captionsOn
                      ? 'bg-white/20 text-white'
                      : 'text-blue-200/75 hover:bg-white/10'
                  }`}
                >
                  <Captions className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleToggleSound}
                  aria-pressed={soundOn}
                  aria-label={soundOn ? 'Mute voiceover and music' : 'Play voiceover and music'}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                    soundOn
                      ? 'bg-[#1d5cf6] text-white'
                      : 'text-blue-200/75 hover:bg-white/10'
                  }`}
                >
                  {soundOn ? (
                    <Volume2 className="h-4 w-4" />
                  ) : (
                    <VolumeX className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
            <audio ref={audioRef} preload="none" loop />
            {audioStatus === 'error' && (
              <p className="mt-2 text-[11px] text-amber-200">
                Could not play the commercial audio. Tap the sound button to try again.
              </p>
            )}
          </div>
        </div>

        {/* Right: Storyboard & Voiceover Script */}
        <div className="space-y-6 lg:col-span-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#60a5fa]">
              Commercial Storyboard
            </p>
            <h1 className="mt-2 text-balance text-[30px] font-bold tracking-[-0.025em] text-white sm:text-[36px]">
              CampusFix 30-second ad
            </h1>
            <p className="mt-2 text-[14px] leading-relaxed text-slate-300">
              Built with authentic University of Ghana campus visuals, real CampusFix UI screens,
              smooth motion choreography, and a narrated voiceover with corporate background music
              and sound effects. Click any scene below to scrub, or tap the sound icon to listen.
            </p>
          </div>

          <div className="space-y-2">
            {AD_SCENES.map((scene) => {
              const active = scene.id === activeScene.id;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => jumpToScene(scene)}
                  className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                    active
                      ? 'border-[#60a5fa]/70 bg-[#1d5cf6]/18 text-white'
                      : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      active ? 'bg-[#1d5cf6] text-white' : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {scene.id}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13.5px] font-semibold text-white">{scene.name}</span>
                      <span className="text-[11px] tabular-nums text-slate-400">
                        0:{String(scene.start).padStart(2, '0')}–0:
                        {String(scene.end).padStart(2, '0')}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12px] text-slate-400">&ldquo;{scene.voiceover}&rdquo;</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
