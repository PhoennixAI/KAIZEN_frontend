import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'KAIZEN OS — Authentication',
  description: 'Sign in to your KAIZEN account or create a new one.',
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-off-white flex">
      {children}
    </div>
  );
}
