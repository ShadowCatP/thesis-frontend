import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/_app/settings/')({
  component: RouteComponent,
  beforeLoad: () => {
    throw redirect({ to: '/settings/profile' });
  },
});

function RouteComponent() {}
