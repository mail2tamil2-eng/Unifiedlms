import { AlertCircle, CheckCircle2, Clock, Hourglass, PenLine, Send } from 'lucide-react';
import { StatusBadge } from '@/design-system/components';
import type { AssignmentStatus, SurveyStatus } from '../domain/types';

/** Admin survey status (SurveyManagementPage `getStatusBadge`, same icons). */
export function SurveyStatusBadge({ status }: { status: SurveyStatus }) {
  switch (status) {
    case 'draft': return <StatusBadge status="draft" icon={<PenLine aria-hidden />} />;
    case 'scheduled': return <StatusBadge status="scheduled" icon={<Clock aria-hidden />} />;
    case 'active': return <StatusBadge status="active" icon={<Send aria-hidden />} />;
    case 'closed': return <StatusBadge status="closed" />;
  }
}

/** Learner survey status (MySurveysPage `getStatusBadge`, same icons and labels). */
export function AssignmentStatusBadge({ status }: { status: AssignmentStatus }) {
  switch (status) {
    case 'yet_to_start': return <StatusBadge status="not-started" icon={<Hourglass aria-hidden />} />;
    case 'pending': return <StatusBadge status="in-progress" icon={<Clock aria-hidden />} />;
    case 'completed': return <StatusBadge status="completed" icon={<CheckCircle2 aria-hidden />} />;
    case 'expired': return <StatusBadge status="expired" icon={<AlertCircle aria-hidden />} />;
  }
}
