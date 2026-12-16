"use client";

import { useCallback, useState } from "react";

export type CameraViewTarget = "front" | "back";

export function useAvatarRotation(initialAutoRotate: boolean) {
  const [autoRotate, setAutoRotate] = useState(initialAutoRotate);
  const [cameraPreset, setCameraPreset] = useState<{
    view: CameraViewTarget;
    seq: number;
  }>({ view: "front", seq: 0 });

  const toggleAutoRotate = useCallback(() => {
    setAutoRotate((prev) => !prev);
  }, []);

  const stopAutoRotate = useCallback(() => {
    setAutoRotate(false);
  }, []);

  const snapFront = useCallback(() => {
    setAutoRotate(false);
    setCameraPreset((prev) => ({ view: "front", seq: prev.seq + 1 }));
  }, []);

  const snapBack = useCallback(() => {
    setAutoRotate(false);
    setCameraPreset((prev) => ({ view: "back", seq: prev.seq + 1 }));
  }, []);

  const resetRotation = useCallback((defaultAuto: boolean) => {
    setAutoRotate(defaultAuto);
    setCameraPreset((prev) => ({ view: "front", seq: prev.seq + 1 }));
  }, []);

  return {
    autoRotate,
    cameraPreset,
    toggleAutoRotate,
    stopAutoRotate,
    snapFront,
    snapBack,
    resetRotation,
  };
}
