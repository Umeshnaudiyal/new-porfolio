"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  X,
} from "lucide-react";
import type { Project } from "@/lib/projects";

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
  onSelect: (project: Project) => void;
  projects: Project[];
}

export default function ProjectModal({
  project,
  onClose,
  onSelect,
  projects,
}: ProjectModalProps) {
  // Drag-down-to-close state (native app bottom-sheet feel)
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const dragStartYRef = useRef<number | null>(null);
  const dragStartTimeRef = useRef<number>(0);

  const triggerClose = useCallback(() => {
    setIsClosing(true);
    setDragY(window.innerHeight);
    window.setTimeout(() => {
      setIsClosing(false);
      setDragY(0);
      setIsDragging(false);
      onClose();
    }, 220);
  }, [onClose]);

  useEffect(() => {
    if (!project) return;
    setDragY(0);
    setIsClosing(false);
    setIsDragging(false);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") triggerClose();
      if (e.key === "ArrowRight") {
        const idx = projects.findIndex((p) => p.id === project.id);
        onSelect(projects[(idx + 1) % projects.length]);
      }
      if (e.key === "ArrowLeft") {
        const idx = projects.findIndex((p) => p.id === project.id);
        onSelect(projects[(idx - 1 + projects.length) % projects.length]);
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [project, projects, onSelect, triggerClose]);

  // Pointer drag handlers for the top drag bar & image header
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Ignore clicks on buttons/links inside the header (like the X cross button)
    if ((e.target as HTMLElement).closest("button, a")) return;
    dragStartYRef.current = e.clientY;
    dragStartTimeRef.current = performance.now();
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartYRef.current === null) return;
    const deltaY = e.clientY - dragStartYRef.current;
    // Allow natural downward pull; apply subtle resistance if pulled upward
    if (deltaY > 0) {
      setDragY(deltaY);
    } else {
      setDragY(deltaY * 0.15);
    }
  };

  const handlePointerEnd = () => {
    if (dragStartYRef.current === null) return;
    const elapsed = Math.max(1, performance.now() - dragStartTimeRef.current);
    const velocity = dragY / elapsed; // px/ms

    dragStartYRef.current = null;
    setIsDragging(false);

    // Dismiss smoothly if dragged past 110px OR flicked downward briskly
    if (dragY > 110 || (dragY > 45 && velocity > 0.55)) {
      triggerClose();
    } else {
      // Elastic snap back to resting position
      setDragY(0);
    }
  };

  if (!project) return null;

  const currentIndex = projects.findIndex((p) => p.id === project.id);
  const prevProject =
    projects[(currentIndex - 1 + projects.length) % projects.length];
  const nextProject = projects[(currentIndex + 1) % projects.length];

  const backdropOpacity = isClosing
    ? 0
    : Math.max(0.15, 1 - Math.max(0, dragY) / 420);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      {/* Frosted dark backdrop (dynamically fades as you drag down) */}
      <button
        type="button"
        aria-label="Close project details"
        onClick={triggerClose}
        style={{ opacity: backdropOpacity }}
        className={`absolute inset-0 bg-slate-950/60 backdrop-blur-sm ${
          isDragging ? "" : "transition-opacity duration-200"
        }`}
      />

      {/* Draggable Sheet (app-like bottom sheet on mobile, centered card on desktop) */}
      <div
        style={{
          transform: `translate3d(0, ${dragY}px, 0)`,
        }}
        className={`relative z-10 flex max-h-[93svh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] sm:rounded-3xl bg-white shadow-[0_24px_80px_rgba(15,23,42,0.35)] ring-1 ring-slate-200/80 ${
          isDragging
            ? "transition-none"
            : "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        }`}
      >
        {/* Drag-to-close top handle & Hero Screenshot Zone */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          className="relative shrink-0 cursor-grab active:cursor-grabbing select-none touch-none bg-slate-950"
        >
          {/* Real Project Screenshot Preview */}
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-900">
            <img
              src={project.image}
              alt={`${project.title} screenshot`}
              draggable={false}
              className="h-full w-full object-cover object-top"
            />
            {/* Top gradient for handle & X button contrast + bottom scrim */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-slate-950/60 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/75 via-slate-950/25 to-transparent" />

            {/* App-like top drag handle pill */}
            <div className="pointer-events-none absolute inset-x-0 top-2.5 flex justify-center">
              <div className="h-1.5 w-12 rounded-full bg-white/80 shadow-sm backdrop-blur-md" />
            </div>

            {/* High-contrast Cross (X) Close Button */}
            <button
              type="button"
              onClick={triggerClose}
              aria-label="Close modal"
              className="absolute right-3.5 top-3.5 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/70 text-white shadow-lg ring-1 ring-white/25 backdrop-blur-md transition-all hover:bg-slate-900 hover:scale-105 active:scale-95"
            >
              <X className="h-4 w-4 stroke-[2.5]" />
            </button>

            {/* Category & Year Badges */}
            <div className="absolute bottom-3 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-white/95 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-900 shadow-sm backdrop-blur-md">
                {project.category}
              </span>
              <span className="rounded-full bg-slate-950/65 px-2.5 py-1 font-mono text-[10px] font-medium text-white ring-1 ring-white/15 backdrop-blur-md">
                {project.year}
              </span>
            </div>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6 space-y-5">
          {/* Title & Subtitle */}
          <div className="space-y-1.5">
            <h2
              id="project-modal-title"
              className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900"
            >
              {project.title}
            </h2>
            <p className="text-sm font-medium text-indigo-600">
              {project.subtitle}
            </p>
          </div>

          {/* Metrics Strip */}
          <div className="grid grid-cols-3 gap-2.5">
            {project.metrics.map((m) => (
              <div
                key={m.label}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/80 px-3 py-2.5"
              >
                <p className="text-base sm:text-lg font-semibold tracking-tight text-slate-900">
                  {m.value}
                </p>
                <p className="text-[10px] sm:text-[11px] text-slate-500">
                  {m.label}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
              Overview · {project.role}
            </p>
            <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600">
              {project.summary}
            </p>
          </div>

          <div className="space-y-2.5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
              Key Engineering Highlights
            </p>
            <ul className="space-y-2">
              {project.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-slate-700"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5 pb-1">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
              Tech Stack
            </p>
            <div className="flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-sm"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Action Footer with Prev/Next navigation */}
        <div className="shrink-0 border-t border-slate-100 bg-slate-50/90 px-5 py-3.5 pb-[max(0.9rem,env(safe-area-inset-bottom))] sm:px-7 backdrop-blur-md">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center justify-between sm:justify-start gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onSelect(prevProject)}
                  aria-label="Previous project"
                  className="inline-flex h-9 items-center gap-1 rounded-full border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 active:scale-95"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelect(nextProject)}
                  aria-label="Next project"
                  className="inline-flex h-9 items-center gap-1 rounded-full border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 active:scale-95"
                >
                  <span>Next</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <span className="font-mono text-[11px] text-slate-400">
                {currentIndex + 1} / {projects.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <a
                href="#contact"
                onClick={triggerClose}
                className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 active:scale-95"
              >
                Ask about this
              </a>
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-full bg-slate-900 px-5 py-2.5 text-xs font-medium text-white shadow-sm transition-all hover:bg-indigo-600 active:scale-95"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Visit Live Site</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
