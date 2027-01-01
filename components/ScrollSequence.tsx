"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS, type Project } from "@/lib/projects";
import ProjectModal from "@/components/ProjectModal";

interface ScrollSequenceProps {
  /** Folder in /public containing desktop 16:9 frames */
  folderPath?: string;
  /** Desktop filename prefix before zero-padded frame number */
  filePrefix?: string;
  /** Desktop file extension (without dot) */
  extension?: string;
  /** Total number of desktop frames available in folderPath */
  totalFrames?: number;
  /** Desktop zero-padding width (e.g. 3 -> 001 ... 096) */
  padLength?: number;

  /** Folder in /public containing dedicated mobile 9:16 portrait frames */
  mobileFolderPath?: string;
  /** Mobile filename prefix before zero-padded frame number */
  mobileFilePrefix?: string;
  /** Mobile file extension (without dot) */
  mobileExtension?: string;
  /** First mobile frame index to start from (skips blank white intro frames) */
  mobileStartFrame?: number;
  /** Last unique mobile frame index to use (skips duplicate static tail) */
  mobileTotalFrames?: number;
  /** Mobile zero-padding width (e.g. 4 -> 0001 ... 0535) */
  mobilePadLength?: number;
  /**
   * Step interval for sampling mobile frames:
   * - 5 = ~108 frames (~3.5 MB) — fast loading & buttery smooth
   * - 4 = ~135 frames (~4.4 MB) — extra smooth on fast connections
   * - 3 = ~179 frames (~5.9 MB) — ultra dense
   */
  mobileFrameStep?: number;

  /** Background color matching frame edges for seamless blending */
  backgroundColor?: string;
  /**
   * Height of the tall scroll container on desktop (controls scrub speed).
   * - Larger value (e.g. "500vh" or "600vh") = MORE scroll distance = SLOWER animation
   * - Smaller value (e.g. "250vh" or "300vh") = LESS scroll distance = FASTER animation
   */
  containerHeight?: string;
  /**
   * Height of the tall scroll container on mobile (< 768px).
   * Sized generously so every scene in the 9:16 story plays smoothly.
   */
  mobileContainerHeight?: string;
  /**
   * Smoothing factor for requestAnimationFrame damping (0 < smoothing <= 1).
   * - Lower value (e.g. 0.08) = silkier, heavier inertia
   * - Higher value (e.g. 0.25 or 1) = snappier, closer to 1:1 scroll
   */
  smoothing?: number;
}

const FRAME_DEFAULT_BG = "#fefefe";

