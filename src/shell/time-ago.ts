/** "1 year 18 days ago", in the source's wording. */
export function timeAgo(from: Date, now: Date): string {
  const secs = Math.max(0, Math.round((now.getTime() - from.getTime()) / 1000));
  if (secs < 60) return `${secs} secs ago`;
  if (secs < 3600) return `${Math.floor(secs / 60)} mins ago`;
  if (secs < 86400) return `${Math.floor(secs / 3600)} hours ago`;
  let years = now.getFullYear() - from.getFullYear();
  const anniversary = new Date(from);
  anniversary.setFullYear(from.getFullYear() + years);
  if (anniversary > now) {
    years -= 1;
    anniversary.setFullYear(from.getFullYear() + years);
  }
  const days = Math.floor((now.getTime() - anniversary.getTime()) / 86_400_000);
  const parts = [years > 0 && `${years} year${years === 1 ? '' : 's'}`, days > 0 && `${days} day${days === 1 ? '' : 's'}`];
  return `${parts.filter(Boolean).join(' ') || '0 days'} ago`;
}
