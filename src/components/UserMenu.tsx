import { useLogout } from '#/api/auth';
import { Link } from '@tanstack/react-router';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

interface UserMenuProps {
  username: string;
}

export const UserMenu = ({ username }: UserMenuProps) => {
  const logout = useLogout();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button />}>{username}</DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        <DropdownMenuItem render={<Link to="/dashboard" />}>
          Stream Key
        </DropdownMenuItem>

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
