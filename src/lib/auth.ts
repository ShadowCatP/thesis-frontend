import { getCurrentUser } from '#/api/auth';
import { redirect } from '@tanstack/react-router';

const SESSION_KEY = 'viewer-session-id';

export const isAuthenticated = async () => {
  try {
    const user = await getCurrentUser();
    return !!user;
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

const getSessionId = () => {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
};

export const viewerSessionId = getSessionId();
