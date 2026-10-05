import { useCurrentUser } from '#/api/auth';
import { useFollowedStreams } from '#/api/streams';
import { Link } from '@tanstack/react-router';

import { cn } from 'cn';
import { Heart } from 'lucide-react';
import { UserAvatar } from '../user/UserAvatar';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
} from '../ui/sidebar';

interface AppSidebarProps {
  className?: string;
}

export const AppSidebar = ({ className }: AppSidebarProps) => {
  const { data: user } = useCurrentUser();
  const { data: streams, isPending } = useFollowedStreams(!!user);

  return (
    <Sidebar collapsible="icon" className={className}>
      <SidebarHeader className="items-end pr-2.75">
        <SidebarTrigger />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="mb-2 group-data-[collapsible=icon]:mt-0 group-data-[collapsible=icon]:opacity-100">
            <Heart className="hidden size-4 group-data-[collapsible=icon]:block" />
            <span className="group-data-[collapsible=icon]:hidden">
              Following
            </span>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            {!user && (
              <p className="px-2 text-sm text-gray-500 group-data-[collapsible=icon]:hidden">
                Log in to follow streamers
              </p>
            )}
            {user && isPending && (
              <p className="px-2 text-sm text-gray-500 group-data-[collapsible=icon]:hidden">
                Loading...
              </p>
            )}
            {user && streams?.length === 0 && (
              <p className="px-2 text-sm text-gray-500 group-data-[collapsible=icon]:hidden">
                Not following anyone yet
              </p>
            )}

            <SidebarMenu className="gap-2">
              {streams
                ?.slice()
                .sort((a, b) => Number(b.isLive) - Number(a.isLive))
                .map((s) => (
                  <SidebarMenuItem key={s.id}>
                    <SidebarMenuButton
                      size="default"
                      className="group-data-[collapsible=icon]:p-0!"
                      render={
                        <Link
                          to="/$streamId"
                          params={{ streamId: s.id }}
                          className="flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2">
                            <UserAvatar
                              avatarUrl={s.user.avatarUrl}
                              username={s.user.username}
                              color={s.user.color}
                              className={cn(!s.isLive && 'grayscale')}
                            />
                            <span>{s.user.username}</span>
                          </div>
                          {s.isLive && (
                            <div className="flex items-center gap-2">
                              <div className="aspect-square w-2 rounded-full bg-red-500" />
                              <span>{s.viewerCount}</span>
                            </div>
                          )}
                        </Link>
                      }
                      tooltip={s.user.username}
                    />
                  </SidebarMenuItem>
                ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
};
