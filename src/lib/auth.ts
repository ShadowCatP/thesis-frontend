import { refreshAccessToken } from '#/api/client';
import { STORAGE_KEYS } from '#/lib/storage-keys';
import { redirect } from '@tanstack/react-router';
import { jwtDecode } from 'jwt-decode';

type AccessTokenJwt = {
  sub: string;
  email: string;
  exp: number;
};

export const isAuthenticated = () => {
  const token = localStorage.getItem(STORAGE_KEYS.accessToken);
  if (!token) return false;

  try {
    const { exp } = jwtDecode<AccessTokenJwt>(token);
    return exp * 1000 > Date.now();
  } catch {
    return false;
  }
};

export const redirectIfAuthenticated = () => {
  if (isAuthenticated()) {
    throw redirect({ to: '/' });
  }
};

export const requireAuth = async () => {
  if (isAuthenticated()) return;

  try {
    await refreshAccessToken();
  } catch {
    throw redirect({ to: '/auth/login' });
  }
};
