/**
 * Sample values copied from the Figma New Dashboard "Final design" frames (MIGRATION_PLAN Phase 8:
 * "FIG mock values only, no cross-module data wiring until approved"). Nothing here is computed from
 * other modules. Where the design only shows a chart, values are read off the chart and say so.
 */
import type { EventItem } from '@/design-system';

/* ── Personal dashboard (Learner, Trainer, Reporting Manager, Admin "Dashboard" tab) ── */

export const courseCounts = [
  { label: 'eLearning Courses', done: 21, total: 140 },
  { label: 'Classroom Training', done: 4, total: 27 },
  { label: 'Virtual Training', done: 17, total: 104 },
] as const;

export interface LeaderboardEntry {
  id: string;
  name: string;
  points: number;
  /** The signed-in learner's own row (highlighted). */
  you?: boolean;
}

export const leaderboard: readonly LeaderboardEntry[] = [
  { id: 'tony', name: 'Tony', points: 1450 },
  { id: 'prakash', name: 'Prakash', points: 1300, you: true },
  { id: 'steve', name: 'Steve', points: 1250 },
  { id: 'logesh', name: 'Logesh', points: 1050 },
];

export interface LearningHours {
  total: string;
  byType: readonly { type: 'E-learning' | 'Classroom' | 'Virtual'; hours: number }[];
}

export const learningHours: LearningHours = {
  total: '6hrs 27min',
  byType: [
    { type: 'E-learning', hours: 3.5 },
    { type: 'Classroom', hours: 1.8 },
    { type: 'Virtual', hours: 1.15 },
  ],
};

export const resumeCourse = { title: 'Essentials of Life Insurance Planning', progress: 10 };

export const latestCertificate = { category: 'Insurance', title: 'Essentials of Life Insurance Planning' };

export interface ExpiringCourse {
  id: string;
  title: string;
  daysLeft: number;
  expires: string;
  progress: number;
}

export const expiringCourses: readonly ExpiringCourse[] = [
  { id: 'sec', title: 'Advanced Security Protocols', daysLeft: 6, expires: 'Apr 27, 2026', progress: 45 },
  { id: 'privacy', title: 'Data Privacy Compliance', daysLeft: 5, expires: 'Apr 26, 2026', progress: 45 },
  { id: 'network', title: 'Network Infrastructure Basics', daysLeft: 4, expires: 'Apr 26, 2026', progress: 65 },
];

/** Trainer and Reporting Manager frames: time range and attendees. */
export const upcomingSessions: readonly EventItem[] = [
  { id: 'onboarding', title: 'Onboarding Webinar', kind: 'E-learning', when: '10:00 AM - 11:30m', attendees: 42 },
  { id: 'safety', title: 'Safety Training ILT', kind: 'Virtual', when: '11:00 AM - 2h', attendees: 18 },
  { id: 'leadership-1', title: 'Leadership Workshop', kind: 'Event', when: '02:00 PM - 3h', attendees: 32 },
  { id: 'leadership-2', title: 'Leadership Workshop', kind: 'Classroom', when: '02:00 PM - 3h', attendees: 32 },
];

/** Learner frame: date and start time. */
export const learnerEvents: readonly EventItem[] = [
  { id: 'onboarding', title: 'Onboarding Webinar', kind: 'E-learning', when: 'Apr 27, 2026 · 10:00 AM' },
  { id: 'safety', title: 'Safety Training ILT', kind: 'Virtual', when: 'Apr 28, 2026 · 11:00 AM' },
  { id: 'leadership-1', title: 'Leadership Workshop', kind: 'Event', when: 'Apr 29, 2026 · 12:00 AM' },
  { id: 'leadership-2', title: 'Leadership Workshop', kind: 'Classroom', when: 'Apr 30, 2026 · 09:00 AM' },
];

export const iltManHours = { completed: 513, planned: 540, percent: 95 };

export const iltSessions = { completed: 18, upcoming: 6 };

/* ── My Skills (Learner) ── */

