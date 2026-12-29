import type { ReactNode } from 'react';
import { inr, type CartTotals } from '@/modules/ecommerce/domain/calc';

function Row({ label, value, strong, tone }: { label: ReactNode; value: string; strong?: boolean; tone?: 'save' }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className={strong ? 'font-bold text-fg' : 'text-fg-secondary'}>{label}</dt>
      <dd className={`m-0 tabular-nums ${strong ? 'text-lg font-bold text-fg' : tone === 'save' ? 'font-semibold text-success-strong' : 'font-semibold text-fg'}`}>{value}</dd>
    </div>
  );
}

/**
 * FRD §7 summary: original prices, course savings, subtotal, coupon savings,
 * taxable value, GST, final payable. `split` shows CGST/SGST or IGST once the
 * billing state is known.
 */
export function OrderSummary({ t, gstRate, split, footer }: { t: CartTotals; gstRate: number; split?: boolean; footer?: ReactNode }) {
  return (
    <section aria-labelledby="summary-h" className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      <h2 id="summary-h" className="m-0 mb-4 text-base font-bold text-fg">Order summary</h2>
      <dl className="m-0 flex flex-col gap-2.5 text-[13px]">
        <Row label="Original price" value={inr(t.originalTotal)} />
        {t.courseSavings > 0 && <Row label="Course discounts" value={`−${inr(t.courseSavings)}`} tone="save" />}
        <Row label="Subtotal" value={inr(t.subtotal)} />
        {t.appliedCoupons.map((a) => (
          <Row key={a.coupon.id} label={<>Coupon <span className="font-mono font-semibold text-primary-strong">{a.coupon.code}</span></>} value={`−${inr(a.discount)}`} tone="save" />
        ))}
        <div className="my-1 border-t border-dashed border-border" />
        <Row label="Taxable value" value={inr(t.taxable)} />
        {gstRate > 0 && (split ? (
          t.igst > 0 ? <Row label={`IGST (${gstRate}%)`} value={inr(t.igst)} /> : (
            <>
              <Row label={`CGST (${gstRate / 2}%)`} value={inr(t.cgst)} />
              <Row label={`SGST (${gstRate / 2}%)`} value={inr(t.sgst)} />
            </>
          )
        ) : <Row label={`GST (${gstRate}%)`} value={inr(t.gst)} />)}
        <div className="my-1 border-t border-border" />
        <Row label="Total payable" value={inr(t.total)} strong />
      </dl>
      {t.courseSavings + t.couponDiscount > 0 && (
        <p className="m-0 mt-3 rounded-lg bg-green-50 px-3 py-2 text-[13px] font-semibold text-success-strong">You save {inr(t.courseSavings + t.couponDiscount)} on this order</p>
      )}
      {!split && gstRate > 0 && <p className="m-0 mt-2 text-[12px] text-fg-muted">GST is split into CGST + SGST or IGST at checkout, based on your billing state.</p>}
      {footer && <div className="mt-5">{footer}</div>}
    </section>
  );
}
