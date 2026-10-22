import { describe, expect, it, vi } from 'vitest';
import { emitProfileUpdated, onProfileUpdated } from './profileEvents';

describe('profileEvents', () => {
  it('delivers updates to every subscriber', () => {
    const a = vi.fn();
    const b = vi.fn();
    const offA = onProfileUpdated(a);
    const offB = onProfileUpdated(b);

    emitProfileUpdated({ avatar_url: '/uploads/new.png' });

    expect(a).toHaveBeenCalledWith({ avatar_url: '/uploads/new.png' });
    expect(b).toHaveBeenCalledWith({ avatar_url: '/uploads/new.png' });
    offA();
    offB();
  });

  it('stops delivering after unsubscribe', () => {
    const handler = vi.fn();
    const off = onProfileUpdated(handler);
    off();

    emitProfileUpdated({ first_name: 'Ada' });

    expect(handler).not.toHaveBeenCalled();
  });
});
