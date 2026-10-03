import { useLogout } from '#/api/auth';
import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar';
import { getUsernameFallbackText } from '#/lib/utils';
import { Link } from '@tanstack/react-router';
import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';

interface UserMenuProps {
  username: string;
  avatarUrl: string | null;
}

export const UserMenu = ({ username, avatarUrl }: UserMenuProps) => {
  const logout = useLogout();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button size="icon">
            <Avatar>
              <AvatarImage src={avatarUrl ?? undefined} />
              <AvatarFallback>
                {getUsernameFallbackText(username)}
              </AvatarFallback>
            </Avatar>
          </Button>
        }
      />

      <DropdownMenuContent align="end">
        <DropdownMenuItem render={<Link to="/settings" />}>
          Settings
        </DropdownMenuItem>

        <DropdownMenuItem>Language</DropdownMenuItem>

        <DropdownMenuItem>Dark Theme</DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={() => logout.mutate()}>
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
