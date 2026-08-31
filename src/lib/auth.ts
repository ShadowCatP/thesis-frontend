import { getCurrentUser } from '#/api/auth';
import { redirect } from '@tanstack/react-router';

export const isAuthenticated = async () => {
  try {
    await getCurrentUser();
    return true;
  } catch {
    return false;
  }
};

export const redirectIfAuthenticated = async () => {
  if (await isAuthenticated()) {
    throw redirect({ to: '/' });
  }
};

export const requireAuth = async () => {
  if (!(await isAuthenticated())) {
    throw redirect({ to: '/auth/login' });
  }
};
