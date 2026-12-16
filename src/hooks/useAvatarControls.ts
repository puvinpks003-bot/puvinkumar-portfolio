"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type AvatarRenderMode = "avatar" | "clay" | "holo" | "mesh";

export function useAvatarControls() {
  const [mode, setMode] = useState<AvatarRenderMode>("avatar");
  const [zoomDistance, setZoomDistance] = useState(5.65);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const zoomIn = useCallback(() => {
    setZoomDistance((prev) => Math.max(3.9, Number((prev - 0.45).toFixed(2))));
  }, []);

  const zoomOut = useCallback(() => {
    setZoomDistance((prev) => Math.min(7.4, Number((prev + 0.45).toFixed(2))));
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be blocked in restricted headless frames; toggle expanded state safely
      setIsFullscreen((prev) => !prev);
    }
  }, []);

  const resetControls = useCallback(() => {
    setMode("avatar");
    setZoomDistance(5.65);
  }, []);

  return {
    mode,
    setMode,
    zoomDistance,
    zoomIn,
    zoomOut,
    isFullscreen,
    toggleFullscreen,
    resetControls,
    containerRef,
  };
}
