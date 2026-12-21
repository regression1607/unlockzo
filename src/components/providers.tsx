"use client";

import { ReactLenis } from "lenis/react";
import { MotionConfig } from "motion/react";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ ease: [0.16, 1, 0.3, 1], duration: 0.8 }}
    >
      <ReactLenis root options={{ lerp: 0.11, wheelMultiplier: 1 }} />
      {children}
    </MotionConfig>
  );
}
