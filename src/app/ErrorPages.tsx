import { Link, isRouteErrorResponse, useRouteError } from 'react-router';

function ErrorLayout({ title, message }: { title: string; message: string }) {
  return (
    <main className="mx-auto flex min-h-full max-w-xl flex-col items-start justify-center gap-3 px-6 py-16">
      <h1 className="text-xl font-bold">{title}</h1>
      <p className="text-gray-700">{message}</p>
      <Link
        to="/"
        className="rounded-lg font-semibold text-[#1254C7] underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-[#1565F0] focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        Go to home
      </Link>
    </main>
  );
}

export function NotFoundPage() {
  return <ErrorLayout title="Page not found" message="The page you are looking for does not exist or has moved." />;
}

export function RouteErrorPage() {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />;
  return <ErrorLayout title="Something went wrong" message="This page could not be loaded. Try again or go back home." />;
}
