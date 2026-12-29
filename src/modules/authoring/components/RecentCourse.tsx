import { Play } from 'lucide-react';
import { motion } from 'motion/react';

/**
 * Laid out like the stat cards beside it (D-37): label top left, action top right where they show an icon, then
 * the course. This keeps the row at the stat cards' own height, so they don't show empty space below their numbers.
 */
export function RecentCourse() {
  return (
    <div className="flex h-full flex-col justify-between bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <h3 className="m-0 text-sm font-medium text-gray-600">Recently Created Course</h3>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-accent-strong hover:bg-accent-strong-hover text-white rounded-lg transition-colors text-xs font-semibold shadow-sm hover:shadow-md"
        >
          <Play className="w-3.5 h-3.5" fill="white" aria-hidden />
          <span>Resume Editing</span>
        </motion.button>
      </div>

      <div className="flex items-center gap-3">
        <motion.div
          whileHover={{ rotate: [0, -5, 5, 0] }}
          transition={{ duration: 0.5 }}
          className="w-11 h-11 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center flex-shrink-0"
        >
          <span className="text-gray-400 font-bold text-sm">ISM</span>
        </motion.div>

        <div className="flex-1 min-w-0">
          <h4 className="m-0 text-sm font-semibold text-gray-800 truncate">
            Information Security Management System 2...
          </h4>
          <p className="m-0 mt-0.5 text-xs text-gray-500">Edited 5 minutes ago</p>
        </div>
      </div>
    </div>
  );
}