export default function ScrollSequence({
  folderPath = "/frames",
  filePrefix = "ezgif-frame-",
  extension = "jpg",
  totalFrames = 96,
  padLength = 3,
  mobileFolderPath = "/frames-mobile",
  mobileFilePrefix = "frame_",
  mobileExtension = "webp",
  mobileStartFrame = 30,
  mobileTotalFrames = 535,
  mobilePadLength = 4,
  mobileFrameStep = 5,
  backgroundColor = FRAME_DEFAULT_BG,
  containerHeight = "400vh",
  mobileContainerHeight = "620svh",
  smoothing = 0.14,
}: ScrollSequenceProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Preloaded HTMLImageElement cache (never rendered as <img> tags)
  const imagesRef = useRef<HTMLImageElement[]>([]);
  // Current smoothed frame index (float) and target frame index from scroll (float)
  const currentFrameRef = useRef(0);
  const targetFrameRef = useRef(0);
  // Last integer frame actually painted to the canvas (prevents redundant repaints)
  const lastRenderedFrameRef = useRef(-1);
  // Track requestAnimationFrame loop ID for clean teardown
  const rafIdRef = useRef<number | null>(null);
  // Store active loaded frame count
  const frameCountRef = useRef(0);

  const [loadProgress, setLoadProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  // Initialize as null so we detect the exact viewport before preloading a single byte
  const [isMobile, setIsMobile] = useState<boolean | null>(null);
  const [activeModalProject, setActiveModalProject] = useState<Project | null>(null);

  // Detect mobile (< 768px) & reduced motion, and react cleanly if viewport crosses 768px
  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    setIsMobile(mobileQuery.matches);
    setReducedMotion(motionQuery.matches);

    const onMobileChange = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches);
    };
    const onMotionChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };

    mobileQuery.addEventListener("change", onMobileChange);
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      mobileQuery.removeEventListener("change", onMobileChange);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  // Preload ONLY the matching sequence (mobile 9:16 WebP OR desktop 16:9 JPG)
  useEffect(() => {
    if (isMobile === null) return;

    setIsReady(false);
    setLoadProgress(0);
    lastRenderedFrameRef.current = -1;

    const activeFolder = isMobile ? mobileFolderPath : folderPath;
    const activePrefix = isMobile ? mobileFilePrefix : filePrefix;
    const activeExt = isMobile ? mobileExtension : extension;
    const activeStart = isMobile ? Math.max(1, mobileStartFrame) : 1;
    const activeTotal = isMobile ? mobileTotalFrames : totalFrames;
    const activePad = isMobile ? mobilePadLength : padLength;
    const activeStep = isMobile ? Math.max(1, mobileFrameStep) : 1;

    const makeUrl = (frameNumber: number) =>
      `${activeFolder}/${activePrefix}${String(frameNumber).padStart(activePad, "0")}.${activeExt}`;

    // Build list of frame URLs to preload
    const frameUrls: string[] = [];
    if (reducedMotion) {
      // Reduced motion: load only a single static hero frame
      frameUrls.push(makeUrl(activeStart));
    } else {
      for (let i = activeStart; i <= activeTotal; i += activeStep) {
        frameUrls.push(makeUrl(i));
      }
      // Guarantee the final frame (ending CTA on mobile / full exploded view on desktop) is included
      const lastUrl = makeUrl(activeTotal);
      if (frameUrls[frameUrls.length - 1] !== lastUrl) {
        frameUrls.push(lastUrl);
      }
    }

    frameCountRef.current = frameUrls.length;
    imagesRef.current = new Array(frameUrls.length);

    let cancelled = false;
    let loadedCount = 0;

    // Preload in parallel so every frame is ready before the animation starts
    const preloadPromises = frameUrls.map(
      (url, idx) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.decoding = "async";
          img.onload = () => {
            if (cancelled) return resolve();
            imagesRef.current[idx] = img;
            loadedCount += 1;
            setLoadProgress(Math.round((loadedCount / frameUrls.length) * 100));
            resolve();
          };
          img.onerror = () => {
            if (cancelled) return resolve();
            loadedCount += 1;
            setLoadProgress(Math.round((loadedCount / frameUrls.length) * 100));
            resolve();
          };
          img.src = url;
        })
    );

    Promise.all(preloadPromises).then(() => {
      if (cancelled) return;
      setIsReady(true);
    });

    return () => {
      cancelled = true;
      // Release image references cleanly when switching sequences or unmounting
      imagesRef.current = [];
    };
  }, [
    isMobile,
    reducedMotion,
    folderPath,
    filePrefix,
    extension,
    totalFrames,
    padLength,
    mobileFolderPath,
    mobileFilePrefix,
    mobileExtension,
    mobileStartFrame,
    mobileTotalFrames,
    mobilePadLength,
    mobileFrameStep,
  ]);

  // Canvas drawing, resize handling & scroll-linked rAF loop
  useEffect(() => {
    if (!isReady || isMobile === null) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    // Cap DPR slightly lower on mobile (<768px) to keep 60fps smooth on mobile GPUs
    const getDpr = () => {
      const mobile = window.innerWidth < 768;
      return Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
    };

    // Draw a specific frame onto the canvas while preserving its natural aspect ratio
    const drawFrame = (index: number) => {
      const images = imagesRef.current;
      const img = images[index] ?? images.find(Boolean);
      if (!img || !img.complete || img.naturalWidth === 0) return;

      const dpr = getDpr();
      const displayWidth = canvas.width / dpr;
      const displayHeight = canvas.height / dpr;

      // Clear with the exact studio white of the frame corners for a seamless edge
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, displayWidth, displayHeight);

      // Preserve aspect ratio & reserve clean top space under the mobile floating header
      // so baked-in headlines ("Hey, I'm Umesh", "Featured projects", etc.) NEVER hide under it.
      const mobileTopInset = isMobile ? 64 : 0;
      const mobileBottomInset = isMobile ? 16 : 0;
      const availableHeight = Math.max(
        1,
        displayHeight - mobileTopInset - mobileBottomInset
      );

      const imgAspect = img.naturalWidth / img.naturalHeight;
      const canvasAspect = displayWidth / availableHeight;
      const fitScale = isMobile ? 1 : 0.94;

      let drawWidth: number;
      let drawHeight: number;

      if (canvasAspect > imgAspect) {
        drawHeight = availableHeight * fitScale;
        drawWidth = drawHeight * imgAspect;
      } else {
        drawWidth = displayWidth * fitScale;
        drawHeight = drawWidth / imgAspect;
      }

      const offsetX = (displayWidth - drawWidth) / 2;
      const offsetY = isMobile
        ? mobileTopInset + (availableHeight - drawHeight) / 2
        : (displayHeight - drawHeight) / 2;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
      ctx.restore();
    };

    // Track last viewport size so mobile URL-bar height jitter doesn't trigger wasteful resets
    let lastResizeWidth = 0;
    let lastResizeHeight = 0;

    // Resize canvas cleanly to match the sticky viewport and DPR
    const resizeCanvas = (force = false) => {
      const parent = canvas.parentElement;
      if (!parent) return;

      const width = parent.clientWidth;
      const height = parent.clientHeight;

      // On mobile browsers, ignore tiny URL-bar show/hide height fluctuations when width is unchanged
      if (
        !force &&
        width === lastResizeWidth &&
        Math.abs(height - lastResizeHeight) < 80
      ) {
        return;
      }

      lastResizeWidth = width;
      lastResizeHeight = height;

      const dpr = getDpr();
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));

      const frameToDraw = reducedMotion
        ? 0
        : Math.max(
            0,
            Math.min(
              frameCountRef.current - 1,
              Math.round(currentFrameRef.current)
            )
          );
      lastRenderedFrameRef.current = frameToDraw;
      drawFrame(frameToDraw);
    };

    // Initial sizing & first paint
    resizeCanvas(true);

    // If user prefers reduced motion, keep a single static frame and skip scroll animation
    if (reducedMotion) {
      const onResize = () => resizeCanvas(false);
      const onOrientation = () => resizeCanvas(true);
      window.addEventListener("resize", onResize, { passive: true });
      window.addEventListener("orientationchange", onOrientation, {
        passive: true,
      });
      return () => {
        window.removeEventListener("resize", onResize);
        window.removeEventListener("orientationchange", onOrientation);
      };
    }

    // --- SCROLL-TO-FRAME MAPPING ---
    // Compute how far the user has scrolled through this tall container (0 -> 1),
    // then map that normalized progress directly to a frame index (0 -> lastIndex).
    const updateTargetFromScroll = () => {
      const rect = container.getBoundingClientRect();
      const stageHeight = stageRef.current?.offsetHeight ?? window.innerHeight;
      // Total scrollable distance inside this section before it unsticks
      const scrollableDistance = Math.max(
        1,
        container.offsetHeight - stageHeight
      );
      // Pixels scrolled past the top of the container, clamped to [0, scrollableDistance]
      const scrolled = Math.max(0, Math.min(scrollableDistance, -rect.top));
      // Normalized progress: 0.0 at top of section, 1.0 at bottom of section
      const progress = scrolled / scrollableDistance;

      const maxFrameIndex = Math.max(0, frameCountRef.current - 1);
      targetFrameRef.current = progress * maxFrameIndex;
    };

    // Sync initial frame in case the user reloads partway down the page
    updateTargetFromScroll();
    currentFrameRef.current = targetFrameRef.current;
    const initialIndex = Math.round(currentFrameRef.current);
    lastRenderedFrameRef.current = initialIndex;
    drawFrame(initialIndex);

    // Track last progress bucket so React overlay state updates minimally
    let lastOverlayProgress = -1;

    // --- requestAnimationFrame RENDER LOOP ---
    // Decoupled from the scroll event: smoothly eases currentFrame toward targetFrame,
    // and ONLY repaints the canvas when the rounded integer frame index actually changes.
    const renderLoop = () => {
      const target = targetFrameRef.current;
      const current = currentFrameRef.current;
      const diff = target - current;

      // Smooth, weighted damping on mobile so scenes glide gently without rushing past cards
      const activeSmoothing = isMobile ? Math.min(smoothing, 0.12) : smoothing;

      // Apply silky exponential damping; snap cleanly when within 0.01 frames
      if (Math.abs(diff) > 0.01) {
        currentFrameRef.current = current + diff * activeSmoothing;
      } else {
        currentFrameRef.current = target;
      }

      const maxFrameIndex = Math.max(0, frameCountRef.current - 1);
      const nextFrameIndex = Math.max(
        0,
        Math.min(maxFrameIndex, Math.round(currentFrameRef.current))
      );

      // Only repaint when the frame index actually changes
      if (nextFrameIndex !== lastRenderedFrameRef.current) {
        lastRenderedFrameRef.current = nextFrameIndex;
        drawFrame(nextFrameIndex);

        // Update minimal progress state (quantized to ~1% steps)
        const normalized =
          maxFrameIndex > 0 ? nextFrameIndex / maxFrameIndex : 0;
        const bucket = Math.round(normalized * 100);
        if (bucket !== lastOverlayProgress) {
          lastOverlayProgress = bucket;
          setScrollProgress(normalized);
        }
      }

      rafIdRef.current = window.requestAnimationFrame(renderLoop);
    };

    const onResize = () => resizeCanvas(false);
    const onOrientationChange = () => {
      window.setTimeout(() => resizeCanvas(true), 120);
    };

    // Scroll listener ONLY updates the target index — never draws directly
    window.addEventListener("scroll", updateTargetFromScroll, {
      passive: true,
    });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("orientationchange", onOrientationChange, {
      passive: true,
    });
    rafIdRef.current = window.requestAnimationFrame(renderLoop);

    return () => {
      window.removeEventListener("scroll", updateTargetFromScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onOrientationChange);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [isReady, isMobile, reducedMotion, backgroundColor, smoothing]);

  // Desktop caption opacity curves (mobile frames already contain their own designed typography)
  const introOpacity = reducedMotion
    ? 1
    : Math.max(0, Math.min(1, 1 - (scrollProgress - 0.12) / 0.14));
  const midOpacity = reducedMotion
    ? 0
    : scrollProgress > 0.28 && scrollProgress < 0.66
      ? Math.sin(((scrollProgress - 0.28) / 0.38) * Math.PI)
      : 0;
  const endOpacity = reducedMotion
    ? 0
    : Math.max(0, Math.min(1, (scrollProgress - 0.72) / 0.16));

  // Mobile swipe cue fades out cleanly as soon as the user begins scrolling
  const mobileCueOpacity = reducedMotion
    ? 0
    : Math.max(0, Math.min(1, 1 - scrollProgress / 0.08));

  // Find which featured project is currently zoomed in during the mobile scroll story
  const activeMobileProject =
    !reducedMotion && isMobile
      ? PROJECTS.find(
          (p) =>
            scrollProgress >= p.mobileScrollRange[0] &&
            scrollProgress <= p.mobileScrollRange[1]
        ) ?? null
      : null;

  // Detect the stacked 4-card "Featured projects — Real products" overview screen
  const isMobileStackScreen =
    !reducedMotion &&
    isMobile &&
    scrollProgress >= 0.305 &&
    scrollProgress <= 0.385;

  const activeHeight = reducedMotion
    ? "100svh"
    : isMobile
      ? mobileContainerHeight
      : containerHeight;

  return (
    <section
      ref={containerRef}
      id="showcase"
      style={{
        height: activeHeight,
        backgroundColor,
      }}
      className="relative w-full"
      aria-label="Interactive scroll-linked product showcase"
    >
      {/* Sticky full-screen stage (100dvh locks tightly to mobile viewport with zero extra bottom gap) */}
      <div
        ref={stageRef}
        className="sticky top-0 h-[100dvh] w-full overflow-hidden flex items-center justify-center touch-pan-y"
        style={{ backgroundColor }}
      >
        {/* Main HTML Canvas — all frames are painted here, zero <img> tags */}
        <canvas
          ref={canvasRef}
          className={`block h-full w-full will-change-transform transition-opacity duration-700 ease-out ${
            isReady ? "opacity-100" : "opacity-0"
          }`}
          style={{ transform: "translateZ(0)" }}
        />

        {/* Minimal Loading State — visible until every frame finishes preloading */}
        <div
          className={`absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#fefefe] transition-opacity duration-500 ${
            isReady ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
          aria-live="polite"
        >
          <div className="flex flex-col items-center gap-5 px-6 text-center">
            <div className="relative flex h-12 w-12 items-center justify-center">
              <span className="absolute inset-0 rounded-full border border-indigo-200 animate-pulse-soft" />
              <span className="font-mono text-xs font-semibold text-indigo-600">
                {loadProgress}%
              </span>
            </div>
            <div className="space-y-1.5">
              <p className="text-sm font-medium tracking-tight text-slate-900">
                Preparing experience
              </p>
              <p className="font-mono text-[11px] text-slate-400">
                {isMobile === null
                  ? "Detecting screen"
                  : isMobile
                    ? `Loading mobile sequence`
                    : `Loading HD sequence`}
              </p>
            </div>
            <div className="h-[2px] w-44 sm:w-48 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-600 transition-all duration-150 ease-out"
                style={{ width: `${loadProgress}%` }}
              />
            </div>
          </div>
        </div>

        {isReady && isMobile && (
          <>
            {/* Interactive clickable zones for the stacked 4-card "Featured projects" screen */}
            {isMobileStackScreen && (
              <>
                <div className="pointer-events-none absolute inset-x-0 top-[64px] bottom-[16px] z-10 flex items-center justify-center">
                  <div className="relative h-full max-w-full aspect-[9/16]">
                    {[
                      { id: "collegeforum", top: "17.5%" },
                      { id: "dsom-crm", top: "32.8%" },
                      { id: "educationmasters", top: "48%" },
                      { id: "vedantyogkulam", top: "63.2%" },
                    ].map(({ id, top }) => {
                      const proj = PROJECTS.find((p) => p.id === id);
                      if (!proj) return null;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setActiveModalProject(proj)}
                          aria-label={`View ${proj.title} details`}
                          style={{
                            top,
                            height: "14.5%",
                            left: "18%",
                            width: "64%",
                          }}
                          className="pointer-events-auto absolute cursor-pointer rounded-2xl bg-transparent transition-all active:scale-[0.98] active:bg-indigo-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Subtle hint pill letting visitors know all 4 cards are tappable */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center px-5 pb-[max(2.25rem,env(safe-area-inset-bottom))]">
                  <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/90 px-4 py-2 text-[11px] font-medium text-slate-700 shadow-sm backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse-soft" />
                    <span>Tap any project to explore</span>
                  </div>
                </div>
              </>
            )}

            {/* Interactive clickable hotspot + sleek action pill when a project card is zoomed */}
            {activeMobileProject && (
              <>
                {/* Invisible hit zone directly over the zoomed project card */}
                <button
                  type="button"
                  onClick={() => setActiveModalProject(activeMobileProject)}
                  aria-label={`View ${activeMobileProject.title} case study`}
                  className="absolute inset-x-[4%] top-[30%] bottom-[26%] z-10 cursor-pointer rounded-3xl bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                />

                {/* Crisp floating action pill directly beneath the zoomed project card */}
                <div className="absolute inset-x-0 bottom-0 z-20 flex justify-center px-5 pb-[max(2.25rem,env(safe-area-inset-bottom))]">
                  <button
                    type="button"
                    onClick={() => setActiveModalProject(activeMobileProject)}
                    className="group inline-flex items-center gap-2.5 rounded-full bg-slate-900/95 px-5 py-3 text-xs font-medium text-white shadow-[0_12px_32px_rgba(15,23,42,0.35)] ring-1 ring-white/15 backdrop-blur-md transition-all active:scale-95 hover:bg-indigo-600"
                  >
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse-soft" />
                    <span>Explore {activeMobileProject.title}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </button>
                </div>
              </>
            )}

            {/* Minimal Swipe Cue — fades away immediately on scroll so mobile artwork stays unobstructed */}
            {!reducedMotion && (
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-1 pb-[max(1.5rem,env(safe-area-inset-bottom))] transition-opacity duration-200"
                style={{ opacity: mobileCueOpacity }}
              >
                <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/90 px-3.5 py-1.5 shadow-sm backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse-soft" />
                  <span className="font-mono text-[10px] font-medium uppercase tracking-widest text-slate-600">
                    Scroll to explore
                  </span>
                </div>
              </div>
            )}

            {/* Razor-thin bottom safe-area scroll progress bar */}
            {!reducedMotion && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center pb-[max(0.45rem,env(safe-area-inset-bottom))]">
                <div className="h-[3px] w-24 overflow-hidden rounded-full bg-slate-200/70 backdrop-blur-sm">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-600 transition-all duration-100"
                    style={{ width: `${Math.max(4, scrollProgress * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </>
        )}

        {isReady && isMobile === false && (
          <>
            {/* Desktop Intro overlay */}
            <div
              className="pointer-events-none flex absolute inset-x-0 bottom-0 flex-col items-center justify-center gap-2.5 px-6 pb-10 text-center transition-opacity duration-200"
              style={{ opacity: introOpacity }}
            >
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-indigo-600/90">
                Full Stack Engineering
              </p>
              <h1 className="text-xl font-semibold tracking-tight text-slate-900">
                Scroll to look inside the stack
              </h1>
              {!reducedMotion && (
                <div className="flex flex-col items-center gap-1 pt-0.5 animate-float-cue">
                  <div className="h-5 w-[1px] bg-gradient-to-b from-slate-300 to-indigo-500" />
                  <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                    Scroll
                  </span>
                </div>
              )}
            </div>

            {/* Desktop Mid-sequence exploded view overlay */}
            <div
              className="pointer-events-none flex absolute inset-x-0 bottom-0 flex-col items-center justify-center px-5 pb-12 text-center transition-opacity duration-200"
              style={{
                opacity: midOpacity,
                transform: `translateY(${(1 - midOpacity) * 10}px)`,
              }}
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/90 px-4 py-2 shadow-sm backdrop-blur-md">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                <span className="text-sm font-medium text-slate-800">
                  Precision UI · Scalable APIs · Clean Architecture
                </span>
              </div>
            </div>

            {/* Desktop End-sequence fully exploded overlay */}
            <div
              className="pointer-events-none flex absolute inset-x-0 bottom-0 flex-col items-center justify-center gap-2 px-5 pb-12 text-center transition-opacity duration-200"
              style={{
                opacity: endOpacity,
                transform: `translateY(${(1 - endOpacity) * 10}px)`,
              }}
            >
              <div className="inline-flex items-center gap-3 rounded-full border border-indigo-100 bg-white/90 px-5 py-2.5 shadow-sm backdrop-blur-md">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                  MERN Stack
                </span>
                <span className="h-3 w-[1px] bg-slate-200" />
                <span className="text-sm font-medium text-slate-900">
                  Engineered for real-world delivery
                </span>
              </div>
            </div>

            {/* Desktop Frame Progress Rail on right edge */}
            {!reducedMotion && (
              <div className="pointer-events-none absolute right-5 top-1/2 z-10 flex -translate-y-1/2 flex-col items-center gap-2 opacity-75">
                <span className="font-mono text-[10px] text-slate-400">
                  {String(Math.round(scrollProgress * totalFrames)).padStart(
                    2,
                    "0"
                  )}
                </span>
                <div className="h-20 w-[2px] overflow-hidden rounded-full bg-slate-200/80">
                  <div
                    className="w-full rounded-full bg-gradient-to-b from-indigo-500 to-violet-600 transition-all duration-100"
                    style={{ height: `${Math.max(4, scrollProgress * 100)}%` }}
                  />
                </div>
                <span className="font-mono text-[10px] text-slate-400">
                  {totalFrames}
                </span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Professional Case Study Modal opened by tapping any zoomed mobile project card */}
      <ProjectModal
        project={activeModalProject}
        projects={PROJECTS}
        onClose={() => setActiveModalProject(null)}
        onSelect={(p) => setActiveModalProject(p)}
      />
    </section>
  );
}
