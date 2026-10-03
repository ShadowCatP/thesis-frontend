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
        'bg-primary-foreground flex items-center justify-between p-4 shadow',
        className,
      )}
    >
      <Link to="/">Home</Link>

      {user ? (
        <UserMenu username={user.username} avatarUrl={user.avatarUrl} />
      ) : (
        <Link to="/auth/login">Login</Link>
      )}
    </header>
  );
};
