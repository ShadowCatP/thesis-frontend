import { useLogout } from '#/api/auth';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';

interface UserMenuProps {
  username: string;
}

export const UserMenu = ({ username }: UserMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const logout = useLogout();

  return (
    <div
      className="relative"
      tabIndex={-1}
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget)) {
          setIsOpen(false);
        }
      }}
    >
      <button onClick={() => setIsOpen((v) => !v)}>{username}</button>

      {isOpen && (
        <div className="absolut right-0 z-10 mt-2 flex w-48 flex-col border-2 border-black">
          <Link
            to="/dashboard"
            onClick={() => setIsOpen(false)}
            className="p-2"
          >
            Stream Key
          </Link>
          <Link to="/settings" onClick={() => setIsOpen(false)} className="p-2">
            Settings
          </Link>
          <button className="p-2">Language</button>
          <button className="p-2">Dark Theme</button>
          <button
            className="border-2-2 border-black p-2"
            onClick={() => {
              logout.mutate();
            }}
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
};
