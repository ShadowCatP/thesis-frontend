import { requireAuth } from '#/lib/auth';
import { createFileRoute, Outlet } from '@tanstack/react-router';

export const Route = createFileRoute('/_app/settings/settings')({
  beforeLoad: requireAuth,
  component: () => <Outlet />,
});
