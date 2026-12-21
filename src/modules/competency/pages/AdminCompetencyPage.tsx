import { CompetencyWorkspace, type AdminTab } from '../CompetencyWorkspace';

/** Org Admin screens (11a): one route per source tab. */
export default function AdminCompetencyPage({ tab }: { tab: AdminTab }) {
  return <CompetencyWorkspace tab={tab} />;
}
