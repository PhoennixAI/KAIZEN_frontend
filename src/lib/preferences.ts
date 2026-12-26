import { adoptServerAppearance } from './appearance';
import { adoptServerAccessibility } from './accessibility';

type ServerUser = Parameters<typeof adoptServerAppearance>[0] & Parameters<typeof adoptServerAccessibility>[0];

// Applies the account's Appearance and Accessibility choices. force: at sign-in the account wins
// over whatever this browser had; otherwise they only fill in where the browser has no choice yet.
export const adoptServerPreferences = (user: ServerUser, options: { force?: boolean } = {}) => {
  adoptServerAppearance(user, options);
  adoptServerAccessibility(user, options);
};
