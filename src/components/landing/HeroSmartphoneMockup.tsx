import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Armchair,
  ArrowLeft,
  Check,
  DoorOpen,
  Droplets,
  Lightbulb,
  MapPin,
  MoreHorizontal,
  Sparkles,
  Thermometer,
  Wifi,
  Zap,
} from 'lucide-react';
import ugMainCampus from '../../assets/images/ug-main-campus.png';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../motion/MotionPrimitives';

const PHONE_CATEGORIES = [
  { label: 'Plumbing', icon: Droplets },
  { label: 'Electrical', icon: Zap },
  { label: 'Lighting', icon: Lightbulb },
  { label: 'HVAC', icon: Thermometer },
  { label: 'Doors', icon: DoorOpen },
  { label: 'Furniture', icon: Armchair },
  { label: 'Cleaning', icon: Sparkles },
  { label: 'Other', icon: MoreHorizontal },
];

const STATUS_CARD_STEPS = [
  { key: 'Submitted', done: true },
  { key: 'Under review', done: true },
  { key: 'Assigned', done: true },
  { key: 'In progress', current: true },
  { key: 'Resolved', pending: true },
];

/**
 * Realistic modern flagship smartphone hero mockup showcasing the actual
 * CampusFix Step 1 mobile reporting screen over the University of Ghana aerial photo,
 * complemented by an independently floating status tracking card positioned beside
 * the device so nothing on the screen is obscured.
 */
