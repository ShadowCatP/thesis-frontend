import { useLogout } from '#/api/auth';
import type { User } from '#/api/users';
import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar';
import { getUsernameFallbackText } from '#/lib/utils';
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

interface UserMenuProps {
  user: User;
}

export const UserMenu = ({ user }: UserMenuProps) => {
  const logout = useLogout();
  const { theme, toggleTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            className={buttonVariants({ variant: 'ghost', size: 'icon' })}
          >
            <Avatar>
              <AvatarImage src={user.avatarUrl ?? undefined} />
              <AvatarFallback>
                {getUsernameFallbackText(user.username)}
              </AvatarFallback>
            </Avatar>
          </button>
        }
      />

      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem render={<Link to="/settings" />}>
          Settings
        </DropdownMenuItem>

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
