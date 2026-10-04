import { createFileRoute, Link, Outlet } from '@tanstack/react-router';

export const Route = createFileRoute('/_app/settings')({
  component: RouteComponent,
});

const navItems = [
  { label: 'Profile', to: '/settings/profile' },
  { label: 'Channel', to: '/settings/channel' },
  { label: 'Stream', to: '/settings/stream' },
] as const;

function RouteComponent() {
  return (
    <div className="mx-auto w-full max-w-5xl p-8">
      <nav className="border-border mb-6 flex gap-2 border-b pb-2">
        {navItems.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeProps={{
              className: 'bg-muted font-medium text-foreground',
            }}
            inactiveProps={{
              className:
                'text-muted-foreground hover:text-foreground hover:bg-muted/50',
            }}
            className="rounded-md px-3 py-1.5 text-sm transition-colors"
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <Outlet />
    </div>
  );
}
