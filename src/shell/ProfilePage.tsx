import { useRef, useState, type ChangeEvent } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { Calendar, Clock, Edit2, Globe, Mail, Upload, X } from 'lucide-react';
import { PageHeader, notify } from '@/design-system';
import { ROLE_LABELS } from '@/platform/auth/roles.ts';
import { useSession } from '@/platform/auth/session-context.ts';
import { moduleKey, readJSON, removeKey, writeJSON } from '@/platform/storage.ts';
import { profileArt as p } from './profile-art.ts';
import { timeAgo } from './time-ago.ts';

/** The source's country (code.zip ProfilePage). The session has no country, so it stays the mock value. */
const COUNTRY = 'India';

/** The source's mock login activity, kept as dates so "how long ago" is worked out instead of fixed text. */
const LOGIN_ACTIVITY = [
  { id: 'first', title: 'First Access to Site', at: new Date(2025, 1, 13, 12, 33), icon: Calendar, tone: 'gray' },
  { id: 'last', title: 'Last Access to Site', at: new Date(2026, 2, 4, 10, 36), icon: Clock, tone: 'green' },
] as const;

const dayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const timeFormat = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

/** "Thursday, 13 February 2025, 12:33 PM", as the source wrote it. */
function formatAccess(at: Date): string {
  const [weekday, ...rest] = dayFormat.format(at).replace(',', '').split(' ');
  return `${weekday}, ${rest.join(' ')}, ${timeFormat.format(at)}`;
}

function Art({ more }: { more?: boolean }) {
  return (
    <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 260 174" aria-hidden focusable="false">
      <rect fill="white" height="174" width="260" />
      <path d={p.p34fb7580} fill="white" />
      <path d={p.p2e107040} fill="#E1E4FF" />
      {more && (
        <>
          <path d={p.p1a865800} fill="#E1E4FF" />
          <path d={p.p43a3c80} fill="#E1E4FF" />
          <path d={p.p1db6a180} fill="#E1E4FF" />
          <path d={p.p2156c400} fill="#E1E4FF" />
          <path d={p.p268c900} fill="#BABDF7" />
          <path d={p.p3b024c00} fill="#444BCC" />
          <path d={p.p233a6100} fill="#BABDF7" />
          <path d={p.p1c92c5c0} fill="#BABDF7" />
          <path d={p.p3ea1e3f0} fill="#444BCC" />
        </>
      )}
    </svg>
  );
}

/**
 * Profile (code.zip ProfilePage, Phase 10c, D-29), for every role from the user menu. Shows the signed-in
 * user; "Edit Profile" changes the photo, which is kept in this browser.
 */
