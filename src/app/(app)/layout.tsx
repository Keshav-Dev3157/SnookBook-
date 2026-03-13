import { BottomNav } from '@/components/layout/bottom-nav';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-background">
      <main className="pb-safe">{children}</main>
      <BottomNav />
    </div>
  );
}
