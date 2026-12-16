"use client";

import React, { createContext, useContext } from "react";
import { useAvatarControls } from "@/hooks/useAvatarControls";
import { useAvatarRotation } from "@/hooks/useAvatarRotation";
import { useSmoothScroll } from "@/components/providers/LenisProvider";

type AvatarContextValue = ReturnType<typeof useAvatarControls> &
  ReturnType<typeof useAvatarRotation>;

const AvatarContext = createContext<AvatarContextValue | null>(null);

export function AvatarProvider({ children }: { children: React.ReactNode }) {
  const { reducedMotion } = useSmoothScroll();
  const controls = useAvatarControls();
  const rotation = useAvatarRotation(!reducedMotion);

  return (
    <AvatarContext.Provider value={{ ...controls, ...rotation }}>
      {children}
    </AvatarContext.Provider>
  );
}

export function useAvatarContext() {
  const ctx = useContext(AvatarContext);
  if (!ctx) {
    throw new Error("useAvatarContext must be used inside AvatarProvider");
  }
  return ctx;
}
