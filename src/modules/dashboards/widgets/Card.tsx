import { Link } from 'react-router';
import { DashboardCard, type CardLinkProps, type DashboardCardProps } from '@/design-system';

const RouterLink = ({ to, ...rest }: CardLinkProps) => <Link to={to} {...rest} />;

/** DashboardCard whose "open" icon uses the router. */
export function Card(props: Omit<DashboardCardProps, 'linkAs'>) {
  return <DashboardCard linkAs={RouterLink} {...props} />;
}