export function ProfilePage() {
  const { user, role } = useSession();
  const photoKey = moduleKey('profile', `photo.${user?.id ?? 'anonymous'}`);
  const [savedPhoto, setSavedPhoto] = useState<string | null>(() => readJSON<string | null>(photoKey, null));
  const [photo, setPhoto] = useState<string | null>(savedPhoto);
  const [isEditing, setIsEditing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editRef = useRef<HTMLButtonElement>(null);
  const [now] = useState(() => new Date());

  if (!user || !role) return null;

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setPhoto(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setPhoto(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const finishEditing = () => {
    setIsEditing(false);
    // The Edit button comes back in place of Cancel/Save: keep keyboard focus there.
    requestAnimationFrame(() => editRef.current?.focus());
  };

  const handleSave = () => {
    if (photo === savedPhoto) {
      finishEditing();
      return;
    }
    if (photo === null) removeKey(photoKey);
    else if (!writeJSON(photoKey, photo)) {
      notify.error('Photo not saved', { description: 'The photo is too large to keep in this browser. Choose a smaller image.' });
      return;
    }
    setSavedPhoto(photo);
    notify.success('Profile updated');
    finishEditing();
  };

  const handleCancel = () => {
    setPhoto(savedPhoto);
    if (fileInputRef.current) fileInputRef.current.value = '';
    finishEditing();
  };

  const bannerButton =
    'rounded-lg border border-white/30 bg-white/10 px-4 py-2 font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white';

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto max-w-[1200px] space-y-6">
        <PageHeader title="Profile" breadcrumbs={[{ label: 'Profile' }]} />

        <motion.section
          aria-label="Profile details"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative overflow-clip rounded-[20px] bg-gradient-to-br from-primary to-primary-strong px-6 py-7 sm:px-[46px]"
        >
          <div aria-hidden className="pointer-events-none absolute right-[3%] top-[31px] hidden h-[174px] w-[260px] opacity-10 xl:block">
            <Art more />
          </div>
          <div aria-hidden className="pointer-events-none absolute right-[27%] top-[65px] hidden h-[174px] w-[260px] opacity-10 xl:block">
            <Art />
          </div>

          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6">
              <div className="relative">
                <div className="rounded-full bg-white p-1 shadow-lg">
                  {photo ? (
                    <img src={photo} alt={user.name} className="size-[120px] rounded-full object-cover" />
                  ) : (
                    <div aria-hidden className="flex size-[120px] items-center justify-center rounded-full bg-accent-strong">
                      <span className="text-4xl font-bold text-white">{user.name.charAt(0)}</span>
                    </div>
                  )}
                </div>
                {isEditing && (
                  <>
                    {/* The source showed upload only on hover; here both controls are always visible while editing. */}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      aria-label={photo ? 'Change photo' : 'Upload photo'}
                      title={photo ? 'Change photo' : 'Upload photo'}
                      className="absolute bottom-1 right-1 rounded-full bg-white p-2.5 shadow-lg transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                    >
                      <Upload aria-hidden className="size-5 text-gray-700" />
                    </button>
                    {photo && (
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        aria-label="Remove photo"
                        title="Remove photo"
                        className="absolute right-1 top-1 rounded-full bg-red-600 p-1.5 text-white shadow-lg transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      >
                        <X aria-hidden className="size-4" />
                      </button>
                    )}
                  </>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  tabIndex={-1}
                  aria-hidden
                />
              </div>

              <div className="flex min-w-0 flex-col gap-1">
                <h2 className="m-0 text-2xl font-bold leading-8 text-white">{user.name}</h2>
                <p className="m-0 text-base leading-6 text-white/90">{ROLE_LABELS[role]}</p>
                <dl className="m-0 mt-1 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-white">
                  <div className="flex min-w-0 items-center gap-2">
                    <dt>
                      <Mail aria-hidden className="size-4" />
                      <span className="sr-only">Email</span>
                    </dt>
                    <dd className="m-0 break-all">{user.email}</dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <dt>
                      <Globe aria-hidden className="size-4" />
                      <span className="sr-only">Country</span>
                    </dt>
                    <dd className="m-0">{COUNTRY}</dd>
                  </div>
                </dl>
              </div>
            </div>

            {!isEditing ? (
              <button ref={editRef} type="button" onClick={() => setIsEditing(true)} className={`flex items-center gap-2 ${bannerButton}`}>
                <Edit2 aria-hidden className="size-4" />
                <span>Edit Profile</span>
              </button>
            ) : (
              <div className="flex gap-2">
                <button type="button" onClick={handleCancel} className={bannerButton}>
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="rounded-lg bg-white px-4 py-2 font-medium text-primary-strong shadow-sm transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                >
                  Save Changes
                </button>
              </div>
            )}
          </div>
        </motion.section>

        <motion.section
          aria-labelledby="login-history"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <h2 id="login-history" className="mb-6 mt-0 text-lg font-semibold text-gray-900">
            Login History
          </h2>
          <ul className="m-0 list-none space-y-4 p-0">
            {LOGIN_ACTIVITY.map(({ id, title, at, icon: Icon, tone }) => (
              <li
                key={id}
                className={`flex items-start gap-4 rounded-lg border p-4 ${tone === 'green' ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'}`}
              >
                <div className={`rounded-lg p-2 ${tone === 'green' ? 'bg-green-100' : 'bg-primary-soft-hover'}`}>
                  <Icon aria-hidden className={`size-5 ${tone === 'green' ? 'text-green-700' : 'text-primary'}`} />
                </div>
                <div className="flex-1">
                  <h3 className="mb-1 mt-0 text-lg font-medium text-gray-900">{title}</h3>
                  <p className="m-0 text-sm text-gray-700">
                    <time dateTime={at.toISOString()}>{formatAccess(at)}</time>
                  </p>
                  <p className="m-0 mt-1 text-xs text-gray-600">{timeAgo(at, now)}</p>
                </div>
              </li>
            ))}
          </ul>
        </motion.section>
      </div>
    </MotionConfig>
  );
}