export interface SkillsSummary {
  currentRole: string;
  /** Career path, when the learner has one: current → next → future role. */
  careerPath?: { name: string; next: string; future: string };
  achieved: number;
  inProgress: number;
  notStarted: number;
  /** "Next role: 9 of 15 skills ready". */
  nextRoleReady?: { ready: number; total: number };
}

export const mySkills: SkillsSummary = {
  currentRole: 'Sales Executive',
  careerPath: { name: 'Sales Leadership', next: 'Senior Sales Executive', future: 'Sales Manager' },
  achieved: 14,
  inProgress: 6,
  notStarted: 4,
  nextRoleReady: { ready: 9, total: 15 },
};

/* ── Trainer: Training Analytics tab ── */

export const assignedCourses = { total: 120, active: 184, hidden: 16, upcoming: 45, expired: 18, mandatory: 83 };

export const trainerCompletion = { completed: 78, inProgress: 24, notStarted: 18 };

export const courseLearningHours = { eLearning: 156 };

export const trainerCoursesAtRisk = { expiring: 12, overdue: 8, nonEnrolled: 24 };

export const trainerIlt = { completed: 45, upcoming: 12, hidden: 45, totalTrainings: 14 };

export const attendance = { pending: 14, completed: 8 };

/**
 * ILT training effort. The per-type split is not given in the design; the bars show completed
 * hours at about half of assigned for both Classroom and Virtual, so that share is used.
 */
export const iltEffort = {
  completedHours: 162,
  assignedHours: 230,
  byType: [
    { type: 'Classroom', completedShare: 50 },
    { type: 'Virtual', completedShare: 50 },
  ],
} as const;

export const mentees = { total: 32, active: 22, inactive: 8 };

export const menteesAtRisk = { idle: 6, overdue: 9, nonEnrolled: 14 };

/** Learning pulse: learners by completion band. Same values in the Trainer and Reporting Manager frames. */
export const learningPulse = { onTrack: 45, needsAttention: 28, atRisk: 12 };

/* ── Reporting Manager: My Team tab ── */

export const teamSummary = { total: 85, live: 62, awaitingApproval: 8 };

/** Same values in the Admin Report and My Team frames. */
export const usersAtRisk = { idle: 142, overdue: 56, notEnrolled: 30 };

export const userCompletion = { completed: 312, inProgress: 187, notStarted: 94 };

export const teamCourseCompletions = { completed: 312, inProgress: 127, notStarted: 94, totalCourses: 533 };

export interface TopLearner {
  id: string;
  name: string;
  level: number;
  points: number;
}

export const teamTopLearners: readonly TopLearner[] = [
  { id: 'sarah', name: 'Sarah Johnson', level: 1, points: 2840 },
  { id: 'mike', name: 'Mike Chen', level: 2, points: 2653 },
  { id: 'emily', name: 'Emily Davis', level: 3, points: 2490 },
  { id: 'hari', name: 'Hari Ram', level: 4, points: 2390 },
];

/**
 * Team Skill Insight, wide component, Default state. The design writes "32 / 95 Users" next to
 * "38% of team" and "53 Users with a skill gap"; 32 + 53 = 85, the team size on the same page, so 85
 * is used. Its top-gap counts (85, 70, 60, 30) are larger than the 53 users with a gap; they are kept
 * as designed and flagged in D-27.
 */
export const teamSkillInsight = {
  attained: 32,
  teamSize: 85,
  gap: { inProgress: 35, notStarted: 18 },
  notAssigned: 10,
  topGaps: [
    { skill: 'Objection handling', users: 85 },
    { skill: 'Business handling', users: 70 },
    { skill: 'KYC & regulatory compliance', users: 60 },
    { skill: 'Customer needs analysis', users: 30 },
  ],
  pendingProofs: 12,
  proofs: [
    { id: 'p1', name: 'Sarah Johnson', skill: 'Customer needs analysis', ago: '2h ago' },
    { id: 'p2', name: 'Mike Chen', skill: 'KYC & regulatory compliance', ago: '1d ago' },
    { id: 'p3', name: 'Emily Davis', skill: 'Objection handling', ago: '2d ago' },
  ],
};