export function HeroSmartphoneMockup({ embeddedOnDark = false }: { embeddedOnDark?: boolean }) {
  const [selectedCategory, setSelectedCategory] = useState('Lighting');
  const [phoneInteracting, setPhoneInteracting] = useState(false);

  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      {/* Framed Campus Aerial Stage (omits duplicate card/photo when floating directly on dark hero backdrop) */}
      <div
        className={
          embeddedOnDark
            ? 'relative px-2 pb-4 pt-2 sm:px-4 sm:pb-6 sm:pt-4'
            : 'relative overflow-hidden rounded-[28px] border border-slate-200/90 bg-slate-100 px-4 pb-8 pt-7 shadow-[0_18px_45px_-28px_rgba(15,23,42,0.22)] sm:px-6 sm:pb-9 sm:pt-8'
        }
      >
        {!embeddedOnDark && (
          <>
            <img
              src={ugMainCampus}
              alt="Aerial view of the University of Ghana main campus"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-60"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/75 via-white/35 to-[#0f356a]/12"
            />

            {/* Subtle grounding light halo behind smartphone focal anchor */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-[4%] top-[10%] h-[78%] w-[56%] rounded-full bg-white/45 blur-3xl"
            />
          </>
        )}

        {/* Layout container: phone centered on mobile, right-anchored on sm+ so floating card sits beside it with zero obstruction */}
        <div className="relative z-10 flex flex-col items-center sm:min-h-[548px] sm:flex-row sm:items-center sm:justify-end">
          {/* Realistic Modern Smartphone — dark titanium frame, elongated ~19.4:9 ratio */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.12, ease: EASE_OUT_EXPO }}
            className="relative sm:mr-0"
          >
            {/* Gentle continuous ambient float (pauses on hover/focus for steady tapping) */}
            <motion.div
              onHoverStart={() => setPhoneInteracting(true)}
              onHoverEnd={() => setPhoneInteracting(false)}
              onFocusCapture={() => setPhoneInteracting(true)}
              onBlurCapture={() => setPhoneInteracting(false)}
              animate={phoneInteracting ? { y: 0 } : { y: [0, -6, 0] }}
              transition={
                phoneInteracting
                  ? { duration: 0.25, ease: EASE_OUT_EXPO }
                  : { duration: 6.2, repeat: Infinity, ease: 'easeInOut' }
              }
              className="relative"
            >
              {/* Soft physical drop shadow anchored under the phone */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-4 left-1/2 h-8 w-[80%] -translate-x-1/2 rounded-full bg-slate-900/28 blur-xl"
              />

              {/* Left side hardware buttons (Action + Volume Up/Down) */}
              <span
                aria-hidden="true"
                className="absolute -left-[2.5px] top-[96px] h-[24px] w-[3px] rounded-l-[2px] bg-gradient-to-b from-[#555e6d] via-[#262b35] to-[#171b22] shadow-[-1px_0_1px_rgba(0,0,0,0.28)]"
              />
              <span
                aria-hidden="true"
                className="absolute -left-[2.5px] top-[134px] h-[44px] w-[3px] rounded-l-[2px] bg-gradient-to-b from-[#555e6d] via-[#262b35] to-[#171b22] shadow-[-1px_0_1px_rgba(0,0,0,0.28)]"
              />
              <span
                aria-hidden="true"
                className="absolute -left-[2.5px] top-[188px] h-[44px] w-[3px] rounded-l-[2px] bg-gradient-to-b from-[#555e6d] via-[#262b35] to-[#171b22] shadow-[-1px_0_1px_rgba(0,0,0,0.28)]"
              />

              {/* Right side Power / Side button */}
              <span
                aria-hidden="true"
                className="absolute -right-[2.5px] top-[152px] h-[66px] w-[3px] rounded-r-[2px] bg-gradient-to-b from-[#555e6d] via-[#262b35] to-[#171b22] shadow-[1px_0_1px_rgba(0,0,0,0.28)]"
              />

              {/* Outer Brushed Dark Titanium Frame */}
              <div
                className="relative w-[248px] rounded-[42px] p-[2.5px] shadow-[0_32px_60px_-20px_rgba(15,23,42,0.45),0_14px_26px_-12px_rgba(15,23,42,0.28),inset_0_1px_0_rgba(255,255,255,0.24)] sm:w-[254px] lg:w-[258px]"
                style={{
                  background:
                    'linear-gradient(145deg, #4b5563 0%, #1f242d 22%, #11141a 52%, #323946 80%, #181c23 100%)',
                }}
              >
                {/* Antenna line micro-details */}
                <span aria-hidden="true" className="absolute left-0 top-[56px] h-[2px] w-[2.5px] bg-slate-500/40" />
                <span aria-hidden="true" className="absolute right-0 top-[56px] h-[2px] w-[2.5px] bg-slate-500/40" />
                <span aria-hidden="true" className="absolute bottom-[56px] left-0 h-[2px] w-[2.5px] bg-slate-500/40" />
                <span aria-hidden="true" className="absolute bottom-[56px] right-0 h-[2px] w-[2.5px] bg-slate-500/40" />

                {/* Slim Inner Matte Obsidian Bezel */}
                <div className="relative rounded-[39.5px] bg-[#0b0d12] p-[5.5px] shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.12)]">
                  {/* Elongated OLED Display (~19.4:9 modern smartphone ratio) */}
                  <div className="relative flex h-[512px] flex-col overflow-hidden rounded-[34px] bg-white text-slate-900 sm:h-[526px] lg:h-[536px]">
                    {/* Subtle glass sheen across upper-left corner */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-20 rounded-[34px] bg-gradient-to-br from-white/18 via-transparent to-transparent"
                    />

                    {/* iOS-style Status Bar + Dynamic Island */}
                    <div className="relative z-10 flex h-[40px] shrink-0 items-center justify-between px-5 pt-1.5">
                      <span className="text-[11px] font-semibold tracking-[-0.01em] text-slate-900 tabular-nums">
                        9:41
                      </span>

                      {/* Dynamic Island pill with subtle camera optics */}
                      <div
                        aria-hidden="true"
                        className="absolute left-1/2 top-[9px] flex h-[21px] w-[76px] -translate-x-1/2 items-center justify-end rounded-full bg-[#090b10] px-2 shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.08)]"
                      >
                        <span className="flex h-[9px] w-[9px] items-center justify-center rounded-full bg-[#111827] ring-1 ring-[#1e293b]">
                          <span className="h-[3.5px] w-[3.5px] rounded-full bg-[#2563eb]/60" />
                        </span>
                      </div>

                      <div className="flex items-center gap-1 text-slate-900" aria-hidden="true">
                        {/* Cellular Signal Bars */}
                        <span className="flex items-end gap-[1.5px]">
                          <span className="h-[4px] w-[2px] rounded-[0.5px] bg-slate-900" />
                          <span className="h-[6px] w-[2px] rounded-[0.5px] bg-slate-900" />
                          <span className="h-[8px] w-[2px] rounded-[0.5px] bg-slate-900" />
                          <span className="h-[10px] w-[2px] rounded-[0.5px] bg-slate-900" />
                        </span>
                        <Wifi className="h-[11px] w-[11px] stroke-[2.2]" />
                        {/* Battery icon */}
                        <span className="flex items-center">
                          <span className="flex h-[9px] w-[17px] items-center rounded-[2.5px] border border-slate-900/75 p-[1.25px]">
                            <span className="h-full w-[82%] rounded-[1px] bg-slate-900" />
                          </span>
                          <span className="h-[3.5px] w-[1.5px] rounded-r-[1px] bg-slate-900/60" />
                        </span>
                      </div>
                    </div>

                    {/* Mobile App Content — CampusFix Step 1 */}
                    <div className="relative z-10 flex flex-1 flex-col px-4 pb-2 pt-2">
                      {/* App Navigation Header */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#113569]">
                          <ArrowLeft className="h-3.5 w-3.5 stroke-[2.2]" aria-hidden="true" />
                          <span>Report a problem</span>
                        </div>
                        <span className="text-[10px] font-medium text-slate-400">Cancel</span>
                      </div>

                      {/* Step Progress */}
                      <div className="mt-3.5">
                        <div className="flex items-center justify-between text-[10.5px]">
                          <span className="font-semibold text-slate-600">Step 1 of 5</span>
                          <span className="font-medium text-[#1d5cf6]">Category</span>
                        </div>
                        <div className="mt-1.5 h-[5px] w-full overflow-hidden rounded-full bg-slate-100">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 0.22 }}
                            transition={{ duration: 0.7, delay: 0.35, ease: EASE_OUT_EXPO }}
                            style={{ transformOrigin: '0% 50%' }}
                            className="h-full w-full rounded-full bg-[#1d5cf6]"
                          />
                        </div>
                      </div>

                      {/* Prompt Title */}
                      <h2 className="mt-4 text-[17px] font-bold leading-tight tracking-[-0.02em] text-slate-900">
                        What is the problem?
                      </h2>
                      <p className="mt-1 text-[11px] leading-snug text-slate-500">
                        Choose the category that fits best.
                      </p>

                      {/* 2×4 Interactive Category Grid */}
                      <div
                        className="mt-3.5 grid grid-cols-2 gap-2"
                        role="radiogroup"
                        aria-label="Preview maintenance categories"
                      >
                        {PHONE_CATEGORIES.map(({ label, icon: Icon }) => {
                          const isSelected = selectedCategory === label;
                          return (
                            <motion.button
                              key={label}
                              type="button"
                              role="radio"
                              aria-checked={isSelected}
                              whileTap={{ scale: 0.96 }}
                              onClick={() => setSelectedCategory(label)}
                              className={`relative flex flex-col items-start rounded-xl border px-2.5 py-2.5 text-left transition-colors ${
                                isSelected
                                  ? 'border-[#1d5cf6] bg-[#eff6ff] shadow-[0_1px_4px_rgba(29,92,246,0.12)]'
                                  : 'border-slate-200/90 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                              }`}
                            >
                              {isSelected && (
                                <motion.span
                                  layoutId="hero-phone-check"
                                  transition={SPRING_SNAPPY}
                                  className="absolute right-2 top-2 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#1d5cf6] text-white"
                                >
                                  <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
                                </motion.span>
                              )}
                              <span
                                className={`flex h-6 w-6 items-center justify-center rounded-lg transition-colors ${
                                  isSelected
                                    ? 'bg-[#dbeafe] text-[#1d5cf6]'
                                    : 'bg-slate-100/90 text-slate-600'
                                }`}
                              >
                                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                              </span>
                              <span
                                className={`mt-1.5 text-[10.5px] font-semibold leading-tight ${
                                  isSelected ? 'text-[#113569]' : 'text-slate-800'
                                }`}
                              >
                                {label}
                              </span>
                            </motion.button>
                          );
                        })}
                      </div>

                      {/* Pinned Bottom Action Area */}
                      <div className="mt-auto pt-3">
                        <div className="flex h-[40px] w-full items-center justify-center rounded-xl bg-[#1d5cf6] text-[12.5px] font-semibold text-white shadow-[0_4px_12px_-2px_rgba(29,92,246,0.38)]">
                          Continue
                        </div>
                        {/* Home Indicator Bar */}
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
            </motion.div>
          </motion.div>

          {/* Complementary Floating Maintenance Status Card — sits cleanly beside the smartphone on sm+, stacked neatly below on mobile */}
          <motion.div
            initial={{ opacity: 0, x: -18, y: 14 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.6, delay: 0.34, ease: EASE_OUT_EXPO }}
            className="relative z-20 mt-5 w-full max-w-[264px] sm:absolute sm:bottom-10 sm:left-0 sm:mt-0 sm:w-[214px] lg:bottom-12 lg:left-0 lg:w-[218px]"
          >
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 5.1, delay: 0.6, repeat: Infinity, ease: 'easeInOut' }}
              className="rounded-2xl border border-slate-200/90 bg-white/95 p-3.5 shadow-[0_18px_36px_-12px_rgba(15,23,42,0.22),0_4px_10px_-4px_rgba(15,23,42,0.08)] backdrop-blur-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ddd6fe] bg-[#f5f3ff] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#6d28d9]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#6d28d9]" aria-hidden="true" />
                  In progress
                </span>
                <span className="text-[10.5px] text-slate-500">Updated today</span>
              </div>

              <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.07em] text-slate-500">
                Lighting
              </p>
              <p className="mt-0.5 text-[13px] font-bold leading-snug text-slate-900">
                Flickering light in corridor
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>Building B · Level 2</span>
              </p>

              {/* Animated 5-step progress track */}
              <div className="mt-3 flex items-center gap-0.5">
                {STATUS_CARD_STEPS.map((step, idx) => (
                  <div
                    key={step.key}
                    className={`flex items-center gap-0.5 ${
                      idx < STATUS_CARD_STEPS.length - 1 ? 'flex-1' : ''
                    }`}
                  >
                    {step.done ? (
                      <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-[#1d5cf6] text-white">
                        <Check className="h-2.5 w-2.5 stroke-[2.8]" aria-hidden="true" />
                      </span>
                    ) : step.current ? (
                      <span className="h-3.5 w-3.5 shrink-0 rounded-full border-2 border-[#1d5cf6] bg-white" />
                    ) : (
                      <span className="h-3 w-3 shrink-0 rounded-full bg-slate-200" />
                    )}
                    {idx < STATUS_CARD_STEPS.length - 1 && (
                      <span className="h-[2px] flex-1 overflow-hidden rounded-full bg-slate-200">
                        {step.done && (
                          <motion.span
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{
                              duration: 0.45,
                              delay: 0.55 + idx * 0.1,
                              ease: EASE_OUT_EXPO,
                            }}
                            style={{ transformOrigin: '0% 50%' }}
                            className="block h-full w-full bg-[#1d5cf6]"
                          />
                        )}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-1.5 flex items-center justify-between text-[10px]">
                <span className="font-semibold text-[#113569]">In progress</span>
                <span className="text-slate-500 tabular-nums">Step 4 of 5</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      <p
        className={`mt-2.5 text-center text-[11px] sm:text-right ${
          embeddedOnDark ? 'text-blue-100/80' : 'text-slate-500'
        }`}
      >
        Sample report shown for illustration · Tap a category to preview
      </p>
    </div>
  );
}
