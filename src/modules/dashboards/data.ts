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
