import { AppSidebar } from '#/components/layout/AppSidebar';
import { Header } from '#/components/layout/Header';
import { SidebarProvider } from '#/components/ui/sidebar';
import { useStreamsUpdates } from '#/hooks/useStreamsUpdates';
import { createFileRoute, Outlet } from '@tanstack/react-router';

export const Route = createFileRoute('/_app')({
  component: AppLayout,
});

function AppLayout() {
  useStreamsUpdates();

  return (
    <div className="[--header-height:3.5rem]">
      <Header className="fixed inset-x-0 top-0 z-50 h-(--header-height)" />

      <SidebarProvider className="min-h-[calc(100svh-var(--header-height))]! pt-(--header-height)">
        <AppSidebar className="top-(--header-height) h-[calc(100svh-var(--header-height))]" />
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </SidebarProvider>
    </div>
  );
}
