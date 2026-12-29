import { Link, useLocation } from "react-router";
import { teamPaths } from "../paths";

export function ManagerNavigation() {
  const proofs = useLocation().pathname.endsWith("/proofs");
  return (
    <nav className="cm-manager-navigation" aria-label="Manager Pages">
      <Link
        className={!proofs ? "active" : ""}
        aria-current={!proofs ? "page" : undefined}
        to={teamPaths.overview}
      >
        Team Overview
      </Link>
      <Link
        className={proofs ? "active" : ""}
        aria-current={proofs ? "page" : undefined}
        to={teamPaths.proofs}
      >
        Proof Submissions
      </Link>
    </nav>
  );
}
