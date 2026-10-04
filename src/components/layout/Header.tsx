import { useCurrentUser } from '#/api/auth';
import { Link, useLocation } from '@tanstack/react-router';
import { cn } from 'cn';
import { UserMenu } from '../user/UserMenu';
import { Button } from '../ui/button';

interface HeaderProps {
  className?: string;
}
export const Header = ({ className }: HeaderProps) => {
  const { data: user } = useCurrentUser();
  const location = useLocation();

  return (
    <header
      className={cn(
        'bg-secondary flex items-center justify-between p-4 shadow',
        className,
      )}
    >
      <Link to="/">Home</Link>

      {user ? (
        <UserMenu user={user} />
      ) : (
        <Button
          nativeButton={false}
          render={
            <Link to="/auth/login" search={{ redirect: location.href }} />
          }
        >
          Login
        </Button>
      )}
    </header>
  );
};
