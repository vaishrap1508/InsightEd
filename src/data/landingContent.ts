export interface NavLink {
  label: string;
  href: string;
}

export interface ProblemItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
}

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
  tag: string;
}

export interface HowItWorksStep {
  step: number;
  title: string;
  description: string;
  iconName: string;
}

export interface AIInsightCard {
  id: string;
  type: "academic" | "career" | "attendance";
  tag: string;
  title: string;
  message: string;
  metric: string;
  style: {
    bg: string;
    text: string;
    border: string;
    badge: string;
    dot: string;
  };
}

export interface StakeholderColumn {
  role: string;
  badge: string;
  headline: string;
  benefits: string[];
}

export interface LandingContent {
  nav: {
    brand: string;
    badge: string;
    links: NavLink[];
    loginText: string;
    loginHref: string;
    ctaText: string;
    ctaHref: string;
  };
  hero: {
    pillText: string;
    headline: string;
    subtext: string;
    getStartedText: string;
    getStartedHref: string;
    loginText: string;
    loginHref: string;
    dashboardImage: {
      src: string;
      alt: string;
    };
  };
  problems: {
    tag: string;
    headline: string;
    subtext: string;
    items: ProblemItem[];
  };
  features: {
    tag: string;
    headline: string;
    subtext: string;
    items: FeatureItem[];
  };
  howItWorks: {
    tag: string;
    headline: string;
    subtext: string;
    steps: HowItWorksStep[];
  };
  aiInsights: {
    tag: string;
    headline: string;
    subtext: string;
    items: AIInsightCard[];
  };
  forWhom: {
    tag: string;
    headline: string;
    subtext: string;
    columns: StakeholderColumn[];
  };
  cta: {
    tag: string;
    headline: string;
    subtext: string;
    buttonText: string;
    buttonHref: string;
    secondaryText: string;
    secondaryHref: string;
  };
  footer: {
    brand: string;
    description: string;
    institution: string;
    department: string;
    project: string;
    guide: string;
    team: string[];
    links: { label: string; href: string }[];
    copyright: string;
  };
}

