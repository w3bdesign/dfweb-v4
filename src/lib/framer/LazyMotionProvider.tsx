"use client";

import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import { ReactNode } from "react";

interface LazyMotionProviderProps {
  children: ReactNode;
}

/**
 * Loads Motion's animation features and applies the user's reduced-motion
 * setting. With "user", Motion skips transform and layout animations when
 * prefers-reduced-motion is set, and keeps opacity fades.
 */
const LazyMotionProvider = ({ children }: LazyMotionProviderProps) => {
  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
};

export default LazyMotionProvider;
