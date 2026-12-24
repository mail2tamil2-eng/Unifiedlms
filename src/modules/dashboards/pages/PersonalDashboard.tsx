import { useSession } from '@/platform/auth/session-context';
import { dashboardPaths } from '../tabs';
import {
  courseCounts,
  expiringCourses,
  iltManHours,
  iltSessions,
  latestCertificate,
  leaderboard,
  learnerEvents,
  learningHours,
  mySkills,
  resumeCourse,
  upcomingSessions,
} from '../data';
import {
  CertificateCard,
  CourseCountTiles,
  ExpiringCoursesCard,
  IltManHoursCard,
  Leaderboard,
  LearningHoursCard,
  MySkillsCard,
  ResumeCourseCard,
  UpcomingEventsCard,
  Welcome,
} from '../widgets/personal';

/**
 * The "Dashboard" tab every role shares (Figma: Learner Dashboard with My Skills, Trainer design,
 * Rep. Manager). The top row is the same for all; the second row differs by role as in the frames.
 * Admins see the Reporting Manager's second row (D-25: the Admin frame has no Dashboard tab design).
 */
export default function PersonalDashboard() {
  const { user, role } = useSession();
  if (!user || !role) return null;
  return (
    <>
      <Welcome name={user.name} />
      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-6">
          <CourseCountTiles counts={courseCounts} />
          <Leaderboard entries={leaderboard} />
        </div>
        <LearningHoursCard hours={learningHours} />
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-2 lg:grid lg:grid-cols-2 xl:col-span-1 xl:flex">
          <ResumeCourseCard {...resumeCourse} />
          <CertificateCard {...latestCertificate} />
        </div>

        {role === 'learner' && (
          <>
            <MySkillsCard skills={mySkills} to={dashboardPaths.mySkills} />
            <ExpiringCoursesCard courses={expiringCourses} />
            <UpcomingEventsCard events={learnerEvents} />
          </>
        )}
        {role === 'trainer' && (
          <>
            <UpcomingEventsCard events={upcomingSessions} />
            <ExpiringCoursesCard courses={expiringCourses} />
            <IltManHoursCard {...iltManHours} sessions={iltSessions} />
          </>
        )}
        {(role === 'reporting_manager' || role === 'site_admin' || role === 'tenant_admin') && (
          <div className="grid gap-6 lg:col-span-2 xl:col-span-3 xl:grid-cols-2">
            <ExpiringCoursesCard courses={expiringCourses} />
            <UpcomingEventsCard events={upcomingSessions} />
          </div>
        )}
      </div>
    </>
  );
}