export const LANDING_CONTENT: LandingContent = {
  nav: {
    brand: "InsightED",
    badge: "Student OS",
    links: [
      { label: "Features", href: "#features" },
      { label: "How it works", href: "#how-it-works" },
      { label: "For whom", href: "#for-whom" },
      { label: "About", href: "#about" },
    ],
    loginText: "Log in",
    loginHref: "/dashboard",
    ctaText: "Get started",
    ctaHref: "/dashboard",
  },
  hero: {
    pillText: "AI-Powered Student Success Platform",
    headline: "Your academics and career, finally in one place.",
    subtext:
      "InsightED is an AI-powered student success platform that turns your attendance, marks and skills into clear insights and personalised career guidance.",
    getStartedText: "Get started",
    getStartedHref: "/dashboard",
    loginText: "Log in",
    loginHref: "/dashboard",
    dashboardImage: {
      src: "/landing/dashboard.png",
      alt: "InsightED Student Success Platform Dashboard Mockup",
    },
  },
  problems: {
    tag: "The Challenge",
    headline: "Campus tools were built for administrators, not students.",
    subtext:
      "Navigating college shouldn't require juggling disconnected ERP portals, WhatsApp group notes, and chaotic spreadsheets.",
    items: [
      {
        id: "prob-1",
        title: "Data scattered across portals",
        description:
          "Attendance in old ERP systems, syllabus in PDFs, internal marks in Excel, and placement drives on bulletin boards.",
        iconName: "FolderSync",
      },
      {
        id: "prob-2",
        title: "No clear view of progress",
        description:
          "Students calculate safe bunks on paper napkin notes and discover CGPA declines or detention risks when it is too late.",
        iconName: "EyeOff",
      },
      {
        id: "prob-3",
        title: "Generic career advice",
        description:
          "Cookie-cutter placement guidance that ignores your actual code repositories, subject electives, and ATS resume match gaps.",
        iconName: "Compass",
      },
    ],
  },
  features: {
    tag: "Core Platform",
    headline: "Everything you need to excel in college and campus hiring",
    subtext:
      "A cohesive suite of intelligence tools designed specifically for engineering and college students.",
    items: [
      {
        id: "feat-dashboard",
        title: "Student Dashboard",
        description:
          "All-in-one command center tracking daily to-dos, attendance split, learning telemetry, and smart reminders.",
        iconName: "LayoutDashboard",
        tag: "Command Center",
      },
      {
        id: "feat-academic",
        title: "Academic Management",
        description:
          "Real-time internal marks calculation, attendance safe bunk simulator, and What-If CGPA predictor.",
        iconName: "GraduationCap",
        tag: "Intelligence",
      },
      {
        id: "feat-performance",
        title: "Performance Analytics",
        description:
          "Multi-axis skill telemetry and radar maps benchmarked against Tier-1 product tech hiring percentiles.",
        iconName: "TrendingUp",
        tag: "Radar Telemetry",
      },
      {
        id: "feat-career",
        title: "Career Intelligence",
        description:
          "Real-time ATS resume diagnostic score parser, skill gap telemetry, and dream company eligibility matrix.",
        iconName: "Briefcase",
        tag: "Placements",
      },
      {
        id: "feat-advisor",
        title: "AI Advisor",
        description:
          "Context-aware personal student copilot that plans weekly focus sprints and recommends targeted study topics.",
        iconName: "Bot",
        tag: "Autonomous Copilot",
      },
      {
        id: "feat-knowledge",
        title: "Knowledge Hub",
        description:
          "Verified lecture notes, past university exam question banks, lab manuals, and peer capstone projects.",
        iconName: "BookOpenCheck",
        tag: "Coming soon",
      },
    ],
  },
  howItWorks: {
    tag: "Workflow",
    headline: "How InsightED Works",
    subtext:
      "From fragmented college data to crystal-clear career direction in four intuitive steps.",
    steps: [
      {
        step: 1,
        title: "Sign in securely",
        description:
          "Log in with your college credentials to securely connect your branch, semester, section timetable, and courses.",
        iconName: "KeyRound",
      },
      {
        step: 2,
        title: "We analyse your academic data",
        description:
          "Our telemetry engine continuously synchronizes your attendance, internal assessments, and technical subject credits.",
        iconName: "BarChart3",
      },
      {
        step: 3,
        title: "Get AI insights and career matches",
        description:
          "Receive automated nudges on safe bunks, exam readiness forecasts, and role benchmarks for companies like Google, Stripe, and TCS.",
        iconName: "Sparkles",
      },
      {
        step: 4,
        title: "Act on your personalised plan",
        description:
          "Execute targeted study sprints, submit assignments ahead of deadlines, and walk into campus placements with total confidence.",
        iconName: "CheckCircle2",
      },
    ],
  },
  aiInsights: {
    tag: "Ambient AI Insights",
    headline: "Context-aware nudges that keep you steps ahead",
    subtext:
      "Sticky-note intelligence tiles that monitor your semester health and surface high-leverage actions.",
    items: [
      {
        id: "insight-cgpa",
        type: "academic",
        tag: "SGPA TARGET & SIMULATION",
        title: "CGPA Prediction",
        message:
          "Scoring ≥26/30 in your upcoming Neural Networks Mid-II exam will elevate your projected Semester 7 CGPA past 8.85.",
        metric: "+0.11 Projected Boost",
        style: {
          bg: "bg-[#EAE6FE]",
          text: "text-[#372A75]",
          border: "border-[#D4CCFC]",
          badge: "bg-[#372A75]/10 text-[#372A75]",
          dot: "bg-[#6C5CE7]",
        },
      },
      {
        id: "insight-career",
        type: "career",
        tag: "PLACEMENT STRATEGIST NOTE",
        title: "Placement Match",
        message:
          "Your resume format passed all 6 major applicant tracking parsers. Adding gRPC and Redis caching elevates your Stripe & Uber benchmark to 96%.",
        metric: "96% Dream Match",
        style: {
          bg: "bg-[#D4F4E2]",
          text: "text-[#174E32]",
          border: "border-[#B5ECC9]",
          badge: "bg-[#174E32]/10 text-[#174E32]",
          dot: "bg-[#10B981]",
        },
      },
      {
        id: "insight-attendance",
        type: "attendance",
        tag: "SAFE BUNK TELEMETRY",
        title: "Attendance Buffer",
        message:
          "You currently have 3 safe bunks remaining in Blockchain Technology while keeping aggregate attendance securely above the 80% threshold.",
        metric: "3 Safe Bunks Remaining",
        style: {
          bg: "bg-[#FEF0C3]",
          text: "text-[#694A08]",
          border: "border-[#FDE080]",
          badge: "bg-[#694A08]/10 text-[#694A08]",
          dot: "bg-[#F59E0B]",
        },
      },
    ],
  },
  forWhom: {
    tag: "Stakeholders",
    headline: "Built for every member of the academic community",
    subtext:
      "InsightED connects students, faculty mentors, and institutional leaders into one unified, data-driven ecosystem.",
    columns: [
      {
        role: "Students",
        badge: "Learner Centric",
        headline: "Take autonomous control of grades, attendance, and careers.",
        benefits: [
          "Attendance safe-bunk buffer calculator and What-If CGPA simulator",
          "Automated daily to-do timeline synchronized with semester exams",
          "ATS resume diagnostic parser and dream company readiness radar",
        ],
      },
      {
        role: "Faculty",
        badge: "Mentorship",
        headline: "Guide students effectively with actionable, real-time insights.",
        benefits: [
          "Automated early alerts for students falling below detention thresholds",
          "Eliminate manual spreadsheet collation for parent-teacher progress reviews",
          "Direct visibility into student capstone milestones and technical electives",
        ],
      },
      {
        role: "Administrators",
        badge: "Institutional",
        headline: "Drive institutional excellence and Tier-1 placement rates.",
        benefits: [
          "Department-wide telemetry for NAAC, NBA, and NIRF accreditation compliance",
          "Comprehensive campus placement eligibility pipelines and company matching",
          "Centralized tracking of student services, campus living, and leave requests",
        ],
      },
    ],
  },
  cta: {
    tag: "Get Started",
    headline: "Start your success journey with InsightED today.",
    subtext:
      "Join ambitious engineering students who are turning academic data into top grades and dream tech careers.",
    buttonText: "Launch Student Dashboard",
    buttonHref: "/dashboard",
    secondaryText: "Learn more",
    secondaryHref: "#features",
  },
  footer: {
    brand: "InsightED",
    description:
      "AI-Powered Student Success Platform integrating academic intelligence, skill telemetry, and career readiness for higher education.",
    institution: "Hyderabad Institute of Technology and Management (HITAM)",
    department: "Department of Computer Science & Engineering",
    project: "Major Project 2026–27",
    guide: "Mr. P. Ramesh, Assistant Professor, Dept. of CSE",
    team: [
      "Vaishnavi (23E51A05D9)",
      "Project Team Members",
    ],
    links: [
      { label: "Dashboard", href: "/dashboard" },
      { label: "Features", href: "#features" },
      { label: "How it works", href: "#how-it-works" },
      { label: "For whom", href: "#for-whom" },
      { label: "About", href: "#about" },
    ],
    copyright: "© 2026 InsightED. All rights reserved.",
  },
};

