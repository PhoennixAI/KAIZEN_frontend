/**
 * Lightweight in-page broadcast for profile changes, so every mounted
 * useAuthUser() (sidebar, top nav, pages) reflects an update without a reload.
 */
export interface ProfileUpdate {
  avatar_url?: string | null;
  first_name?: string;
  last_name?: string;
}

const EVENT = 'kaizen:profile-updated';

export function emitProfileUpdated(update: ProfileUpdate) {
  window.dispatchEvent(new CustomEvent<ProfileUpdate>(EVENT, { detail: update }));
}

export function onProfileUpdated(handler: (update: ProfileUpdate) => void): () => void {
  const listener = (e: Event) => handler((e as CustomEvent<ProfileUpdate>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
