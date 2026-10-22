import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useState } from 'react';
import { useProfileUpdates } from './useProfileUpdates';
import { emitProfileUpdated } from '@/lib/profileEvents';
import type { User } from './types';

const baseUser: User = {
  id: 'u1',
  first_name: 'Admin',
  last_name: 'Staff',
  email: 'admin@phoennixai.com',
  roles: ['admin'],
  permissions: [],
  avatar_url: '/uploads/old.png',
};

const setup = (initial: User | null) =>
  renderHook(() => {
    const [user, setUser] = useState<User | null>(initial);
    useProfileUpdates(setUser);
    return user;
  });

describe('useProfileUpdates', () => {
  it('applies a new avatar as a same-origin asset URL', () => {
    const { result } = setup(baseUser);
    act(() => emitProfileUpdated({ avatar_url: 'uploads/new.png' }));
    expect(result.current?.avatar_url).toBe('/uploads/new.png');
    expect(result.current?.first_name).toBe('Admin');
  });

  it('clears the avatar when it is set to null', () => {
    const { result } = setup(baseUser);
    act(() => emitProfileUpdated({ avatar_url: null }));
    expect(result.current?.avatar_url).toBeNull();
  });

  it('updates names and leaves the avatar alone when it is not in the update', () => {
    const { result } = setup(baseUser);
    act(() => emitProfileUpdated({ first_name: 'Ada', last_name: '' }));
    expect(result.current).toMatchObject({ first_name: 'Ada', last_name: '', avatar_url: '/uploads/old.png' });
  });

  it('ignores updates before the user has loaded', () => {
    const { result } = setup(null);
    act(() => emitProfileUpdated({ avatar_url: '/uploads/new.png' }));
    expect(result.current).toBeNull();
  });

  it('unsubscribes on unmount', () => {
    const { result, unmount } = setup(baseUser);
    unmount();
    act(() => emitProfileUpdated({ avatar_url: '/uploads/new.png' }));
    expect(result.current?.avatar_url).toBe('/uploads/old.png');
  });
});
