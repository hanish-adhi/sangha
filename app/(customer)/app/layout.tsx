import Link from "next/link";
import { Logo } from "@/components/ui";
import { CalendarPlus, ListChecks, FlaskConical } from "lucide-react";
export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen mesh">
      <header className="sticky top-0 z-40 border-b hair backdrop-blur-md" style={{ background: "#FBF7F0e6" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex justify-between items-center">
          <Logo />
          <nav className="flex gap-1 text-sm font-medium items-center" aria-label="Customer">
            <Link href="/app/book" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white transition-colors cursor-pointer"><CalendarPlus size={16} />Book</Link>
            <Link href="/app/bookings" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white transition-colors cursor-pointer"><ListChecks size={16} /><span className="whitespace-nowrap">My bookings</span></Link>
            <span className="chip ml-2 max-sm:!hidden" style={{ background: "#FEF4E6", color: "#A8600B" }}><FlaskConical size={12} />Demo: no real payments</span>
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-10">{children}</main>
    </div>
  );
}
