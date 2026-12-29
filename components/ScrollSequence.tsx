"use client";

import { useEffect, useRef, useState } from "react";

interface ScrollSequenceProps {
  /** Folder in /public containing the numbered frames */
  folderPath?: string;
  /** Filename prefix before the zero-padded frame number */
  filePrefix?: string;
  /** File extension (without dot) */
  extension?: string;
  /** Total number of frames available in the folder */
  totalFrames?: number;
  /** Zero-padding width (e.g. 3 -> 001, 002 ... 096) */
  padLength?: number;
  /** Background color matching the frame edges for seamless blending */
  backgroundColor?: string;
  /**
   * Height of the tall scroll container on desktop (controls scrub speed).
   * - Larger value (e.g. "500vh" or "600vh") = MORE scroll distance = SLOWER animation
   * - Smaller value (e.g. "250vh" or "300vh") = LESS scroll distance = FASTER animation
   */
  containerHeight?: string;
  /**
   * Shorter scroll container on mobile (< 768px) so thumb-scrolling feels effortless.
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
  backgroundColor = FRAME_DEFAULT_BG,
  containerHeight = "400vh",
  mobileContainerHeight = "180svh",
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
  // Store active frame count (96 on desktop, ~49 on mobile including final frame)
  const frameCountRef = useRef(0);

  const [loadProgress, setLoadProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const prefersReduced = mediaQuery.matches;
    setReducedMotion(prefersReduced);

    // Mobile optimization: under 768px, load every 2nd frame to cut memory & bandwidth in half
    const mobileViewport = window.innerWidth < 768;
    setIsMobile(mobileViewport);

    // Build the list of frame URLs to preload
    const frameUrls: string[] = [];
    if (prefersReduced) {
      // Reduced motion: load only a single static hero frame
      frameUrls.push(
        `${folderPath}/${filePrefix}${String(1).padStart(padLength, "0")}.${extension}`
      );
    } else {
      const step = mobileViewport ? 2 : 1;
      for (let i = 1; i <= totalFrames; i += step) {
        frameUrls.push(
          `${folderPath}/${filePrefix}${String(i).padStart(padLength, "0")}.${extension}`
        );
      }
      // Ensure the final frame is always included for a clean ending state
      const lastUrl = `${folderPath}/${filePrefix}${String(totalFrames).padStart(padLength, "0")}.${extension}`;
      if (frameUrls[frameUrls.length - 1] !== lastUrl) {
        frameUrls.push(lastUrl);
      }
    }

    frameCountRef.current = frameUrls.length;
    imagesRef.current = new Array(frameUrls.length);

    let cancelled = false;
    let loadedCount = 0;

    // Preload EVERY frame before starting the animation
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
      // Release image references cleanly on unmount to free mobile RAM
      imagesRef.current = [];
    };
  }, [folderPath, filePrefix, extension, totalFrames, padLength]);

  useEffect(() => {
    if (!isReady) return;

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

      // Clear with the exact studio white of the image corners for a seamless edge
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, displayWidth, displayHeight);

      // Keep aspect ratio using a smart "contain" fit so no exploded hardware part is cropped
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const canvasAspect = displayWidth / displayHeight;

      const isMobileCanvas = displayWidth < 768;
      const fitScale = isMobileCanvas ? 1 : 0.94;
      let drawWidth: number;
      let drawHeight: number;

      if (canvasAspect > imgAspect) {
        drawHeight = displayHeight * fitScale;
        drawWidth = drawHeight * imgAspect;
      } else {
        drawWidth = displayWidth * fitScale;
        drawHeight = drawWidth / imgAspect;
      }

      const offsetX = (displayWidth - drawWidth) / 2;
      // On mobile portrait, anchor the laptop cleanly under the header
      // so the rich hero copy & CTAs fill the lower half with zero dead white space
      const offsetY = isMobileCanvas
        ? Math.max(76, (displayHeight * 0.56 - drawHeight) / 2 + 24)
        : (displayHeight - drawHeight) / 2;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
      ctx.restore();
    };

    // Track last viewport width so mobile address-bar height jitter doesn't force wasteful resets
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

      // Keep mobile flag synced on resize/orientation change
      setIsMobile(width < 768);

      // Force a crisp repaint of the current frame after resizing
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

      // Slightly snappier damping on touch/mobile screens for crisp thumb responsiveness
      const activeSmoothing = window.innerWidth < 768 ? Math.max(smoothing, 0.22) : smoothing;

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

        // Update caption overlay progress lightly (quantized to ~1% steps)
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
      // Allow mobile browser rotation layout to settle before forcing resize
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
  }, [isReady, reducedMotion, backgroundColor, smoothing]);

  // Compute soft opacity curves for the minimal editorial captions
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

  const activeHeight = reducedMotion
    ? isMobile
      ? "auto"
      : "100svh"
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
      {/* Sticky full-screen stage on all devices so there is never an empty white gap */}
      <div
        ref={stageRef}
        className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center justify-center touch-pan-y"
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
                Preloading {isMobile ? "mobile (49)" : "HD (96)"} frames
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

        {/* Subtle Hero Caption Overlay (respects iOS safe-area bottom inset) */}
        {isReady && (
          <>
            {/* Mobile Hero Copy & Actions (fills lower half of mobile viewport cleanly) */}
            <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center px-5 pb-[max(1.75rem,env(safe-area-inset-bottom))] text-center md:hidden">
              <div className="w-full max-w-sm rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-[0_8px_30px_rgba(15,23,42,0.06)] backdrop-blur-md">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-indigo-600">
                  Full Stack Developer
                </p>
                <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900">
                  Hey, I&apos;m Umesh
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Building fast, scalable MERN &amp; Next.js applications engineered for real-world impact.
                </p>

                {/* Quick stats strip */}
                <div className="mt-4 grid grid-cols-3 gap-2 border-y border-slate-100 py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">10+</p>
                    <p className="text-[10px] text-slate-500">Projects</p>
                  </div>
                  <div className="border-x border-slate-100">
                    <p className="text-sm font-semibold text-slate-900">3,000+</p>
                    <p className="text-[10px] text-slate-500">Leads</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">100%</p>
                    <p className="text-[10px] text-slate-500">Delivery</p>
                  </div>
                </div>

                {/* Primary CTAs */}
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <a
                    href="#projects"
                    className="inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-2.5 text-xs font-medium text-white transition-transform active:scale-95"
                  >
                    View Projects
                  </a>
                  <a
                    href="#contact"
                    className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 transition-transform active:scale-95"
                  >
                    Hire Me
                  </a>
                </div>

                {/* Scroll progress bar */}
                {!reducedMotion && (
                  <div className="mt-4 flex items-center gap-2.5">
                    <span className="font-mono text-[9px] uppercase tracking-widest text-slate-400">
                      Scroll
                    </span>
                    <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-600 transition-all duration-100"
                        style={{ width: `${Math.max(4, scrollProgress * 100)}%` }}
                      />
                    </div>
                    <span className="font-mono text-[9px] text-slate-500">
                      {Math.round(scrollProgress * 100)}%
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Desktop Intro overlay */}
            <div
              className="pointer-events-none hidden md:flex absolute inset-x-0 bottom-0 flex-col items-center justify-center gap-2.5 px-6 pb-10 text-center transition-opacity duration-200"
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
              className="pointer-events-none hidden md:flex absolute inset-x-0 bottom-0 flex-col items-center justify-center px-5 pb-12 text-center transition-opacity duration-200"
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
              className="pointer-events-none hidden md:flex absolute inset-x-0 bottom-0 flex-col items-center justify-center gap-2 px-5 pb-12 text-center transition-opacity duration-200"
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
              <div className="pointer-events-none absolute right-5 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-center gap-2 md:flex opacity-75">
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
    </section>
  );
}
