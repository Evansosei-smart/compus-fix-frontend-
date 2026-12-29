import type { ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'motion/react';

/**
 * Shared CampusFix motion tokens — calm, responsive, compositor-only easing curves.
 * Designed for utility and clarity: fast feedback, smooth settling, zero distraction.
 */
export const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const EASE_OUT_SOFT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
  mass: 0.8,
};

export const SPRING_PANEL = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 34,
  mass: 0.9,
};

interface RevealProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  delay?: number;
  distance?: number;
  immediate?: boolean;
}

/**
 * Smooth entrance reveal. Uses whileInView by default for below-the-fold sections
 * and immediate mount animation for above-the-fold hero content.
 */
export function Reveal({
  children,
  delay = 0,
  distance = 18,
  immediate = false,
  className = '',
  ...rest
}: RevealProps) {
  if (immediate) {
    return (
      <motion.div
        initial={{ opacity: 0, y: distance }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.52, delay, ease: EASE_OUT_EXPO }}
        className={className}
        {...rest}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.5, delay, ease: EASE_OUT_EXPO }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

interface StaggerGroupProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  stagger?: number;
  delayChildren?: number;
  inView?: boolean;
}

export function StaggerGroup({
  children,
  stagger = 0.055,
  delayChildren = 0.04,
  inView = false,
  className = '',
  ...rest
}: StaggerGroupProps) {
  return (
    <motion.div
      initial="hidden"
      {...(inView
        ? { whileInView: 'visible', viewport: { once: true, amount: 0.12 } }
        : { animate: 'visible' })}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren,
          },
        },
      }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

interface StaggerItemProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  distance?: number;
}

export function StaggerItem({
  children,
  distance = 14,
  className = '',
  ...rest
}: StaggerItemProps) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: distance },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.42, ease: EASE_OUT_EXPO },
        },
      }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

interface PageTransitionProps {
  children: ReactNode;
  pageKey: string;
  className?: string;
}

/**
 * Lightweight route transition that keeps navigation snappy and never shifts layout.
 */
export function PageTransition({ children, pageKey, className = '' }: PageTransitionProps) {
  return (
    <motion.div
      key={pageKey}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface AnimatedBarProps {
  percent: number;
  className?: string;
  delay?: number;
}

/**
 * Compositor-only horizontal bar animation using scaleX (never mutates layout width).
 */
export function AnimatedBar({ percent, className = '', delay = 0 }: AnimatedBarProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <motion.div
      initial={{ scaleX: 0 }}
      animate={{ scaleX: clamped / 100 }}
      transition={{ duration: 0.65, delay, ease: EASE_OUT_EXPO }}
      style={{ transformOrigin: '0% 50%' }}
      className={`h-full w-full rounded-full ${className}`}
    />
  );
}

interface InlineAlertProps {
  children: ReactNode;
  className?: string;
  role?: 'alert' | 'status';
}

export function AnimatedInlineMessage({
  children,
  className = '',
  role = 'alert',
}: InlineAlertProps) {
  return (
    <motion.div
      role={role}
      initial={{ opacity: 0, y: -6, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -4, scale: 0.99 }}
      transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export const DROPDOWN_MOTION = {
  initial: { opacity: 0, y: -6, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -4, scale: 0.97 },
  transition: { duration: 0.16, ease: EASE_OUT_EXPO },
};

export const BACKDROP_MOTION = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.18, ease: EASE_OUT_SOFT },
};

export const MODAL_MOTION = {
  initial: { opacity: 0, y: 14, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: 10, scale: 0.97 },
  transition: { duration: 0.22, ease: EASE_OUT_EXPO },
};
