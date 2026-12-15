import {
  StudentProfile,
  AcademicSummary,
  HeaderStats,
  AttendanceSplit,
  WeeklyActivity,
  CalendarEvent,
  Insight,
  SubjectCourse,
  DashboardSummaryResponse,
} from "@/types/student";

/**
 * Realistic Mock Data for an Indian Engineering College Student
 * Degree: B.Tech Computer Science and Engineering (CSE)
 * Academic Year: 4th Year, 1st Semester (Odd Sem 2026–27 / Sem 7)
 */

export const mockStudentProfile: StudentProfile = {
  id: "stu-23e51a05d9",
  name: "Aarav Sharma",
  rollNo: "23E51A05D9",
  branch: "Computer Science & Engineering",
  year: 4,
  semester: 7, // 4th Year, 1st Semester (Odd Semester 2026–27)
  section: "C",
  email: "aarav.23e51a05d9@college.edu.in",
  mentorName: "Dr. K. S. Ramanujam (Professor & HOD)",
  avatarUrl:
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80",
  isOnline: true,
};

export const mockAcademicSummary: AcademicSummary = {
  cgpa: 8.74,
  attendancePercent: 84.8,
  activeBacklogs: 0,
  creditsEarned: 138,
  totalCredits: 160,
  assignmentsSubmitted: 18,
  assignmentsPending: 2,
  certificationsCount: 5,
  weeklyStudyHours: 26.5,
};

export const mockHeaderStats: HeaderStats = {
  classesToday: 4,
  assignmentsDue: 2,
  daysToNextExam: 14, // Mid-Term II Examinations begin 24 Nov 2026
};

export const mockAttendanceSplit: AttendanceSplit = {
  theoryPercent: 82,
  labPercent: 91,
};

export const mockWeeklyActivity: WeeklyActivity = {
  percent: 78,
  changeFromLastWeek: "+4.5%",
};

export const mockEnrolledSubjects: SubjectCourse[] = [
  {
    code: "CS701",
    name: "Neural Networks and Deep Learning",
    credits: 4,
    facultyName: "Dr. Meenakshi Sundaram",
    attendancePercent: 86.4,
    attendedClasses: 38,
    totalClasses: 44,
    currentInternalMarks: 27,
    maxInternalMarks: 30,
  },
  {
    code: "CS702",
    name: "Computer Vision",
    credits: 4,
    facultyName: "Prof. Rajesh Varma",
    attendancePercent: 82.5,
    attendedClasses: 33,
    totalClasses: 40,
    currentInternalMarks: 25,
    maxInternalMarks: 30,
  },
  {
    code: "CS703",
    name: "Blockchain Technology",
    credits: 3,
    facultyName: "Dr. S. Ananthakrishnan",
    attendancePercent: 88.9,
    attendedClasses: 32,
    totalClasses: 36,
    currentInternalMarks: 28,
    maxInternalMarks: 30,
  },
  {
    code: "CS704",
    name: "Full Stack Web Development",
    credits: 4,
    facultyName: "Prof. Priya Nair",
    attendancePercent: 92.0,
    attendedClasses: 46,
    totalClasses: 50,
    currentInternalMarks: 29,
    maxInternalMarks: 30,
  },
  {
    code: "CS705",
    name: "Network Programming",
    credits: 3,
    facultyName: "Dr. V. Chandrasekhar",
    attendancePercent: 80.6,
    attendedClasses: 29,
    totalClasses: 36,
    currentInternalMarks: 24,
    maxInternalMarks: 30,
  },
  {
    code: "HS701",
    name: "Intellectual Property Rights",
    credits: 2,
    facultyName: "Adv. Sneha Kulkarni",
    attendancePercent: 78.6,
    attendedClasses: 22,
    totalClasses: 28,
    currentInternalMarks: 26,
    maxInternalMarks: 30,
  },
];

