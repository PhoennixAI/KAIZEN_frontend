export default function SetupLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-off-white dark:bg-ink font-body">
      {children}
    </div>
  );
}
