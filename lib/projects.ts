export interface Project {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  year: string;
  role: string;
  summary: string;
  /** Real project screenshot stored in /public/projects/ */
  image: string;
  highlights: string[];
  metrics: { label: string; value: string }[];
  stack: string[];
  accentGradient: string;
  badgeColor: string;
  /** Replace with your real live URL when ready */
  liveUrl: string;
  /** Replace with your real GitHub URL if public */
  repoUrl?: string;
  /**
   * Normalized scroll window [start, end] in the mobile 9:16 sequence
   * where this project card is zoomed in front of the user.
   */
  mobileScrollRange: [number, number];
}

export const PROJECTS: Project[] = [
  {
    id: "collegeforum",
    title: "CollegeForum",
    subtitle: "College search & comparison portal",
    category: "EdTech · Discovery Platform",
    year: "2025",
    role: "Full Stack Developer",
    summary:
      "A comprehensive higher-education discovery platform enabling students to search, filter, and compare NAAC-accredited colleges across India by stream, fees, placements, and verified reviews.",
    image: "/projects/collegeforum.jpg",
    highlights: [
      "Fast multi-filter search across colleges, courses, exams, and cities",
      "Side-by-side college comparison with fees, rankings, and placement data",
      "SEO-friendly Next.js pages engineered for rapid organic discovery",
      "Admin CMS for managing institutions, scholarships, and blog updates",
    ],
    metrics: [
      { value: "NAAC+", label: "Accredited Directory" },
      { value: "Fast", label: "Search & Filter UX" },
      { value: "100%", label: "Responsive Design" },
    ],
    stack: ["Next.js", "React", "Node.js", "MongoDB", "Tailwind CSS"],
    accentGradient: "from-sky-600 via-blue-600 to-indigo-700",
    badgeColor: "bg-sky-50 text-sky-700 border-sky-200/80",
    liveUrl: "https://collegeforum.in",
    mobileScrollRange: [0.57, 0.65],
  },
  {
    id: "dsom-crm",
    title: "DSOM CRM",
    subtitle: "Lead management CRM",
    category: "SaaS · Operations Platform",
    year: "2025",
    role: "Full Stack Developer",
    summary:
      "An end-to-end admissions and lead management CRM built to track 3,000+ prospective student leads across multiple sources with conversion funnels, automated follow-ups, WhatsApp workflows, and fee approvals.",
    image: "/projects/dsom-crm.jpg",
    highlights: [
      "Real-time lead pipeline with status stages (Hot, Warm, Demo, Admitted)",
      "Interactive conversion funnel, source donut charts, and trend analytics",
      "Integrated WhatsApp templates, follow-up reminders, and counsellor tracking",
      "Role-based access control for admins, managers, and admissions counsellors",
    ],
    metrics: [
      { value: "3,000+", label: "Leads Managed" },
      { value: "Live", label: "Funnel Analytics" },
      { value: "RBAC", label: "Multi-Role Security" },
    ],
    stack: ["React", "Node.js", "Express", "MongoDB", "REST APIs"],
    accentGradient: "from-indigo-600 via-violet-600 to-purple-700",
    badgeColor: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
    liveUrl: "https://dsom.in",
    mobileScrollRange: [0.66, 0.745],
  },
  {
    id: "educationmasters",
    title: "EducationMasters",
    subtitle: "Exam & education portal",
    category: "EdTech · High-Traffic Portal",
    year: "2024",
    role: "Full Stack Developer",
    summary:
      "A student-focused exam preparation and notification portal delivering live job alerts, admit cards, syllabi, MCQs, results, and mock test resources with blazing page speeds.",
    image: "/projects/educationmasters.jpg",
    highlights: [
      "Structured hubs for 1,000+ MCQs, syllabi, admit cards, and exam results",
      "Live updates ticker for real-time recruitment and exam notifications",
      "Clean mobile-first reading layout built for fast 4G student connections",
      "Scalable content architecture supporting high concurrent traffic spikes",
    ],
    metrics: [
      { value: "1,000+", label: "MCQs & Guides" },
      { value: "Live", label: "Exam Alert Ticker" },
      { value: "Mobile", label: "First Performance" },
    ],
    stack: ["Next.js", "TypeScript", "Express", "PostgreSQL", "Tailwind CSS"],
    accentGradient: "from-cyan-600 via-blue-700 to-slate-900",
    badgeColor: "bg-cyan-50 text-cyan-700 border-cyan-200/80",
    liveUrl: "https://educationmasters.in",
    mobileScrollRange: [0.80, 0.85],
  },
  {
    id: "vedantyogkulam",
    title: "VedantYogkulam",
    subtitle: "Online yoga classes website",
    category: "Wellness · Live Booking Platform",
    year: "2025",
    role: "Full Stack Developer",
    summary:
      "A serene, conversion-focused web platform for live online yoga classes featuring guided programs, free trial booking flows, direct WhatsApp/call actions, and editorial storytelling.",
    image: "/projects/vedantyogkulam.jpg",
    highlights: [
      "Frictionless free-trial booking flow designed for high mobile conversion",
      "Calm, earthy visual system balancing typography, whitespace, and imagery",
      "Quick-access contact rail (WhatsApp, phone, email) for instant inquiries",
      "Fast static rendering and optimized media for smooth loading worldwide",
    ],
    metrics: [
      { value: "1-Tap", label: "Trial Booking" },
      { value: "99%", label: "Mobile Clarity" },
      { value: "Live", label: "Guided Sessions" },
    ],
    stack: ["Next.js", "React", "Tailwind CSS", "Node.js"],
    accentGradient: "from-emerald-700 via-teal-800 to-slate-900",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    liveUrl: "https://vedantyogkulam.com",
    mobileScrollRange: [0.90, 0.97],
  },
];
