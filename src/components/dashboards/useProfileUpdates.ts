'use client';

import { useEffect, type Dispatch, type SetStateAction } from 'react';
import { User } from './types';
import { toAssetUrl } from '@/lib/assetUrl';
import { onProfileUpdated } from '@/lib/profileEvents';

/** Apply profile updates broadcast by emitProfileUpdated() to a user held in state. */
export function useProfileUpdates(setUser: Dispatch<SetStateAction<User | null>>) {
  useEffect(
    () =>
      onProfileUpdated((update) => {
        setUser((prev) => {
          if (!prev) return prev;
          const next = { ...prev };
          if ('avatar_url' in update) next.avatar_url = toAssetUrl(update.avatar_url);
          if (update.first_name !== undefined) next.first_name = update.first_name;
          if (update.last_name !== undefined) next.last_name = update.last_name;
          return next;
        });
      }),
    [setUser]
  );
}
