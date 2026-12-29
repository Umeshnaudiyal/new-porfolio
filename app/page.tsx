import AnimatedHeader from "@/components/AnimatedHeader";
import ScrollSequence from "@/components/ScrollSequence";
import {
  ArrowUpRight,
  Code2,
  Database,
  Layers,
  Mail,
  Rocket,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";

const STATS = [
  { value: "10+", label: "Shipped Projects", icon: Code2 },
  { value: "1+", label: "Year Experience", icon: Rocket },
  { value: "3,000+", label: "Leads Managed", icon: Database },
  { value: "100%", label: "Project Delivery", icon: ShieldCheck },
];

const PROJECTS = [
  {
    tag: "SaaS · CRM",
    title: "PulseCRM Lead Engine",
    description:
      "End-to-end CRM platform managing 3,000+ leads with automated follow-ups, role-based dashboards, and real-time analytics pipelines.",
    stack: ["Next.js", "Node.js", "MongoDB", "Express"],
    accent: "from-indigo-500/10 via-violet-500/5 to-transparent",
    highlight: "3,000+ active leads",
  },
  {
    tag: "Full Stack · E-Commerce",
    title: "CatalogFlow Commerce",
    description:
      "High-speed storefront and inventory portal engineered with optimistic UI updates, server actions, and secure checkout orchestration.",
    stack: ["React", "TypeScript", "PostgreSQL", "Tailwind"],
    accent: "from-sky-500/10 via-indigo-500/5 to-transparent",
    highlight: "Sub-second LCP",
  },
  {
    tag: "Automation · Platform",
    title: "AddressCore Suite",
    description:
      "Smart directory and client onboarding portal with bulk validation, RESTful webhooks, and exportable compliance reports.",
    stack: ["Express", "Node.js", "React", "Redis"],
    accent: "from-violet-500/10 via-fuchsia-500/5 to-transparent",
    highlight: "99.9% uptime",
  },
];

const SKILLS = [
  {
    title: "Frontend Craft",
    icon: Layers,
    description:
      "Responsive interfaces built for clarity, smooth motion, and accessibility.",
    items: ["React 19", "Next.js App Router", "TypeScript", "Tailwind CSS"],
  },
  {
    title: "Backend Systems",
    icon: Server,
    description:
      "Reliable APIs designed for clean contracts, security, and predictable performance.",
    items: ["Node.js", "Express.js", "REST APIs", "Auth & RBAC"],
  },
  {
    title: "Data & Cloud",
    icon: Database,
    description:
      "Structured schemas, fast queries, and seamless deployment workflows.",
    items: ["MongoDB", "PostgreSQL", "Vercel", "Git & CI/CD"],
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#fefefe] text-slate-900">
      {/* Animated floating header */}
      <AnimatedHeader />

      <main>
        {/* Scroll-linked HTML Canvas Image Sequence (400vh sticky Apple-style showcase) */}
        <ScrollSequence
          folderPath="/frames"
          filePrefix="ezgif-frame-"
          extension="jpg"
          totalFrames={96}
          padLength={3}
          backgroundColor="#fefefe"
          containerHeight="400vh"
          mobileContainerHeight="180svh"
          smoothing={0.14}
        />

        {/* Editorial About + Stats Section */}
        <section
          id="about"
          className="relative border-t border-slate-100 bg-white py-16 sm:py-24 lg:py-32"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-8 sm:gap-12 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7 space-y-4 sm:space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50/70 px-3.5 py-1 text-xs font-medium text-indigo-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>About Umesh</span>
                </div>
                <h2 className="text-2xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-slate-900 leading-[1.12]">
                  Thoughtful interfaces on the outside.{" "}
                  <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                    Rock-solid systems
                  </span>{" "}
                  underneath.
                </h2>
              </div>
              <div className="lg:col-span-5">
                <p className="text-sm sm:text-base lg:text-lg leading-relaxed text-slate-600">
                  I&apos;m a full-stack developer specializing in the MERN stack
                  and Next.js. I turn complex business workflows into fast,
                  intuitive web applications that look sharp on every screen and
                  scale cleanly in production.
                </p>
              </div>
            </div>

            {/* Stats Ribbon */}
            <div className="mt-10 sm:mt-16 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {STATS.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="group rounded-2xl sm:rounded-3xl border border-slate-200/70 bg-slate-50/60 p-4 sm:p-6 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:bg-white hover:shadow-[0_12px_32px_rgba(99,102,241,0.08)]"
                  >
                    <div className="mb-3 sm:mb-4 inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl sm:rounded-2xl bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200/70 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
                      <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                      {stat.value}
                    </p>
                    <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-slate-500">
                      {stat.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Featured Projects Section */}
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
                Real-world products built for reliability, clean UX, and
                measurable business outcomes.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {PROJECTS.map((project) => (
                <article
                  key={project.title}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-200 hover:shadow-[0_20px_50px_rgba(15,23,42,0.08)]"
                >
                  <div
                    className={`pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b ${project.accent} opacity-80`}
                  />

                  <div className="relative space-y-5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-indigo-600">
                        {project.tag}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 font-mono text-[10px] font-medium text-slate-600">
                        {project.highlight}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      <h3 className="text-xl font-semibold tracking-tight text-slate-900 group-hover:text-indigo-700 transition-colors">
                        {project.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-slate-600">
                        {project.description}
                      </p>
                    </div>
                  </div>

                  <div className="relative mt-8 space-y-5">
                    <div className="flex flex-wrap gap-1.5">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5 text-sm font-medium text-slate-900 transition-colors group-hover:text-indigo-600">
                      <span>Case Study</span>
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Architecture & Skills Section */}
        <section id="skills" className="bg-white py-24 sm:py-32">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-600">
                Capabilities
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
                Built from pixel to database.
              </h2>
              <p className="text-base text-slate-600">
                Every layer engineered to work together seamlessly — fast canvas
                animations on the front, clean REST APIs and schemas behind the
                scenes.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {SKILLS.map((group) => {
                const Icon = group.icon;
                return (
                  <div
                    key={group.title}
                    className="rounded-3xl border border-slate-200/80 bg-slate-50/40 p-7 transition-colors hover:bg-white hover:border-indigo-200"
                  >
                    <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">
                      {group.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {group.description}
                    </p>
                    <ul className="mt-6 space-y-2.5 border-t border-slate-200/70 pt-5">
                      {group.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-center gap-2.5 text-sm font-medium text-slate-700"
                        >
                          <Zap className="h-3.5 w-3.5 text-indigo-500" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            {/* Code Card Accent matching the laptop screen */}
            <div className="mt-12 overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 p-6 sm:p-8 text-slate-200 shadow-2xl">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-rose-500/80" />
                  <span className="h-3 w-3 rounded-full bg-amber-400/80" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-400">
                  <Terminal className="h-3.5 w-3.5" />
                  developer.ts
                </span>
              </div>
              <pre className="overflow-x-auto font-mono text-xs sm:text-sm leading-relaxed">
                <code>
                  <span className="text-violet-400">const</span>{" "}
                  <span className="text-sky-300">developer</span> = &#123;
                  {"\n"}  name:{" "}
                  <span className="text-emerald-300">&quot;Umesh&quot;</span>,
                  {"\n"}  role:{" "}
                  <span className="text-emerald-300">
                    &quot;Full Stack Developer&quot;
                  </span>
                  ,{"\n"}  stack: [
                  <span className="text-emerald-300">&quot;MongoDB&quot;</span>,{" "}
                  <span className="text-emerald-300">&quot;Express&quot;</span>,{" "}
                  <span className="text-emerald-300">&quot;React&quot;</span>,{" "}
                  <span className="text-emerald-300">&quot;Next.js&quot;</span>,{" "}
                  <span className="text-emerald-300">&quot;Node.js&quot;</span>
                  ],{"\n"}  passion:{" "}
                  <span className="text-emerald-300">
                    &quot;Building real-world solutions&quot;
                  </span>
                  {"\n"}&#125;;
                </code>
              </pre>
            </div>
          </div>
        </section>

        {/* Contact CTA Section */}
        <section
          id="contact"
          className="border-t border-slate-100 bg-[#f8f9fc] py-24 sm:py-32"
        >
          <div className="mx-auto max-w-4xl px-6 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-medium text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse-soft" />
              Available for freelance &amp; full-time roles
            </div>

            <h2 className="mt-6 text-3xl sm:text-5xl font-semibold tracking-tight text-slate-900">
              Let&apos;s build something remarkable together.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-slate-600">
              Have a product idea, portfolio concept, or full-stack web app in
              mind? Drop a message and let&apos;s turn it into a fast,
              production-ready experience.
            </p>

            <div className="mt-8 sm:mt-9 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-4">
              <a
                href="mailto:hello@umesh.dev"
                className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-slate-900 px-7 py-3.5 text-sm font-medium text-white shadow-sm transition-all duration-300 active:scale-95 hover:bg-indigo-600 hover:shadow-lg hover:shadow-indigo-200"
              >
                <Mail className="h-4 w-4" />
                <span>Get in Touch</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
              <a
                href="#showcase"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-7 py-3.5 text-sm font-medium text-slate-800 transition-colors active:scale-95 hover:border-slate-400 hover:bg-slate-50"
              >
                Replay Showcase
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-slate-200/70 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Umesh.dev — Built with Next.js App Router &amp; HTML Canvas.</p>
          <p className="font-mono text-[11px] text-slate-400">
            Scroll-driven sequence · 60fps rAF
          </p>
        </div>
      </footer>
    </div>
  );
}

