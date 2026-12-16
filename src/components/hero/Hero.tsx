"use client";

import dynamic from "next/dynamic";
import { Header } from "@/components/Header/Header";
import { IntroCard } from "@/components/IntroCard/IntroCard";
import { SkillsCard } from "@/components/SkillsCard/SkillsCard";
import { AchievementsCard } from "@/components/AchievementsCard/AchievementsCard";
import { FloatingTechIcons } from "@/components/FloatingTechIcons/FloatingTechIcons";
import { AvatarControls } from "@/components/AvatarControls/AvatarControls";
import { BottomNavigation } from "@/components/BottomNavigation/BottomNavigation";
import { useSmoothScroll } from "@/components/providers/LenisProvider";
import { useAvatarContext } from "@/components/providers/AvatarProvider";

const Avatar3D = dynamic(() => import("@/components/Avatar3D/Avatar3D"), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden="true"
      className="flex h-full w-full items-center justify-center"
    >
      <div className="h-64 w-64 rounded-full border border-[#006BFF]/35 bg-[#006BFF]/10 blur-2xl" />
    </div>
  ),
});

export function Hero() {
  const { reducedMotion } = useSmoothScroll();
  const {
    mode,
    zoomDistance,
    zoomIn,
    zoomOut,
    isFullscreen,
    toggleFullscreen,
    resetControls,
    containerRef,
    autoRotate,
    cameraPreset,
    toggleAutoRotate,
    stopAutoRotate,
    snapFront,
    snapBack,
    resetRotation,
  } = useAvatarContext();

  const handleResetAll = () => {
    resetControls();
    resetRotation(!reducedMotion);
  };

  return (
    <section
      id="hero"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#020817] pb-6"
    >
      {/* Cyber Navy Volumetric Lighting Backdrop */}
      <div
        aria-hidden="true"
        className="bg-editorial-grid pointer-events-none absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_76%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-[680px] w-[580px] -translate-x-1/2 bg-[radial-gradient(ellipse_at_50%_42%,rgba(0,107,255,0.34)_0%,rgba(0,207,255,0.14)_38%,transparent_72%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-8 h-[380px] w-[380px] rounded-full bg-[#006BFF]/16 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-8 bottom-12 h-[380px] w-[380px] rounded-full bg-[#7548FF]/16 blur-[130px]"
      />

      {/* Top Header integrated inside Hero view */}
      <Header />

      {/* Three-Column Futuristic Showcase */}
      <div className="relative mx-auto my-auto w-full max-w-[1380px] px-4 pt-6 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-5">
          {/* LEFT PANEL: Personal Introduction */}
          <div className="order-1 lg:col-span-4 xl:col-span-3">
            <IntroCard />
          </div>

          {/* CENTER PANEL: 3D Avatar Showcase + Floating Tech Icons + Control Bar */}
          <div
            ref={containerRef}
            className={`relative order-2 flex flex-col items-center lg:col-span-4 xl:col-span-6 ${
              isFullscreen
                ? "fixed inset-0 z-50 justify-center bg-[#020817] p-6"
                : ""
            }`}
          >
            <div
              className={`relative w-full ${
                isFullscreen
                  ? "h-[82vh] max-w-4xl"
                  : "h-[460px] sm:h-[530px] lg:h-[580px]"
              }`}
            >
              <FloatingTechIcons reducedMotion={reducedMotion} />
              <Avatar3D
                mode={mode}
                autoRotate={autoRotate}
                cameraPreset={cameraPreset}
                zoomDistance={zoomDistance}
                reducedMotion={reducedMotion}
                onUserInteract={stopAutoRotate}
              />
            </div>

            <AvatarControls
              autoRotate={autoRotate && !reducedMotion}
              onToggleAutoRotate={toggleAutoRotate}
              onFrontView={snapFront}
              onBackView={snapBack}
              onZoomIn={zoomIn}
              onZoomOut={zoomOut}
              isFullscreen={isFullscreen}
              onToggleFullscreen={toggleFullscreen}
              onReset={handleResetAll}
            />
          </div>

          {/* RIGHT PANEL: My Skills + Achievements */}
          <div className="order-3 space-y-4 lg:col-span-4 xl:col-span-3">
            <SkillsCard />
            <AchievementsCard />
          </div>
        </div>
      </div>

      {/* Bottom Futuristic Navigation Bar */}
      <BottomNavigation
        activeSection="hero"
        onCenterCubeClick={toggleAutoRotate}
      />
    </section>
  );
}
