import { router } from 'expo-router';
import { useEffect } from 'react';
import { useSession } from '@/lib/session';

const HOME = { customer: '/customer', partner: '/partner', model: '/model' } as const;

/**
 * Sends each account type to its own portal.
 *
 * This doesn't use <Redirect>: that waits for a focus event, and the router
 * sends none when signing in or out swaps the guarded routes, which left a
 * blank screen. The timer lets that swap finish first.
 */
export default function Index() {
  const role = useSession()?.role;

  useEffect(() => {
    const timer = setTimeout(() => router.replace(role ? HOME[role] : '/login'), 0);
    return () => clearTimeout(timer);
  }, [role]);

  return null;
}
