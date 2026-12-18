import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { AlertCircle, Building2, Lock, Mail, User } from 'lucide-react';
import logo from '@/assets/brand/axle-korp-logo.jpg';
import { Button, FormField, SelectionCard, TextInput } from '@/design-system';
import { DEMO_CREDENTIALS, type LoginRole } from '@/platform/auth/mock-users.ts';
import { safeReturnPath } from '@/platform/auth/session.ts';
import { useSession } from '@/platform/auth/session-context.ts';

const LOGIN_ROLES: ReadonlyArray<{ role: LoginRole; label: string; icon: typeof User }> = [
  { role: 'course_creator', label: 'Course Creator', icon: User },
  { role: 'site_admin', label: 'Site Admin', icon: Building2 },
];

/**
 * Sign-in, ported from the shared source LoginPage: same role choice, mock accounts, error text,
 * 500 ms simulated delay and demo credentials; restyled with the design system and Axle KORP brand (D-05).
 * After sign-in it returns to the page that sent the user here, else to the role home `/`.
 */
export function LoginPage() {
  const { user, login } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedRole, setSelectedRole] = useState<LoginRole>('course_creator');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const returnTo = safeReturnPath((location.state as { from?: unknown } | null)?.from);
  if (user && !isLoading) return <Navigate to={returnTo} replace />;

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      if (await login(email, password, selectedRole)) {
        navigate(returnTo, { replace: true });
        return;
      }
      setError('Invalid email or password');
    } catch {
      setError('An error occurred. Please try again.');
    }
    setIsLoading(false);
  };

  return (
    <div className="flex min-h-full items-center justify-center bg-gradient-to-br from-primary-soft to-surface-page p-4">
      <main className="w-full max-w-md motion-safe:animate-[fade-up_0.5s_ease-out]">
        <div className="rounded-2xl bg-surface p-8 shadow-popover">
          <div className="mb-8 text-center">
            <img src={logo} alt="Axle KORP" className="mx-auto mb-5 h-10 w-auto" />
            <h1 className="mb-1 text-[20px] font-bold text-fg">Learning Management System</h1>
            <p className="m-0 text-[13px] text-fg-secondary">Sign in to your account</p>
          </div>

          <fieldset className="mb-6 border-0 p-0">
            <legend className="mb-2 text-[13px] font-semibold text-fg-body">Select your role</legend>
            <div className="grid grid-cols-2 gap-3">
              {LOGIN_ROLES.map(({ role, label, icon: Icon }) => (
                <SelectionCard
                  key={role}
                  title={label}
                  icon={<Icon />}
                  selected={selectedRole === role}
                  onSelect={() => setSelectedRole(role)}
                />
              ))}
            </div>
          </fieldset>

          <form onSubmit={handleLogin} className="space-y-4">
            <FormField label="Email address" required>
              {({ id, describedBy }) => (
                <TextInput
                  id={id}
                  aria-describedby={describedBy}
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="Enter your email"
                  leftIcon={<Mail />}
                />
              )}
            </FormField>
            <FormField label="Password" required>
              {({ id, describedBy }) => (
                <TextInput
                  id={id}
                  aria-describedby={describedBy}
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                  leftIcon={<Lock />}
                />
              )}
            </FormField>

            {error && (
              <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3">
                <AlertCircle aria-hidden className="size-5 shrink-0 text-danger" />
                <p className="m-0 text-[13px] text-danger-strong">{error}</p>
              </div>
            )}

            <Button type="submit" size="lg" fullWidth loading={isLoading} loadingText="Signing in…">
              Sign in
            </Button>
          </form>

          <section aria-label="Demo credentials" className="mt-6 border-t border-border pt-6">
            <p className="mb-3 text-[12px] font-semibold text-fg-secondary">Demo credentials</p>
            <div className="space-y-2 text-[12px]">
              {DEMO_CREDENTIALS.map((c) => (
                <div key={c.email} className="rounded-lg bg-surface-page p-3">
                  <p className="mb-1 font-semibold text-fg-body">{c.label}</p>
                  <p className="m-0 text-fg-secondary">Email: {c.email}</p>
                  <p className="m-0 text-fg-secondary">Password: {c.password}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <p className="mt-6 text-center text-[12px] text-fg-secondary">© 2026 Axle KORP. All rights reserved.</p>
      </main>
    </div>
  );
}
