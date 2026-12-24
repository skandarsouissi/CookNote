import { useEffect, useState } from 'react';

import { useAuthStore } from '@/store/useAuthStore';

export function useAuthHydration(): boolean {
  const [isHydrated, setIsHydrated] = useState(() =>
    useAuthStore.persist.hasHydrated(),
  );

  useEffect(() => {
    const unsubscribe = useAuthStore.persist.onFinishHydration(() => {
      setIsHydrated(true);
    });

    if (useAuthStore.persist.hasHydrated()) {
      setIsHydrated(true);
    }

    return unsubscribe;
  }, []);

  return isHydrated;
}
