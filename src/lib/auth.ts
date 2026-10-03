import { getCurrentUser } from '#/api/auth';
import { isRedirect, redirect } from '@tanstack/react-router';
import type { ParsedLocation } from '@tanstack/react-router';

const SESSION_KEY = 'viewer-session-id';

export const isAuthenticated = async () => {
  try {
    const user = await getCurrentUser();
    return !!user;
  } catch {
    return false;
  }
};

export const redirectIfAuthenticated = async ({
  search,
}: {
  search: { redirect?: string };
}) => {
  if (await isAuthenticated()) {
    throw redirect({ to: search.redirect ?? '/' });
  }
};

export const requireAuth = async ({
  location,
}: {
  location: ParsedLocation;
}) => {
  if (!(await isAuthenticated())) {
    throw redirect({ to: '/auth/login', search: { redirect: location.href } });
  }
};

export const requireAdmin = async () => {
  try {
    const user = await getCurrentUser();
    if (!user.isAdmin) throw redirect({ to: '/' });
  } catch (err) {
    if (isRedirect(err)) throw err;
    throw redirect({
      to: '/auth/login',
      search: { redirect: location.href },
    });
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
