import { useCurrentUser } from '#/api/auth';
import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
import { UserMenu } from '../user/UserMenu';

interface HeaderProps {
  className?: string;
}
export const Header = ({ className }: HeaderProps) => {
  const { data: user } = useCurrentUser();

  return (
    <header
      className={cn(
        'flex items-center justify-between border-b-2 border-black p-4',
        className,
      )}
    >
      <Link to="/">Home</Link>

      {user ? (
        <UserMenu username={user.username} />
      ) : (
        <Link to="/auth/login">Login</Link>
      )}
    </header>
  );
};
