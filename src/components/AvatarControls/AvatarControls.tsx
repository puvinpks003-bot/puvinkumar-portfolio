"use client";

import {
  ArrowLeft,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

interface AvatarControlsProps {
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
  onFrontView: () => void;
  onBackView: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onReset: () => void;
}

export function AvatarControls({
  autoRotate,
  onToggleAutoRotate,
  onFrontView,
  onBackView,
  onZoomIn,
  onZoomOut,
  isFullscreen,
  onToggleFullscreen,
  onReset,
}: AvatarControlsProps) {
  return (
    <div className="z-20 -mt-4 flex flex-wrap items-center justify-center gap-1 rounded-full border border-[#006BFF]/45 bg-[#05122a]/90 px-2.5 py-1.5 backdrop-blur-md shadow-[0_10px_36px_rgba(0,107,255,0.25)]">
      <button
        type="button"
        onClick={onToggleAutoRotate}
        aria-pressed={autoRotate}
        aria-label={autoRotate ? "Pause 360° rotation" : "Start 360° rotation"}
        className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 font-mono text-[11px] transition-all ${
          autoRotate
            ? "border border-[#00CFFF]/50 bg-[#006BFF]/30 text-white shadow-[0_0_16px_rgba(0,207,255,0.3)]"
            : "text-[#AABBD5] hover:bg-white/10 hover:text-white"
        }`}
      >
        {autoRotate ? (
          <Pause className="h-3 w-3 text-[#00CFFF]" aria-hidden="true" />
        ) : (
          <Play className="h-3 w-3 text-[#00CFFF]" aria-hidden="true" />
        )}
        <span>360°</span>
      </button>

      <span aria-hidden="true" className="h-4 w-px bg-white/15" />

      <button
        type="button"
        onClick={onFrontView}
        className="inline-flex h-8 items-center gap-1 rounded-full px-3 font-mono text-[11px] text-white transition-colors hover:bg-[#006BFF]/25"
      >
        <Play className="h-2.5 w-2.5 text-[#00CFFF]" aria-hidden="true" />
        <span>Front</span>
      </button>

      <span aria-hidden="true" className="h-4 w-px bg-white/15" />

      <button
        type="button"
        onClick={onBackView}
        className="inline-flex h-8 items-center gap-1 rounded-full px-3 font-mono text-[11px] text-white transition-colors hover:bg-[#006BFF]/25"
      >
        <ArrowLeft className="h-3 w-3 text-[#00CFFF]" aria-hidden="true" />
        <span>Back</span>
      </button>

      <span aria-hidden="true" className="h-4 w-px bg-white/15" />

      <button
        type="button"
        onClick={onZoomIn}
        aria-label="Zoom in 3D avatar"
        title="Zoom in"
        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#AABBD5] transition-colors hover:bg-[#006BFF]/25 hover:text-white"
      >
        <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onZoomOut}
        aria-label="Zoom out 3D avatar"
        title="Zoom out"
        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#AABBD5] transition-colors hover:bg-[#006BFF]/25 hover:text-white"
      >
        <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onReset}
        aria-label="Reset 3D camera view"
        title="Reset view"
        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#AABBD5] transition-colors hover:bg-[#006BFF]/25 hover:text-white"
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onToggleFullscreen}
        aria-label={isFullscreen ? "Exit fullscreen" : "Expand 3D viewer fullscreen"}
        title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#AABBD5] transition-colors hover:bg-[#006BFF]/25 hover:text-white"
      >
        {isFullscreen ? (
          <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
