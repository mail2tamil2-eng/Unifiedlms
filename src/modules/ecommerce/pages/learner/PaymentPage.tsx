import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { CheckCircle2, CreditCard, Loader2, XCircle } from 'lucide-react';
import { Button, EmptyState, notify } from '@/design-system';
import { inr } from '@/modules/ecommerce/domain/calc';
import { useStore } from '@/modules/ecommerce/domain/store';

type Phase = 'gateway' | 'verifying' | 'done';

/**
 * Stand-in for the hosted gateway page + server-side verification.
 * The browser redirect alone never confirms the order (FRD §8).
 */
export function PaymentPage() {
  const { orderId = '' } = useParams();
  const store = useStore();
  const navigate = useNavigate();
  const order = store.orders.find((o) => o.id === orderId);
  const [phase, setPhase] = useState<Phase>(order && order.paymentStatus !== 'pending' ? 'done' : 'gateway');
  const [message, setMessage] = useState('');

  if (!order) return <EmptyState title="Order not found" action={<Button onClick={() => navigate('/store/orders')}>Go to My Orders</Button>} />;

  const simulate = (outcome: 'success' | 'failed' | 'cancelled') => {
    setPhase('verifying');
    window.setTimeout(() => {
      const r = store.confirmPayment(order.id, outcome);
      setMessage(r.ok ? r.message ?? '' : r.message);
      if (r.ok) {
        notify.success('Payment successful', { description: r.message });
        notify.info(`Your tax invoice for order ${order.id} is available.`);
      } else notify.error(r.message);
      setPhase('done');
    }, 1400);
  };

  if (phase === 'verifying') {
    return (
      <div role="status" className="mx-auto mt-16 flex max-w-md flex-col items-center gap-4 rounded-2xl border border-gray-100 bg-white p-10 text-center shadow-sm">
        <Loader2 aria-hidden className="size-10 animate-spin text-primary-strong motion-reduce:animate-none" />
        <p className="m-0 text-base font-bold text-fg">Verifying your payment with {order.gateway}…</p>
        <p className="m-0 text-[13px] text-fg-secondary">Please don’t close this page or press back.</p>
      </div>
    );
  }

  if (phase === 'done') {
    const success = order.paymentStatus === 'success' || store.orders.find((o) => o.id === orderId)?.paymentStatus === 'success';
    const fresh = store.orders.find((o) => o.id === orderId)!;
    return (
      <div className="mx-auto mt-10 flex max-w-lg flex-col items-center gap-4 rounded-2xl border border-gray-100 bg-white p-10 text-center shadow-sm">
        {success ? <CheckCircle2 aria-hidden className="size-14 text-success-strong" /> : <XCircle aria-hidden className="size-14 text-danger-strong" />}
        <h1 className="m-0 text-xl font-bold text-fg">{success ? 'Order confirmed' : fresh.paymentStatus === 'cancelled' ? 'Payment cancelled' : 'Payment unsuccessful'}</h1>
        <p className="m-0 text-[14px] text-fg-body">
          {success
            ? `Your order ${fresh.id} is confirmed. Your purchased courses are available.`
            : message || 'Payment was unsuccessful. Please retry.'}
        </p>
        {success ? (
          <dl className="m-0 grid w-full grid-cols-2 gap-y-1.5 rounded-xl bg-surface-page px-5 py-4 text-left text-[13px]">
            <dt className="text-fg-secondary">Amount paid</dt><dd className="m-0 text-right font-bold">{inr(fresh.total)}</dd>
            <dt className="text-fg-secondary">Invoice</dt><dd className="m-0 text-right font-mono">{fresh.invoiceNo}</dd>
            <dt className="text-fg-secondary">Gateway reference</dt><dd className="m-0 text-right font-mono">{fresh.gatewayRef}</dd>
          </dl>
        ) : <p className="m-0 text-[13px] text-fg-secondary">You haven’t been charged and your cart is saved. No courses were enrolled.</p>}
        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          {success ? (
            <>
              <Button variant="secondary" onClick={() => navigate('/store/courses')}>Continue browsing</Button>
              <Button onClick={() => navigate(`/store/orders/${fresh.id}`)}>View order & invoice</Button>
            </>
          ) : (
            <>
              <Button variant="secondary" onClick={() => navigate('/store/cart')}>Back to cart</Button>
              <Button onClick={() => navigate('/store/checkout')}>Retry payment</Button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto mt-6 max-w-md overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg">
      <div className="flex items-center justify-between bg-surface-inverse px-6 py-4 text-white">
        <span className="flex items-center gap-2 font-bold"><CreditCard aria-hidden className="size-5" />{order.gateway}</span>
        <span className="rounded bg-white/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide">Test mode</span>
      </div>
      <div className="flex flex-col gap-4 p-6">
        <dl className="m-0 grid grid-cols-2 gap-y-1.5 text-[13px]">
          <dt className="text-fg-secondary">Merchant</dt><dd className="m-0 text-right font-semibold">{order.seller.legalName}</dd>
          <dt className="text-fg-secondary">Order</dt><dd className="m-0 text-right font-mono">{order.id}</dd>
          <dt className="text-fg-secondary">Reference</dt><dd className="m-0 text-right font-mono">{order.gatewayRef}</dd>
          <dt className="text-[15px] font-bold text-fg">Amount</dt><dd className="m-0 text-right text-[15px] font-bold text-fg">{inr(order.total)}</dd>
        </dl>
        <p className="m-0 rounded-lg bg-amber-50 px-3 py-2 text-[12px] text-amber-900">Prototype: there is no real payment. Choose the gateway response to simulate.</p>
        <div className="flex flex-col gap-2">
          <Button fullWidth onClick={() => simulate('success')}>Simulate successful payment</Button>
          <Button fullWidth variant="secondary" onClick={() => simulate('failed')}>Simulate failed payment</Button>
          <Button fullWidth variant="ghost" onClick={() => simulate('cancelled')}>Cancel payment</Button>
        </div>
      </div>
    </div>
  );
}
