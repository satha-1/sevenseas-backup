// hooks/useFirstLoginRedirect.ts
import { useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';

export const useFirstLoginRedirect = () => {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const redirectedRef = useRef(false);

  useEffect(() => {
    if (isLoading || !user || redirectedRef.current) return;

    if (user.logged_before === false) {
      redirectedRef.current = true;
      router.replace('/profile'); // redirect once
    }
  }, [user, isLoading, router]);
};