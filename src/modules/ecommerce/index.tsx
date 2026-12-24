import { lazy } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { BadgePercent, BookOpen, Boxes, FileText, Home, IndianRupee, Receipt, RotateCcw, Settings, ShoppingCart, Undo2 } from 'lucide-react';
import type { ModuleContract } from '@/platform/module-contract';
import { SuspenseOutlet } from '@/platform/SuspenseOutlet';
import { StoreProvider, useStore } from './domain/store';
import './ecommerce.css';

// Pages load on first visit, so E-Commerce ships as its own bundles (Phase 12).
const AdminOrdersPage = lazy(() => import('./pages/admin/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage })));
const CouponManagementPage = lazy(() => import('./pages/admin/CouponManagementPage').then((m) => ({ default: m.CouponManagementPage })));
const CoursePricingPage = lazy(() => import('./pages/admin/CoursePricingPage').then((m) => ({ default: m.CoursePricingPage })));
const EcommerceSettingsPage = lazy(() => import('./pages/admin/EcommerceSettingsPage').then((m) => ({ default: m.EcommerceSettingsPage })));
const GstInvoicesPage = lazy(() => import('./pages/admin/GstInvoicesPage').then((m) => ({ default: m.GstInvoicesPage })));
const CartPage = lazy(() => import('./pages/learner/CartPage').then((m) => ({ default: m.CartPage })));
const CataloguePage = lazy(() => import('./pages/learner/CataloguePage').then((m) => ({ default: m.CataloguePage })));
const CheckoutPage = lazy(() => import('./pages/learner/CheckoutPage').then((m) => ({ default: m.CheckoutPage })));
const MyOrdersPage = lazy(() => import('./pages/learner/MyOrdersPage').then((m) => ({ default: m.MyOrdersPage })));
const PaymentPage = lazy(() => import('./pages/learner/PaymentPage').then((m) => ({ default: m.PaymentPage })));
const OnHoldPage = lazy(() => import('./pages/OnHoldPage').then((m) => ({ default: m.OnHoldPage })));
const OrderDetailsPage = lazy(() => import('./pages/OrderDetailsPage').then((m) => ({ default: m.OrderDetailsPage })));

/**
 * E-Commerce (source: E-commerce repo). Two modules share one store (`axle-ecommerce-v1` in localStorage):
 * admin screens under /admin/commerce for the Tenant Admin, the learner store under /store.
 * The source's "View as: Tenant Admin / Learner" switch is replaced by the shell's demo role control.
 */
function ModuleRoot() {
  return (
    <div className="ecommerce-module mx-auto max-w-[1280px]">
      <SuspenseOutlet />
    </div>
  );
}

const ON_HOLD = 'Awaiting PM confirmation';

export const ecommerceAdminModule: ModuleContract = {
  id: 'ecommerce-admin',
  title: 'E-Commerce',
  basePath: '/admin/commerce',
  roles: ['tenant_admin'],
  Provider: StoreProvider,
  routes: [
    {
      element: <ModuleRoot />,
      children: [
        { index: true, element: <Navigate to="pricing" replace /> },
        { path: 'pricing', element: <CoursePricingPage /> },
        { path: 'coupons', element: <CouponManagementPage /> },
        { path: 'orders', element: <AdminOrdersPage /> },
        { path: 'orders/:orderId', element: <OrderDetailsPage audience="admin" /> },
        { path: 'gst', element: <GstInvoicesPage /> },
        { path: 'settings', element: <EcommerceSettingsPage /> },
        { path: 'on-hold/:feature', element: <OnHoldPage /> },
      ],
    },
  ],
  nav: [
    { id: 'pricing', label: 'Course Pricing', path: '/admin/commerce/pricing', icon: IndianRupee, group: 'E-Commerce' },
    { id: 'coupons', label: 'Coupons', path: '/admin/commerce/coupons', icon: BadgePercent, group: 'E-Commerce' },
    { id: 'orders', label: 'Orders', path: '/admin/commerce/orders', icon: Receipt, group: 'E-Commerce' },
    { id: 'gst', label: 'GST & Invoices', path: '/admin/commerce/gst', icon: FileText, group: 'E-Commerce' },
    { id: 'settings', label: 'Commerce Settings', path: '/admin/commerce/settings', icon: Settings, group: 'E-Commerce' },
    { id: 'bundles', label: 'Bundles', path: '/admin/commerce/on-hold/bundles', icon: Boxes, group: ON_HOLD, tag: 'On hold' },
    { id: 'refunds', label: 'Refunds', path: '/admin/commerce/on-hold/refunds', icon: RotateCcw, group: ON_HOLD, tag: 'On hold' },
    { id: 'homepage', label: 'Pre-login Homepage', path: '/admin/commerce/on-hold/homepage', icon: Home, group: ON_HOLD, tag: 'On hold' },
  ],
};

/** Cart button with item count, shown in the header for learners (as in the source header). */
function CartButton() {
  const store = useStore();
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate('/store/cart')}
      aria-label={`Cart, ${store.cartCount} item${store.cartCount === 1 ? '' : 's'}`}
      className="relative rounded-lg p-2 transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <ShoppingCart aria-hidden className="size-5 text-fg-secondary" />
      {store.cartCount > 0 && (
        <span aria-hidden className="absolute -right-0.5 -top-0.5 flex min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold leading-[18px] text-white">
          {store.cartCount}
        </span>
      )}
    </button>
  );
}

export const storeModule: ModuleContract = {
  id: 'store',
  title: 'Course Store',
  basePath: '/store',
  roles: ['learner'],
  Provider: StoreProvider,
  useNavBadges: () => ({ cart: useStore().cartCount }),
  HeaderAction: CartButton,
  routes: [
    {
      element: <ModuleRoot />,
      children: [
        { index: true, element: <Navigate to="courses" replace /> },
        { path: 'courses', element: <CataloguePage /> },
        { path: 'cart', element: <CartPage /> },
        { path: 'checkout', element: <CheckoutPage /> },
        { path: 'payment/:orderId', element: <PaymentPage /> },
        { path: 'orders', element: <MyOrdersPage /> },
        { path: 'orders/:orderId', element: <OrderDetailsPage audience="learner" /> },
        { path: 'on-hold/:feature', element: <OnHoldPage /> },
      ],
    },
  ],
  nav: [
    { id: 'courses', label: 'Browse Courses', path: '/store/courses', icon: BookOpen, group: 'Learning' },
    { id: 'cart', label: 'My Cart', path: '/store/cart', icon: ShoppingCart, group: 'Learning' },
    { id: 'orders', label: 'My Orders', path: '/store/orders', icon: Receipt, group: 'Learning' },
    { id: 'my-refunds', label: 'My Refunds', path: '/store/on-hold/my-refunds', icon: Undo2, group: ON_HOLD, tag: 'On hold' },
  ],
};
