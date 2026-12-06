export default function WorkerLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen flex justify-center" style={{ background: "#1E2A5A" }}><div className="w-full max-w-[430px] min-h-screen relative" style={{ background: "var(--bg)" }}>{children}</div></div>;
}
