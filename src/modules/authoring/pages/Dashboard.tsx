import { motion } from 'motion/react';
import { useOutletContext } from 'react-router';
import { Hero } from '../components/Hero';
import { RecentCourse } from '../components/RecentCourse';
import { DashboardCourseTable } from '../components/DashboardCourseTable';
import { StatWidget } from '@/design-system';
import { Clock, XCircle, FileCheck } from 'lucide-react';
import { useCourseContext } from '../context/CourseContext';
import { useSession } from '@/platform/auth/session-context';

interface LayoutContext {
  onCreateCourse: () => void;
}

export function Dashboard() {
  const { onCreateCourse } = useOutletContext<LayoutContext>();
  const userName = useSession().user?.name.split(' ')[0] ?? ''; // was the hard-coded persona 'Dheva'
  const { totalPublished, totalDraft, usedLicenses, availableLicenses } = useCourseContext();

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <Hero userName={userName} onCreateCourse={onCreateCourse} />
      </motion.div>

      {/* Stats Grid: every card fills its grid cell, so all four are the same height */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="h-full"
        >
          <StatWidget
            label="Total Course Created"
            value={totalPublished}
            icon={FileCheck}
            tone="blue"
            className="h-full"
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="h-full"
        >
          <StatWidget
            label="Total course in Draft"
            value={totalDraft}
            icon={Clock}
            tone="amber"
            className="h-full"
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="h-full"
        >
          <StatWidget
            label="Used vs Available License"
            value={usedLicenses}
            hint={`${availableLicenses} Available license`}
            icon={XCircle}
            tone="pink"
            className="h-full"
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="h-full lg:col-span-1"
        >
          <RecentCourse />
        </motion.div>
      </div>

      {/* Recent Courses Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <DashboardCourseTable />
      </motion.div>
    </div>
  );
}