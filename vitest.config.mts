import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  esbuild: { jsx: 'automatic' },
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: [
        'src/lib/assetUrl.ts',
        'src/lib/profileEvents.ts',
        'src/components/dashboards/useProfileUpdates.ts',
        'src/components/dashboards/AccountProfileSettings.tsx',
        'src/components/dashboards/ChangeAvatarModal.tsx',
      ],
      thresholds: { lines: 100, branches: 100, functions: 100, statements: 100 },
    },
  },
});
