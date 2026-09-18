import { useCurrentUser } from '#/api/auth';
import { Link } from '@tanstack/react-router';
import { UserMenu } from './UserMenu';

export const Header = () => {
  const { data: user } = useCurrentUser();

  return (
    <header className="flex items-center justify-between border-b-2 border-black p-4">
      <Link to="/">Home</Link>

      {user ? (
        <UserMenu username={user.username} />
      ) : (
        <Link to="/auth/login">Login</Link>
      )}
    </header>
  );
};
