/**
 * Student Domain Types for InsightED
 * Matches the FastAPI database models and API schemas.
 */

export interface StudentProfile {
  id: string;
  name: string;
  rollNo: string;
  branch: string;
  year: number;
  semester: number;
  section: string;
  email: string;
  mentorName: string;
  avatarUrl: string | null;
  isOnline: boolean;
  /** The student hasn't filled in the first-time setup form yet. */
  needsSetup?: boolean;
  batchYear?: number | null;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
  leetcodeUrl?: string | null;
}

export interface AcademicSummary {
  cgpa: number;
  attendancePercent: number;
  hasAttendanceData?: boolean;
  activeBacklogs: number;
  creditsEarned: number;
  totalCredits: number;
  assignmentsSubmitted: number;
  assignmentsPending: number;
  certificationsCount: number;
  weeklyStudyHours: number;
  hasAcademicData?: boolean;
  priorCredits?: number;
  priorCgpa?: number;
}

export interface HeaderStats {
  classesToday: number;
  assignmentsDue: number;
  daysToNextExam: number | string;
}

export interface AttendanceSplit {
  theoryPercent: number;
  labPercent: number;
}

export interface WeeklyActivity {
  percent: number;
  hours: number;
  targetHours: number;
}

export type CalendarEventType =
  | "class"
  | "assignment"
  | "exam"
  | "placement"
  | "event";

export interface CalendarEvent {
  id: string;
  date: string; // ISO date format "YYYY-MM-DD" (e.g., "2026-11-10")
  time: string; // e.g. "09:30 AM" or "14:00"
  title: string;
  type: CalendarEventType;
  subjectOrSource: string;
  done: boolean;
}

export type InsightType = "academic" | "career" | "attendance";

export interface Insight {
  id: string;
  type: InsightType;
  tag: string;
  title: string;
  message: string;
  metric: string;
  module: string;
}

export interface SubjectCourse {
  code: string;
  name: string;
  credits: number;
  facultyName: string;
  attendancePercent: number;
  attendedClasses: number;
  totalClasses: number;
  /** Average mid marks, or null when none are entered yet. */
  currentInternalMarks: number | null;
  maxInternalMarks: number;
  safeBunkCount?: number;
  gradePoint?: number | null;
  syllabusCovered?: number;
}

export interface RiskReason {
  feature: string;
  impact: number;
  message: string;
}

export interface RiskPredictionResponse {
  status: "ok" | "insufficient_data";
  model_version?: string;
  predicted_grade_band?: string;
  risk_level?: "low" | "medium" | "high";
  risk_probability?: number;
  top_reasons?: RiskReason[];
  created_at?: string;
}

export interface ResumeSubScores {
  keyword_relevance: number;
  quantified_impact: number;
  structure_length: number;
  profile_links: number;
}

export interface ExtractedSkill {
  skill_id: number;
  name: string;
  proficiency: number;
  source: string;
}

export interface ResumeAnalysis {
  id: number;
  filename: string;
  uploaded_at: string | null;
  ats_score: number;
  sub_scores: ResumeSubScores;
  word_count: number;
  sections_found: number;
  matched_keywords: string[];
  missing_keywords: string[];
  target_role_id: number | null;
  target_role_title: string | null;
  target_role_explicit: boolean;
  extracted_skills: ExtractedSkill[];
}

export interface LatestResumeResponse {
  has_resume: boolean;
  resume: ResumeAnalysis | null;
}

export interface CompanyDrive {
  id: number;
  company: string;
  role: string;
  packageLpa: number | null;
  minCgpa: number;
  maxBacklogs: number;
  /** YYYY-MM-DD */
  driveDate: string;
}

export interface StudentDrive extends CompanyDrive {
  status: "eligible" | "backlogs" | "cgpa" | "pending";
}

export interface CareerRoleItem {
  id: number;
  title: string;
  description: string | null;
  min_cgpa: number | null;
}

export interface MissingSkillGap {
  skill_id: number;
  name: string;
  weight: number;
  required_level: number;
  current_level: number;
  gap: number;
}

export interface RecommendedRoleItem {
  role_id: number;
  title: string;
  description: string | null;
  min_cgpa: number | null;
  match_score: number;
  match_pct: number;
  cosine_similarity: number;
  coverage: number;
  missing_skills: MissingSkillGap[];
}

export interface CareerRecommendationsResponse {
  has_resume: boolean;
  has_skills: boolean;
  target_role: { id: number; title: string; is_explicit: boolean } | null;
  recommendations: RecommendedRoleItem[];
}

export interface SkillRadarAxis {
  skill_id: number;
  skill: string;
  current_level: number;
  required_level: number;
  weight: number;
  gap: number;
}

export interface SkillRadarResponse {
  has_skills: boolean;
  has_resume: boolean;
  target_role: { id: number; title: string; is_explicit: boolean } | null;
  role_match_pct: number;
  coverage_pct?: number;
  axes: SkillRadarAxis[];
  gaps: SkillRadarAxis[];
}

export interface StudentSettings {
  id: number;
  full_name: string;
  email: string;
  role: string;
  roll_no?: string | null;
  branch?: string | null;
  section?: string | null;
  current_semester?: number | null;
  batch_year?: number | null;
  weekly_study_hours?: number | null;
  needs_setup: boolean;
  /** Set by the college, so the student can't change them. */
  locked_fields: string[];
  cgpa?: number | null;
  target_role_id?: number | null;
  target_role_title?: string | null;
  target_cgpa?: number | null;
  attendance_alert_threshold?: number | null;
  linkedin_url?: string | null;
  github_url?: string | null;
  leetcode_url?: string | null;
}

/**
 * Composite payload returned by GET /api/v1/dashboard/summary
 */
export interface DashboardSummaryResponse {
  profile: StudentProfile;
  academic: AcademicSummary;
  headerStats: HeaderStats;
  attendanceSplit: AttendanceSplit;
  weeklyActivity: WeeklyActivity;
  calendarEvents: CalendarEvent[];
  insights: Insight[];
  subjects?: SubjectCourse[];
}

