export default function WorkerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex justify-center ink-block">
      <div className="w-full max-w-[440px] min-h-screen relative shadow-2xl" style={{ background: "var(--bg)", color: "var(--fg)" }}>{children}</div>
    </div>
  );
}
