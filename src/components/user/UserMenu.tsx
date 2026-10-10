import { useLogout } from '#/api/auth';
import type { User } from '#/api/users';
import { UserAvatar } from './UserAvatar';
import { Link } from '@tanstack/react-router';
import { useTheme } from '../providers/ThemeProvider';
import { buttonVariants } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Switch } from '../ui/switch';
import { useMyStream } from '#/api/streams';

interface UserMenuProps {
  user: User;
}

export const UserMenu = ({ user }: UserMenuProps) => {
  const logout = useLogout();
  const { theme, toggleTheme } = useTheme();
  const { data: stream } = useMyStream();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label="Open user menu"
            className={buttonVariants({ variant: 'ghost', size: 'icon' })}
          >
            <UserAvatar
              avatarUrl={user.avatarUrl}
              username={user.username}
              color={user.color}
            />
          </button>
        }
      />

      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem render={<Link to="/settings" />}>
          Settings
        </DropdownMenuItem>

        {stream && (
          <DropdownMenuItem
            render={<Link to="/$streamId" params={{ streamId: stream.id }} />}
          >
            My Channel
          </DropdownMenuItem>
        )}

        <DropdownMenuItem>Language</DropdownMenuItem>

        <DropdownMenuItem
          closeOnClick={false}
          onClick={(e) => {
            e.preventDefault();
            toggleTheme();
          }}
          className="flex items-center justify-between gap-4"
        >
          <span>Dark Theme</span>
          <Switch checked={theme === 'dark'} />
        </DropdownMenuItem>

        {user.isAdmin && (
          <DropdownMenuItem render={<Link to="/admin" />}>
            Admin tools
          </DropdownMenuItem>
        )}

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={() => logout.mutate()}>
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
