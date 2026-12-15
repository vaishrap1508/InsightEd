export interface SocialLink {
  platform: 'instagram' | 'facebook' | 'telegram' | 'linkedin' | 'github' | 'email';
  url: string;
  iconName: string;
}

export interface StudentProfile {
  id: string;
  fullName: string;
  avatarUrl: string;
  verified: boolean;
  roleTitle: string;
  email: string;
  locationOrCampus: string;
  birthDateOrCohort: string;
  joinDate: string;
  socials: SocialLink[];
}

export interface HeaderMetric {
  id: string;
  label: string;
  value: string | number;
  delta: string;
  isPositive: boolean;
}

export interface QuickMetricItem {
  id: string;
  value: string;
  label: string;
  iconType: 'calendar' | 'check' | 'clock' | 'dollar' | 'rupee' | 'activity' | 'award';
  isHighlighted?: boolean;
}

export interface ProductivityTelemetry {
  healthScorePercentage: number;
  label: string;
  periodLabel: string;
  totalSegments: number;
  activeSegments: number;
  weeklyDelta: string;
}

export interface TimeTrackingSession {
  id: string;
  title: string;
  appName: string;
  iconKey: 'bank' | 'figma' | 'code' | 'terminal';
  timeSeconds: number;
  isRunning: boolean;
  colorHex: string;
}

export interface CompetencyDistribution {
  categoryA: {
    percentage: number;
    label: string;
    subLabel: string;
    bgColor: string;
    textColor: string;
  };
  categoryB: {
    percentage: number;
    label: string;
    subLabel: string;
    bgColor: string;
    textColor: string;
  };
}

export interface CalendarEventTask {
  id: string;
  dateStr: string; // e.g. "23 Apr"
  timeStr: string; // e.g. "10:00"
  tag: string;     // e.g. "Ceo", "Figma", "Research"
  title: string;   // e.g. "One to one", "Design brainstorm"
  platformIcon?: string;
  isCompleted: boolean;
}

export interface StickyNoteInsight {
  id: string;
  variant: 'lavender' | 'mint' | 'yellow' | 'peach' | 'skyblue';
  title: string;
  content: string;
  metricBoost?: string;
  badge: string;
  targetModule: string;
  rotationDeg: number;
  pinned: boolean;
}

export interface FullDashboardData {
  profile: StudentProfile;
  headerMetrics: HeaderMetric[];
  quickMetrics: QuickMetricItem[];
  productivityTelemetry: ProductivityTelemetry;
  trackingSessions: TimeTrackingSession[];
  competencyDistribution: CompetencyDistribution;
  calendarTasks: CalendarEventTask[];
  stickyNotes: StickyNoteInsight[];
}