export const mockCalendarEvents: CalendarEvent[] = [
  {
    id: "evt-nov-1",
    date: "2026-11-10",
    time: "09:30 AM",
    title: "Neural Networks & Deep Learning: Transformer Attention Heads",
    type: "class",
    subjectOrSource: "Neural Networks and Deep Learning (CS701)",
    done: true,
  },
  {
    id: "evt-nov-2",
    date: "2026-11-10",
    time: "11:30 AM",
    title: "Blockchain Tech: Solidity Smart Contract Gas Optimization Lab",
    type: "class",
    subjectOrSource: "Blockchain Technology (CS703)",
    done: true,
  },
  {
    id: "evt-nov-3",
    date: "2026-11-10",
    time: "02:00 PM",
    title: "Full Stack Lab: Next.js SSR & Redis Distributed Caching",
    type: "class",
    subjectOrSource: "Full Stack Web Development (CS704)",
    done: false,
  },
  {
    id: "evt-nov-4",
    date: "2026-11-11",
    time: "11:59 PM",
    title: "Assignment 3: Edge Detection & Homography Transforms in OpenCV",
    type: "assignment",
    subjectOrSource: "Computer Vision (CS702)",
    done: false,
  },
  {
    id: "evt-nov-5",
    date: "2026-11-12",
    time: "10:00 AM",
    title: "Network Programming: Epoll vs Select Async I/O Lab Evaluation",
    type: "class",
    subjectOrSource: "Network Programming (CS705)",
    done: false,
  },
  {
    id: "evt-nov-6",
    date: "2026-11-13",
    time: "04:30 PM",
    title: "IPR Case Study: Patent Infringement in Generative AI Models",
    type: "assignment",
    subjectOrSource: "Intellectual Property Rights (HS701)",
    done: false,
  },
  {
    id: "evt-nov-7",
    date: "2026-11-16",
    time: "09:00 AM",
    title: "Tier-1 Day-1 On-Campus Placement Drive (Google & Microsoft)",
    type: "placement",
    subjectOrSource: "Training & Placement Cell (T&P)",
    done: false,
  },
  {
    id: "evt-nov-8",
    date: "2026-11-20",
    time: "06:00 PM",
    title: "Smart India Hackathon (SIH 2026) Internal College Screening",
    type: "event",
    subjectOrSource: "ACM Student Chapter & Innovation Cell",
    done: false,
  },
  {
    id: "evt-nov-9",
    date: "2026-11-24",
    time: "10:00 AM",
    title: "Mid-Term II Examination: Neural Networks & Deep Learning",
    type: "exam",
    subjectOrSource: "Department Examination Cell",
    done: false,
  },
];

export const mockInsights: Insight[] = [
  {
    id: "ins-1",
    type: "academic",
    tag: "SGPA Target",
    title: "CGPA 8.85 Projected Trajectory",
    message:
      "Scoring 27+ in your upcoming Computer Vision and Deep Learning internals will push your semester SGPA to 9.20, qualifying you for the Dean's Honors List.",
    metric: "+0.11 CGPA",
    module: "Academic Intelligence",
  },
  {
    id: "ins-2",
    type: "career",
    tag: "Placement Eligible",
    title: "Tier-1 SWE Placement Screening Cleared",
    message:
      "Your verified resume passed ATS parsers at 94% with your Distributed Systems Raft build and Full Stack projects. Day-1 test slot is locked for Nov 16.",
    metric: "94% Match",
    module: "Placement Hub",
  },
  {
    id: "ins-3",
    type: "attendance",
    tag: "Attendance Safety",
    title: "4 Safe Lecture Absences Available",
    message:
      "Your Computer Vision attendance is at 82.5%. You have a safety cushion of 4 lecture absences before hitting the mandatory 75% university condonation floor.",
    metric: "4 Safe Bunks",
    module: "Attendance & Safe Bunk",
  },
];

export const mockDashboardSummary: DashboardSummaryResponse = {
  profile: mockStudentProfile,
  academic: mockAcademicSummary,
  headerStats: mockHeaderStats,
  attendanceSplit: mockAttendanceSplit,
  weeklyActivity: mockWeeklyActivity,
  calendarEvents: mockCalendarEvents,
  insights: mockInsights,
  subjects: mockEnrolledSubjects,
};

