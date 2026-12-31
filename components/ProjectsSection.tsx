"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS, type Project } from "@/lib/projects";
import ProjectModal from "@/components/ProjectModal";

export default function ProjectsSection() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  return (
    <section id="projects" className="bg-[#f8f9fc] py-16 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-600">
              Selected Work
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
              Featured Projects
            </h2>
          </div>
          <p className="max-w-sm text-sm text-slate-600">
            Click any project to inspect the full screenshot, engineering
            highlights, tech stack, and live website.
          </p>
        </div>

        <div className="mt-10 sm:mt-12 grid gap-6 md:grid-cols-2">
          {PROJECTS.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => setSelectedProject(project)}
              className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white text-left transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-200 hover:shadow-[0_24px_60px_rgba(15,23,42,0.1)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {/* Real Project Screenshot Preview */}
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
                <img
                  src={project.image}
                  alt={`${project.title} preview`}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />
                <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider shadow-sm backdrop-blur-md ${project.badgeColor}`}
                  >
                    {project.category}
                  </span>
                </div>
                <span className="absolute right-3.5 top-3.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-sm backdrop-blur-md transition-all duration-300 group-hover:bg-indigo-600 group-hover:text-white">
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </div>

              {/* Card Content */}
              <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div className="space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 transition-colors group-hover:text-indigo-700">
                      {project.title}
                    </h3>
                    <span className="font-mono text-[11px] text-slate-400">
                      {project.year}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-indigo-600/90">
                    {project.subtitle}
                  </p>
                  <p className="text-sm leading-relaxed text-slate-600 line-clamp-2">
                    {project.summary}
                  </p>
                </div>

                <div className="mt-5 space-y-4">
                  {/* Compact Metrics */}
                  <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-100 bg-slate-50/80 p-3">
                    {project.metrics.map((m) => (
                      <div key={m.label}>
                        <p className="text-sm font-semibold text-slate-900">
                          {m.value}
                        </p>
                        <p className="truncate text-[10px] text-slate-500">
                          {m.label}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Stack & CTA */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {project.stack.slice(0, 3).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-slate-200/80 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600"
                        >
                          {tech}
                        </span>
                      ))}
                      {project.stack.length > 3 && (
                        <span className="rounded-full border border-slate-200/80 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                          +{project.stack.length - 3}
                        </span>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-slate-900 transition-colors group-hover:text-indigo-600">
                      <span>View Details</span>
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Professional Draggable Case Study Modal */}
      <ProjectModal
        project={selectedProject}
        projects={PROJECTS}
        onClose={() => setSelectedProject(null)}
        onSelect={(p) => setSelectedProject(p)}
      />
    </section>
  );
}
