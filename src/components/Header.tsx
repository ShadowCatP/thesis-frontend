import { useCurrentUser, useLogout } from '#/api/auth';
import { useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';

export const Header = () => {
  const { data: user } = useCurrentUser();
  const logout = useLogout();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return (
    <header className="flex items-center justify-between border-b-2 border-black p-4">
      <Link to="/">Home</Link>

      {user ? (
        <div className="flex items-center gap-4">
          <span>{user.username}</span>
          <button
            onClick={() => {
              logout.mutate(undefined, {
                onSuccess: () => {
                  queryClient.clear();
                  navigate({ to: '/auth/login' });
                },
              });
            }}
          >
            Logout
          </button>
        </div>
      ) : (
        <Link to="/auth/login">Login</Link>
      )}
    </header>
  );
};
