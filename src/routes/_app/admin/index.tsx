import { ChannelBansSection } from '#/components/admin/ChannelBansSection';
import { StreamPickerSection } from '#/components/admin/StreamPickerSection';
import { TestUsersSection } from '#/components/admin/TestUsersSection';
import { VideoLoopSection } from '#/components/admin/VideoLoopSection';
import { requireAdmin } from '#/lib/auth';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_app/admin/')({
  beforeLoad: requireAdmin,
  component: AdminPage,
});

function AdminPage() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-10 p-8">
      <h1 className="text-2xl font-bold">Admin panel</h1>
      <ChannelBansSection />
      <TestUsersSection />
      <StreamPickerSection />
      <VideoLoopSection />
    </div>
  );
}
