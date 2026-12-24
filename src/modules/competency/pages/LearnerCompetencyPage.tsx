import { CompetencyWorkspace, type LearnerTab } from '../CompetencyWorkspace';

/** Learner screens (11c): My Learning and Skill Progress Report. */
export default function LearnerCompetencyPage({ tab }: { tab: LearnerTab }) {
  return <CompetencyWorkspace tab={tab} />;
}
