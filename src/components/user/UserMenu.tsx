import { useLogout } from '#/api/auth';
import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar';
import { getUsernameFallbackText } from '#/lib/utils';
import { Link } from '@tanstack/react-router';
import { buttonVariants } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import type { User } from '#/api/users';

interface UserMenuProps {
  user: User;
}

export const UserMenu = ({ user }: UserMenuProps) => {
  const logout = useLogout();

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

      <DropdownMenuContent align="end">
        <DropdownMenuItem render={<Link to="/settings" />}>
          Settings
        </DropdownMenuItem>

        <DropdownMenuItem>Language</DropdownMenuItem>

        <DropdownMenuItem>Dark Theme</DropdownMenuItem>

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