/* ── Reporting Manager: Team Report ── */

export interface TeamReportRow {
  username: string;
  name: string;
  department: string;
  designation: string;
  enrolled: number;
  completed: number;
  seatTime: string;
  team: string;
}

export const teamReport: readonly TeamReportRow[] = [
  { username: 'manotest12', name: 'Mano Test', department: '-', designation: '-', enrolled: 77, completed: 12, seatTime: '1h 12m', team: '-' },
  { username: 'prakashraj', name: 'Prakash Raj', department: 'Sales', designation: 'Executive', enrolled: 45, completed: 38, seatTime: '3h 20m', team: 'Team A' },
  { username: 'tonymark', name: 'Tony Mark', department: 'HR', designation: 'Manager', enrolled: 62, completed: 55, seatTime: '4h 05m', team: 'Team B' },
  { username: 'stevedev', name: 'Steve Dev', department: 'IT', designation: 'Developer', enrolled: 33, completed: 20, seatTime: '2h 45m', team: 'Team A' },
  { username: 'logesh_k', name: 'Logesh K', department: 'Finance', designation: 'Analyst', enrolled: 28, completed: 15, seatTime: '1h 55m', team: 'Team C' },
];

/* ── Admin: Report tab ── */

export const courseOverview = { total: 248, active: 184, hidden: 16, upcoming: 32, expired: 18, mandatory: 83 };

/** Course Completion donut: same values as User Completion. */
export const courseCompletion = userCompletion;

/**
 * Enrollment Completions bars. Completed, In Progress and Not Start match the Course Completion donut;
 * Enrolled has no number in the design, so it is their sum (593), the donut's total.
 */
export const enrollmentCompletions = { enrolled: 593, completed: 312, inProgress: 187, notStarted: 94 };

export const userOverview = { total: 4004, active: 2051, live: 500 };

export const adminCoursesAtRisk = { expiring: 8, overdue: 23, nonEnrolled: 41 };

/** Platform Activity, last 7 days. The design only draws the lines; values are read off the chart. */
export const platformActivity = {
  days: ['1', '2', '3', '4', '5', '6', '7'],
  logins: [38, 44, 41, 55, 46, 25, 22],
  completions: [8, 22, 26, 31, 29, 21, 7],
};

/** Trending Courses (last 7 days). The design shows bars without numbers; lengths are read off it (% of the scale). */
export const trendingCourses = [
  { title: 'Cybersecurity Fundamentals', share: 85 },
  { title: 'Data Analytics with Python', share: 72 },
  { title: 'Leadership Excellence', share: 58 },
  { title: 'Cloud Infrastructure 101', share: 49 },
  { title: 'Compliance & Ethics', share: 44 },
] as const;

export const activityDistribution = { sessions: 1248, scormModules: 892, assignments: 634 };

export const adminEvents: readonly EventItem[] = [
  { id: 'onboarding', title: 'Onboarding Webinar', kind: 'E-learning', when: 'Aug 5, 2026 10:00 AM — Aug 5, 2026 11:30 AM', attendees: 42, day: { date: '5', month: 'Aug' } },
  { id: 'safety', title: 'Safety Training ILT', kind: 'Virtual', when: 'Aug 5, 2026 12:00 AM — Aug 6, 2026 01:00 PM' },
  { id: 'launch', title: 'Product Launch Event', kind: 'Event', when: 'Aug 8, 2026 02:00 PM — Aug 8, 2026 05:00 PM', day: { date: '8', month: 'Aug' } },
  { id: 'leadership', title: 'Leadership Workshop', kind: 'Classroom', when: 'Aug 12, 2026 02:00 PM — Aug 13, 2026 05:00 PM', day: { date: '12', month: 'Aug' } },
];

export const gamification = { certificates: 56, badges: 1264 };

export const topLearners = teamTopLearners.slice(0, 3);
