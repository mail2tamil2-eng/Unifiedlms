import { useState } from 'react';
import { AlertCircle, Check, Info, X } from 'lucide-react';
import { Modal } from '@/design-system/components';
import { useCourseContext } from '../context/CourseContext';

/** "Yes" consumes a licence; the rows are the source's (code.zip LicenseInfo). */
const BEHAVIOUR: ReadonlyArray<{ status: string; consumed: string; yes: boolean; reason: string }> = [
  { status: 'Draft Creation', consumed: 'No', yes: false, reason: 'User may discard' },
  { status: 'Editing Draft', consumed: 'No', yes: false, reason: 'No final asset created' },
  { status: 'Publish', consumed: 'Yes', yes: true, reason: 'Final usable course created' },
  { status: 'Download SCORM', consumed: 'No (if already published)', yes: false, reason: 'Already consumed' },
  { status: 'Re-download', consumed: 'No', yes: false, reason: 'Same asset' },
  { status: 'Re-Republish', consumed: 'Yes', yes: true, reason: 'Final usable course created' },
];

/**
 * License Info (code.zip header, Phase 10b, D-29): the Course Creator's licence usage and the rules for when a
 * licence is consumed. Shown in the shell header for Course Creators, as the source showed it in its header.
 */
export function LicenseInfo() {
  const [open, setOpen] = useState(false);
  const { usedLicenses, totalLicenses, availableLicenses } = useCourseContext();
  const percentage = totalLicenses > 0 ? Math.round((usedLicenses / totalLicenses) * 100) : 0;
  const nearLimit = percentage >= 80;

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      size="lg"
      title="License Management"
      description="Understanding how licenses are consumed in the Content Authoring Tool"
      trigger={
        <button
          type="button"
          aria-label="License Info"
          className="flex items-center gap-2 rounded-lg px-2 py-2 sm:px-3 text-sm text-fg-secondary transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Info aria-hidden className="size-4" />
          {/* Icon only on phones, so the shell header does not overflow at 390px. */}
          <span className="hidden sm:inline">License Info</span>
        </button>
      }
    >
      <div className="space-y-6 text-sm">
        <section className="rounded-xl border border-primary-border bg-primary-soft p-4">
          <h3 className="m-0 mb-3 text-sm font-semibold text-fg">Current License Usage</h3>
          <dl className="m-0 mb-2 flex justify-between text-fg-secondary">
            {[['Used', usedLicenses], ['Available', availableLicenses], ['Total', totalLicenses]].map(([k, v]) => (
              <div key={k} className="flex gap-1"><dt>{k}:</dt><dd className="m-0 font-semibold text-fg">{v}</dd></div>
            ))}
          </dl>
          <div role="progressbar" aria-label="Licenses used" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100}
            className="h-3 w-full overflow-hidden rounded-full bg-white">
            <div className={`h-full ${nearLimit ? 'bg-gradient-to-r from-amber-500 to-red-500' : 'bg-primary'}`} style={{ width: `${percentage}%` }} />
          </div>
          {nearLimit && (
            <p className="m-0 mt-3 flex items-start gap-2 rounded border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800">
              <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
              You are approaching your license limit. Contact your Administrator to increase allocation.
            </p>
          )}
        </section>

        <section>
          <h3 className="m-0 mb-3 text-sm font-semibold text-fg">License Consuming Behavior</h3>
          <div className="overflow-hidden rounded-lg border border-border">
            <table className="w-full">
              <thead className="bg-surface-page text-left">
                <tr>
                  <th scope="col" className="border-b border-border px-4 py-3 font-semibold text-fg-body">Status / Behaviour</th>
                  <th scope="col" className="border-b border-border px-4 py-3 font-semibold text-fg-body">License Consumed?</th>
                  <th scope="col" className="border-b border-border px-4 py-3 font-semibold text-fg-body">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {BEHAVIOUR.map((r) => (
                  <tr key={r.status}>
                    <td className="px-4 py-3 text-fg">{r.status}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-1 text-xs font-medium ${r.yes ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>{r.consumed}</span>
                    </td>
                    <td className="px-4 py-3 text-fg-secondary">{r.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-primary-border bg-primary-soft p-4">
          <h3 className="m-0 mb-2 text-sm font-semibold text-fg">Copy Course Behavior</h3>
          <ul className="m-0 list-disc space-y-2 pl-5 text-fg-body marker:text-primary">
            <li>Copied courses are always created as <strong>Draft</strong></li>
            <li>License is <strong>NOT consumed</strong> until the copied version is published</li>
            <li>Courses in <strong>any status</strong> can be copied</li>
          </ul>
        </section>

        <section className="rounded-xl border border-red-200 bg-red-50 p-4">
          <h3 className="m-0 mb-2 text-sm font-semibold text-fg">When License Limit is Reached</h3>
          <p className="m-0 mb-1 font-medium text-red-900">Restrictions:</p>
          <ul className="m-0 mb-3 list-none space-y-1 pl-4 text-fg-body">
            <li className="flex items-start gap-2"><X aria-hidden className="mt-0.5 size-4 shrink-0 text-red-700" /><span>Publish and Re-publish buttons are <strong>disabled</strong> for new courses</span></li>
            <li className="flex items-start gap-2"><X aria-hidden className="mt-0.5 size-4 shrink-0 text-red-700" /><span>Error message: "License limit reached. Please contact your Administrator."</span></li>
          </ul>
          <p className="m-0 mb-1 font-medium text-green-900">Allowed Actions:</p>
          <ul className="m-0 list-none space-y-1 pl-4 text-fg-body">
            <li className="flex items-start gap-2"><Check aria-hidden className="mt-0.5 size-4 shrink-0 text-green-700" /><span>Create and save courses as <strong>Draft</strong></span></li>
            <li className="flex items-start gap-2"><Check aria-hidden className="mt-0.5 size-4 shrink-0 text-green-700" /><span>Edit already published courses (but cannot republish)</span></li>
            <li className="flex items-start gap-2"><Check aria-hidden className="mt-0.5 size-4 shrink-0 text-green-700" /><span>Download previously created/exported courses</span></li>
          </ul>
        </section>
      </div>
    </Modal>
  );
}
